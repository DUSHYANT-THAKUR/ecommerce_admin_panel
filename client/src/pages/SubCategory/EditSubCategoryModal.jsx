import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner, Form, Row, Col } from "react-bootstrap";
import { FaEdit, FaTimes } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";

const EditSubCategoryModal = ({ show, onClose, id }) => {
  const [formData, setFormData] = useState({
    subcategory_name: "",
    category_id: "",
    // description: "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
    const auth = sessionStorage.getItem('token');

  // Fetch categories for dropdown
  const fetchCategories = async () => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/fetchCategories`,{},config);
      setCategories(response.data.result || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch categories.");
    }
  };

  // Load the subcategory data
  const viewSubCategory = async () => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/viewSubCategory`, { id },config);
      if (res.data?.result?.length > 0) {
        const data = res.data.result[0];
        setFormData({
          subcategory_name: data.subcategory_name || "",
          category_id: data.category_id || "", // Ensure you're storing the actual category_id
          // description: data.description || "",
        });
        if (data.image) {
          setPreview(`${baseUrl}/uploads/${data.image}`);
        }
      }
    } catch (err) {
      console.error("Error fetching subcategory:", err);
      setError("Failed to fetch sub-category.");
    }
  };

  // Load data on open
  useEffect(() => {
    if (show && id) {
      fetchCategories();
      viewSubCategory();
    }
  }, [show, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    data.append("id", id);
    data.append("category_id", formData.category_id);
    data.append("subcategory_name", formData.subcategory_name);
    // data.append("description", formData.description);
    if (image) data.append("image", image);

    try {
      const response = await axios.post(`${baseUrl}/editSubCategory`, data, {
        headers: { "Content-Type": "multipart/form-data",Authorization: `Bearer ${auth}` },
      });
      if (response.status) {
        onClose();
        window.location.reload();
      } else {
        setError("Failed to update sub-category.");
      }
    } catch (err) {
      console.error("Error updating:", err);
      setError("An error occurred during update.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header className="bg-primary text-white">
        <Modal.Title>
          <FaEdit className="me-2" /> Edit Sub Category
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
                <Form.Label className="fw-bold">SubCategory Name</Form.Label>
                <Form.Control
                  type="text"
                  name="subcategory_name"
                  value={formData.subcategory_name}
                  onChange={handleChange}
                  placeholder="Enter sub-category name"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Optional Description Field */}
          {/* <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                />
              </Form.Group>
            </Col>
          </Row> */}

          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Select Category</Form.Label>
                <Form.Control
                  as="select"
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select a Category --</option>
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
                <Form.Label className="fw-bold">SubCategory Image</Form.Label>
                <Form.Control type="file" accept="image/*" onChange={handleImageChange} />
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

          <Button type="submit" className="w-100" variant="primary" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> Updating...
              </>
            ) : (
              "Update SubCategory"
            )}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default EditSubCategoryModal;
