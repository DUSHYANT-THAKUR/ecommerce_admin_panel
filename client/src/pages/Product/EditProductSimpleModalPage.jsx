import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner, Form, Row, Col } from "react-bootstrap";
import { FaEdit, FaTimes } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";

const EditProductSimpleModalPage = ({ show, onClose, id }) => {
  const [formData, setFormData] = useState({
    product_name: "",
    description: "",
    price: "",
    quantity: "",
    discount_percentage: "",
    discount_amount: 0,
    final_rate: 0,
    category_id: "",
    subcategory_id: "",
    productType: "simple",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [error, setError] = useState("");
  const [values, setValues] = useState({});
  const [selectedType, setSelectedType] = useState("");
  const [discountAmount, setDiscountAmount] = useState([]);
  const [finalRate, setFinalRate] = useState([]);
    const auth = sessionStorage.getItem('token');

  const fetchCategories = async () => {
    try {
      const res = await axios.post(
        `${baseUrl}/fetchCategory`,
        {},
        {
          headers: { "Content-Type": "application/json",Authorization: `Bearer ${auth}` },
        }
      );
      setCategories(res.data.result || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchSubCategories = async (categoryId) => {
    try {
      const res = await axios.post(
        `${baseUrl}/fetchSubCategories`,
        { category_id: categoryId },
        { headers: { "Content-Type": "application/json",Authorization: `Bearer ${auth}` } }
      );
      setSubcategories(res.data.result || []);
    } catch (err) {
      console.error("Error fetching subcategories:", err);
    }
  };

  const fetchProduct = async () => {
    try {
      const res = await axios.post(
        `${baseUrl}/viewProductById`,
        { id },
        { headers: { "Content-Type": "application/json" ,Authorization: `Bearer ${auth}`} }
      );
      const data = res.data.result[0];
     let priceArray = JSON.parse(data.price);
     data.price = priceArray[0].price;

      const discount_amount = (data.price * data.discount_percentage) / 100;
      const final_rate = data.price - discount_amount;

      setFormData({
        product_name: data.product_name,
        description: data.description,
        price: data.price ? data.price.toString() : "",
        quantity: data.quantity,
        discount_percentage: data.discount_percentage,
        discount_amount: discount_amount,
        final_rate: final_rate,
        category_id: data.category_id,
        subcategory_id: data.subcategory_id,
        productType: data.product_type,
      });

      if (data.image) {
        setPreview(`${baseUrl}/uploads/${data.image}`);
      }

      fetchSubCategories(data.category_id);
    } catch (err) {
      console.error("Error fetching product:", err);
    }
  };

  useEffect(() => {
    if (show && id) {
      fetchCategories();
      fetchProduct();
    }
  }, [show, id]);

useEffect(() => {
  const price = parseFloat(formData.price) || 0;
  const discount = parseFloat(formData.discount_percentage) || 0;
  const discountAmount = (price * discount) / 100;
  const finalRate = price - discountAmount;

  setFormData((prev) => ({
    ...prev,
    discount_amount: discountAmount.toFixed(2),
    final_rate: finalRate.toFixed(2),
  }));
}, [formData.price, formData.discount_percentage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const data = new FormData();
    data.append("product_id", id);
    data.append("product_name", formData.product_name);
    data.append("quantity", formData.quantity);
    data.append("category_id", formData.category_id);
    data.append("subcategory_id", formData.subcategory_id);
    data.append("description", formData.description);
    data.append("discount_percentage", formData.discount_percentage);
    let changedPrice = [{"attribute":"",price:formData.price}]
    let changedDiscountAmount = [{"attribute":"",price:formData.discount_amount}]
    let changedFinalRate = [{"attribute":"",price:formData.final_rate}]
    data.append("price", JSON.stringify(changedPrice));
    data.append("discount_amount", JSON.stringify(changedDiscountAmount));
    data.append("final_rate", JSON.stringify(changedFinalRate));
    if (image) {
      data.append("product_image", image);
    }

    try {
      const res = await axios.post(`${baseUrl}/updateProduct`, data, {
        headers: { "Content-Type": "multipart/form-data",Authorization: `Bearer ${auth}` },
      });

      if (res.status === 200) {
        onClose();
        window.location.reload();
      } else {
        setError("Failed to update product.");
      }
    } catch (err) {
      console.error("Error updating product:", err);
      setError("An error occurred.");
    } finally {
      setLoading(false);
    }
  };
  console.log(formData.productType, "product tyep is");
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header className="bg-primary text-white">
        <Modal.Title>
          <FaEdit className="me-2" /> Edit Product
        </Modal.Title>
        <Button variant="light" onClick={onClose}>
          <FaTimes />
        </Button>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Product Name</Form.Label>
                <Form.Control
                  type="text"
                  name="product_name"
                  value={formData.product_name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Quantity</Form.Label>
                <Form.Control
                  type="text"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Category</Form.Label>
                <Form.Control
                  as="select"
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((cat) => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.category_name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">SubCategory</Form.Label>
                <Form.Control
                  as="select"
                  name="subcategory_id"
                  value={formData.subcategory_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select SubCategory --</option>
                  {subcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subcategory_name}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          <div className="row">
            <div className="col-md-12">
              <label className="form-label fw-bold">Product Type</label>
              <select
                className="form-select"
                value={formData.productType}
                onChange={handleChange}
                disabled
              >
                <option value="">-- Select Product Type --</option>
                <option value="simple">Simple</option>
                <option value="configuration">Configuration</option>
              </select>
            </div>
          </div>
          {formData.productType == "simple" && (
            <div>
              <div className="row">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Price (₹)</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="price"
                      required
                    />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Discount (%)</label>
                  <input
                    type="number"
                    name = "discount_percentage"
                    value={formData.discount_percentage}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="discount"
                    required
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Discount Amount</label>
                  <input
                    type="number"
                    value={formData.discount_amount}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="discount amount"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Final Rate</label>
                  <input
                    type="number"
                    value={formData.final_rate}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="final rate"
                    required
                  />
                </div>
              </div>
            </div>
          )}
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Product Image</Form.Label>
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {preview && (
                  <div className="mt-3 text-center">
                    <img
                      src={preview}
                      alt="Preview"
                      className="img-fluid rounded shadow-sm"
                      style={{ maxHeight: "150px" }}
                    />
                  </div>
                )}
              </Form.Group>
            </Col>
          </Row>
          {error && <p className="text-danger">{error}</p>}
          <Button
            type="submit"
            className="w-100"
            variant="primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                />{" "}
                Updating...
              </>
            ) : (
              "Update Product"
            )}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default EditProductSimpleModalPage;
