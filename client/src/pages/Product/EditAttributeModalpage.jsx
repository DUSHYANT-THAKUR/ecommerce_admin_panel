import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner, Form, Row, Col } from "react-bootstrap";
import { FaEdit, FaTimes } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";

const EditAttributeModalpage = ({ show, onClose, id }) => {
  const [formData, setFormData] = useState({
    product_name: "",
    description: "",
    productType: "simple",
    price: "",
    quantity: "",
    discount_percentage: "",
    discount_amount: 0,
    final_rate: 0,
    category_id: "",
    subcategory_id: "",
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
  const [attributeOptionsFromAPI, setAttributeOptionsFromAPI] = useState([]);
  const auth = sessionStorage.getItem('token');

  const fetchCategories = async () => {
    try {
 const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/fetchCategory`, {},config);
      setCategories(res.data.result || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchSubCategories = async (categoryId) => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/fetchSubCategories`, {
        category_id: categoryId,
      },config);
      setSubcategories(res.data.result || []);
    } catch (err) {
      console.error("Error fetching subcategories:", err);
    }
  };

  const fetchAllAttribute = async () => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/fetchAllAttributes`, {},config);
      const formattedAttributes = res.data.result.map((attr) => ({
        name: attr.attributes_name,
        values: JSON.parse(attr.attribute_values),
      }));
      setAttributeOptionsFromAPI(formattedAttributes);
    } catch (err) {
      console.error("Error fetching attributes:", err);
    }
  };

  const fetchProduct = async () => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/viewProductById`, { id },config);
      const data = res.data.result[0];

      const parsedPrice = JSON.parse(data.price || "[]");
      const parsedFinalRate = JSON.parse(data.final_rate || "[]");

      // Detect attribute type dynamically from API
      const attributeGroup = attributeOptionsFromAPI.find((group) =>
        group.values.includes(parsedPrice[0]?.attribute)
      );

      const detectedType = attributeGroup?.name || "";
      setSelectedType(detectedType);

      const initialValues = {};
      parsedPrice.forEach((item) => {
        initialValues[item.attribute] = {
          checked: true,
          price: item.price,
        };
      });
      setValues(initialValues);

      const discount_amount = (data.price * data.discount_percentage) / 100;
      const final_rate = data.price - discount_amount;

      setFormData({
        product_name: data.product_name,
        description: data.description,
        productType: data.product_type,
        price: data.price,
        quantity: data.quantity,
        discount_percentage: data.discount_percentage,
        discount_amount,
        final_rate,
        category_id: data.category_id,
        subcategory_id: data.subcategory_id,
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
      fetchAllAttribute(); // Fetch attributes first
    }
  }, [show, id]);

  // Refetch product once attributes are available
  useEffect(() => {
    if (attributeOptionsFromAPI.length > 0 && show && id) {
      fetchProduct();
    }
  }, [attributeOptionsFromAPI]);

  useEffect(() => {
    const priceArray = Object.entries(values)
      .filter(([_, val]) => val.checked && val.price)
      .map(([attribute, val]) => ({
        attribute,
        price: parseFloat(val.price),
      }));

    const discount_percentage = parseFloat(formData.discount_percentage || 0);

    const discounts = priceArray.map(({ attribute, price }) => {
      const discount = (price * discount_percentage) / 100;
      return {
        attribute,
        discountAmount: discount.toFixed(2),
      };
    });

    const finals = priceArray.map(({ attribute, price }) => {
      const discount = (price * discount_percentage) / 100;
      const finalRate = price - discount;
      return {
        attribute,
        finalRate: finalRate.toFixed(2),
      };
    });

    setDiscountAmount(discounts);
    setFinalRate(finals);
  }, [values, formData.discount_percentage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "category_id") {
      setFormData((prev) => ({ ...prev, subcategory_id: "" }));
      fetchSubCategories(value);
    }
  };

  const handleCheckboxChange = (type, value) => {
    setValues((prev) => ({
      ...prev,
      [value]: {
        ...prev[value],
        checked: !prev[value]?.checked,
        price: prev[value]?.price || "",
      },
    }));
  };

  const handlePriceChange = (value, price) => {
    setValues((prev) => ({
      ...prev,
      [value]: {
        ...prev[value],
        price,
      },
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

    const priceArray = Object.entries(values)
      .filter(([_, val]) => val.checked)
      .map(([attribute, val]) => ({
        attribute,
        price: val.price,
      }));

    data.append("price", JSON.stringify(priceArray));
    data.append("discount_amount", JSON.stringify(discountAmount));
    data.append("final_rate", JSON.stringify(finalRate));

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
          {/* Product Name */}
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

          {/* Quantity */}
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

          {/* Category */}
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

          {/* SubCategory */}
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

          {/* Description */}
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

          {/* Attribute Type */}
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label className="fw-bold">Attribute Type</Form.Label>
                <Form.Select
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value);
                    setValues({});
                  }}
                >
                  <option value="">-- Select Attribute Type --</option>
                  {attributeOptionsFromAPI.map((attr) => (
                    <option key={attr.name} value={attr.name}>
                      {attr.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          {/* Attribute Values with Price */}
          {selectedType && (
            <Row className="mb-3">
              {attributeOptionsFromAPI
                .find((attr) => attr.name === selectedType)
                ?.values.map((option) => (
                  <Col
                    md={6}
                    key={option}
                    className="d-flex align-items-center mb-2"
                  >
                    <Form.Check
                      type="checkbox"
                      label={option}
                      checked={values[option]?.checked || false}
                      onChange={() =>
                        handleCheckboxChange(selectedType, option)
                      }
                      className="me-2"
                    />
                    {values[option]?.checked && (
                      <Form.Control
                        type="number"
                        placeholder="Price"
                        value={values[option]?.price || ""}
                        onChange={(e) =>
                          handlePriceChange(option, e.target.value)
                        }
                        className="ms-2 w-50"
                      />
                    )}
                  </Col>
                ))}
            </Row>
          )}

          {/* Discount Percentage */}
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-bold">Discount (%)</Form.Label>
                <Form.Control
                  type="number"
                  name="discount_percentage"
                  value={formData.discount_percentage}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Discount Amounts */}
          {discountAmount.length > 0 && (
            <Row className="mb-3">
              {discountAmount.map((item, idx) => (
                <Col md={4} key={idx}>
                  <Form.Label className="fw-bold">
                    Discount for {item.attribute}
                  </Form.Label>
                  <Form.Control value={item.discountAmount} readOnly />
                </Col>
              ))}
            </Row>
          )}

          {/* Final Rates */}
          {finalRate.length > 0 && (
            <Row className="mb-3">
              {finalRate.map((item, idx) => (
                <Col md={4} key={idx}>
                  <Form.Label className="fw-bold">
                    Final Rate for {item.attribute}
                  </Form.Label>
                  <Form.Control value={item.finalRate} readOnly />
                </Col>
              ))}
            </Row>
          )}

          {/* Product Image */}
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
                <Spinner animation="border" size="sm" /> Updating...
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

export default EditAttributeModalpage;

// import React, { useState, useEffect } from "react";
// import { Modal, Button, Spinner, Form, Row, Col } from "react-bootstrap";
// import { FaEdit, FaTimes } from "react-icons/fa";
// import axios from "axios";
// import baseUrl from "../../BaseUrl/baseUrl";

// const EditAttributeModalpage = ({ show, onClose, id }) => {
//   const [formData, setFormData] = useState({
//     product_name: "",
//     description: "",
//     price: "",
//     quantity: "",
//     discount_percentage: "",
//     discount_amount: 0,
//     final_rate: 0,
//     category_id: "",
//     subcategory_id: "",
//   });

//   const [image, setImage] = useState(null);
//   const [preview, setPreview] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [categories, setCategories] = useState([]);
//   const [subcategories, setSubcategories] = useState([]);
//   const [error, setError] = useState("");
//   const [values, setValues] = useState({});
//   const [selectedType, setSelectedType] = useState("");
//   const [discountAmount, setDiscountAmount] = useState([]);
//   const [finalRate, setFinalRate] = useState([]);

//   const attributeOptions = {
//     size: ["S", "M", "L", "XL"],
//     liquid: ["250 ML", "500 ML", "1000 ML"],
//   };

//   const fetchCategories = async () => {
//     try {
//       const res = await axios.post(
//         `${baseUrl}/fetchCategory`,
//         {},
//         {
//           headers: { "Content-Type": "application/json" },
//         }
//       );
//       setCategories(res.data.result || []);
//     } catch (err) {
//       console.error("Error fetching categories:", err);
//     }
//   };

//   const fetchSubCategories = async (categoryId) => {
//     try {
//       const res = await axios.post(
//         `${baseUrl}/fetchSubCategories`,
//         { category_id: categoryId },
//         { headers: { "Content-Type": "application/json" } }
//       );
//       setSubcategories(res.data.result || []);
//     } catch (err) {
//       console.error("Error fetching subcategories:", err);
//     }
//   };

//   const handleCheckboxChange = (type, value) => {
//     setValues((prev) => ({
//       ...prev,
//       [value]: {
//         ...prev[value],
//         checked: !prev[value]?.checked,
//         price: prev[value]?.price || "",
//       },
//     }));
//   };

//   const handlePriceChange = (value, price) => {
//     setValues((prev) => ({
//       ...prev,
//       [value]: {
//         ...prev[value],
//         price,
//       },
//     }));
//   };

//   const fetchProduct = async () => {
//     try {
//       const res = await axios.post(
//         `${baseUrl}/viewProductById`,
//         { id },
//         { headers: { "Content-Type": "application/json" } }
//       );
//       const data = res.data.result[0];
//       const parsedPrice = JSON.parse(data.price || "[]");
//       const parsedFinalRate = JSON.parse(data.final_rate || "[]");

//       // Auto-detect attribute type
//       const attributeType = parsedPrice[0]?.attribute.includes("ML")
//         ? "liquid"
//         : "size";
//       setSelectedType(attributeType);

//       // Build values state for checkboxes
//       const initialValues = {};
//       parsedPrice.forEach((item) => {
//         initialValues[item.attribute] = {
//           checked: true,
//           price: item.price,
//         };
//       });
//       setValues(initialValues);

//       const discount_amount = (data.price * data.discount_percentage) / 100;
//       const final_rate = data.price - discount_amount;

//       setFormData({
//         product_name: data.product_name,
//         description: data.description,
//         price: data.price,
//         quantity: data.quantity,
//         discount_percentage: data.discount_percentage,
//         discount_amount: discount_amount,
//         final_rate: final_rate,
//         category_id: data.category_id,
//         subcategory_id: data.subcategory_id,
//       });

//       if (data.image) {
//         setPreview(`${baseUrl}/uploads/${data.image}`);
//       }

//       fetchSubCategories(data.category_id);
//     } catch (err) {
//       console.error("Error fetching product:", err);
//     }
//   };

//     const fetchAllAttribute = async () => {
//     try {
//       const response = await axios.post(`${baseUrl}/fetchAllAttributes`, {}, {
//         headers: { "Content-Type": "application/json" },
//       });

//       // Convert stringified array to actual array
//       const formattedAttributes = response.data.result.map(attr => ({
//         name: attr.attributes_name,
//         values: JSON.parse(attr.attribute_values),
//       }));

//       // setAttributeOptionsFromAPI(formattedAttributes);
//     } catch (err) {
//       console.error("Error fetching attributes:", err);
//     }
//   };

//   useEffect(() => {
//     if (show && id) {
//       fetchCategories();
//       fetchProduct();
//       fetchAllAttribute();
//     }
//   }, [show, id]);

// useEffect(() => {
//   const priceArray = Object.entries(values)
//     .filter(([_, val]) => val.checked && val.price)
//     .map(([attribute, val]) => ({
//       attribute,
//       price: parseFloat(val.price),
//     }));

//   const discount_percentage = parseFloat(formData.discount_percentage || 0);

//   const discounts = priceArray.map(({ attribute, price }) => {
//     const discount = (price * discount_percentage) / 100;
//     return {
//       attribute,
//       discountAmount: discount.toFixed(2),
//     };
//   });

//   const finals = priceArray.map(({ attribute, price }) => {
//     const discount = (price * discount_percentage) / 100;
//     const finalRate = price - discount;
//     return {
//       attribute,
//       finalRate: finalRate.toFixed(2),
//     };
//   });

//   setDiscountAmount(discounts);
//   setFinalRate(finals);
// }, [values, formData.discount_percentage]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));

//     if (name === "category_id") {
//       setFormData((prev) => ({ ...prev, subcategory_id: "" }));
//       fetchSubCategories(value);
//     }
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     setImage(file);
//     if (file) setPreview(URL.createObjectURL(file));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     const data = new FormData();
//     data.append("product_id", id);
//     data.append("product_name", formData.product_name);
//     data.append("quantity", formData.quantity);
//     data.append("category_id", formData.category_id);
//     data.append("subcategory_id", formData.subcategory_id);
//     data.append("description", formData.description);
//     data.append("discount_percentage", formData.discount_percentage);
//     data.append("price", JSON.stringify(
//       Object.entries(values)
//         .filter(([_, val]) => val.checked)
//         .map(([attribute, val]) => ({
//           attribute,
//           price: val.price,
//         }))
//     ));

//     data.append("discount_amount", JSON.stringify(discountAmount));
//     data.append("final_rate", JSON.stringify(finalRate));
//     if (image) {
//       data.append("product_image", image);
//     }

//     try {
//       const res = await axios.post(`${baseUrl}/updateProduct`, data, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });

//       if (res.status === 200) {
//         onClose();
//         window.location.reload();
//       } else {
//         setError("Failed to update product.");
//       }
//     } catch (err) {
//       console.error("Error updating product:", err);
//       setError("An error occurred.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Modal show={show} onHide={onClose} centered>
//       <Modal.Header className="bg-primary text-white">
//         <Modal.Title>
//           <FaEdit className="me-2" /> Edit Product
//         </Modal.Title>
//         <Button variant="light" onClick={onClose}>
//           <FaTimes />
//         </Button>
//       </Modal.Header>

//       <Modal.Body>
//         <Form onSubmit={handleSubmit}>
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Product Name</Form.Label>
//                 <Form.Control
//                   type="text"
//                   name="product_name"
//                   value={formData.product_name}
//                   onChange={handleChange}
//                   required
//                 />
//               </Form.Group>
//             </Col>
//           </Row>
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Quantity</Form.Label>
//                 <Form.Control
//                   type="text"
//                   name="quantity"
//                   value={formData.quantity}
//                   onChange={handleChange}
//                   required
//                 />
//               </Form.Group>
//             </Col>
//           </Row>
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Category</Form.Label>
//                 <Form.Control
//                   as="select"
//                   name="category_id"
//                   value={formData.category_id}
//                   onChange={handleChange}
//                   required
//                 >
//                   <option value="">-- Select Category --</option>
//                   {categories.map((cat) => (
//                     <option key={cat.category_id} value={cat.category_id}>
//                       {cat.category_name}
//                     </option>
//                   ))}
//                 </Form.Control>
//               </Form.Group>
//             </Col>
//           </Row>
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">SubCategory</Form.Label>
//                 <Form.Control
//                   as="select"
//                   name="subcategory_id"
//                   value={formData.subcategory_id}
//                   onChange={handleChange}
//                   required
//                 >
//                   <option value="">-- Select SubCategory --</option>
//                   {subcategories.map((sub) => (
//                     <option key={sub.id} value={sub.id}>
//                       {sub.subcategory_name}
//                     </option>
//                   ))}
//                 </Form.Control>
//               </Form.Group>
//             </Col>
//           </Row>
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Description</Form.Label>
//                 <Form.Control
//                   as="textarea"
//                   rows={3}
//                   name="description"
//                   value={formData.description}
//                   onChange={handleChange}
//                   required
//                 />
//               </Form.Group>
//             </Col>
//           </Row>
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Attribute Type</Form.Label>
//                 <Form.Select
//                   value={selectedType}
//                   onChange={(e) => {
//                     setSelectedType(e.target.value);
//                     setValues({}); // Clear values on change
//                   }}
//                 >
//                   <option value="">-- Select Attribute Type --</option>
//                   <option value="size">Size</option>
//                   <option value="liquid">Liquid</option>
//                 </Form.Select>
//               </Form.Group>
//             </Col>
//           </Row>
//           <Row className="mb-3">
//             {selectedType && (
//               <Row className="mb-3">
//                 {attributeOptions[selectedType].map((option) => (
//                   <Col
//                     md={6}
//                     key={option}
//                     className="d-flex align-items-center"
//                   >
//                     <Form.Check
//                       type="checkbox"
//                       label={option}
//                       checked={values[option]?.checked || false}
//                       onChange={() =>
//                         handleCheckboxChange(selectedType, option)
//                       }
//                       className="me-2"
//                     />
//                     {values[option]?.checked && (
//                       <Form.Control
//                         type="number"
//                         placeholder="Price"
//                         value={values[option]?.price || ""}
//                         onChange={(e) =>
//                           handlePriceChange(option, e.target.value)
//                         }
//                         className="ms-2 w-50"
//                       />
//                     )}
//                   </Col>
//                 ))}
//               </Row>
//             )}
//             <Col md={6}>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Discount (%)</Form.Label>
//                 <Form.Control
//                   type="number"
//                   name="discount_percentage"
//                   value={formData.discount_percentage}
//                   onChange={handleChange}
//                 />
//               </Form.Group>
//             </Col>
//           </Row>
//             {discountAmount.length > 0 && formData.discount_percentage && (
//                 <Row className="mb-3">
//                   {discountAmount.map((item, index) => {
//                     const columnClass =
//                       discountAmount.length === 1
//                         ? "col-md-12"
//                         : discountAmount.length === 2
//                         ? "col-md-6"
//                         : "col-md-4";

//                     return (
//                       <div className={columnClass} key={index}>
//                         <label className="form-label fw-bold">
//                           Discount For {item.attribute}
//                         </label>
//                         <input
//                           type="number"
//                           value={item.discountAmount}
//                           className="form-control"
//                           readOnly // Remove this if you want the field editable
//                         />
//                       </div>
//                     );
//                   })}
//                 </Row>
//               )}

//               {finalRate.length > 0 && formData.discount_percentage && (
//                 <Row className="mb-3">
//                   {finalRate.map((item, index) => {
//                     const columnClass =
//                       finalRate.length === 1
//                         ? "col-md-12"
//                         : finalRate.length === 2
//                         ? "col-md-6"
//                         : "col-md-4";

//                     return (
//                       <div className={columnClass} key={index}>
//                         <label className="form-label fw-bold">
//                           Final Rate For {item.attribute}
//                         </label>
//                         <input
//                           type="number"
//                           value={item.finalRate}
//                           className="form-control"
//                           readOnly
//                         />
//                       </div>
//                     );
//                   })}
//                 </Row>
//               )}
//           <Row className="mb-3">
//             <Col>
//               <Form.Group>
//                 <Form.Label className="fw-bold">Product Image</Form.Label>
//                 <Form.Control
//                   type="file"
//                   accept="image/*"
//                   onChange={handleImageChange}
//                 />
//                 {preview && (
//                   <div className="mt-3 text-center">
//                     <img
//                       src={preview}
//                       alt="Preview"
//                       className="img-fluid rounded shadow-sm"
//                       style={{ maxHeight: "150px" }}
//                     />
//                   </div>
//                 )}
//               </Form.Group>
//             </Col>
//           </Row>
//           {error && <p className="text-danger">{error}</p>}

//           <Button
//             type="submit"
//             className="w-100"
//             variant="primary"
//             disabled={loading}
//           >
//             {loading ? (
//               <>
//                 <Spinner
//                   as="span"
//                   animation="border"
//                   size="sm"
//                   role="status"
//                   aria-hidden="true"
//                 />{" "}
//                 Updating...
//               </>
//             ) : (
//               "Update Product"
//             )}
//           </Button>
//         </Form>
//       </Modal.Body>
//     </Modal>
//   );
// };

// export default EditAttributeModalpage;
