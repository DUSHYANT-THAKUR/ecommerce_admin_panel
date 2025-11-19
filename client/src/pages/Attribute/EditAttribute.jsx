import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { FaEdit, FaTimes } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import { showToast } from '../../components/Toastify';

const EditAttribute = ({ show, onClose, id }) => {
  const [formData, setFormData] = useState({
    attributes_name: "",
    attribute_values: [],
    status: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
    const auth = sessionStorage.getItem('token');

  // Fetch attribute data
  const fetchAttributeData = async () => {
    try {
       const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/ViewAttributeById`, { attributes_id:id },config);
      if (res.data?.result?.length > 0) {
        const data = res.data.result[0];
        setFormData({
          attributes_name: data.attributes_name || "",
          attribute_values: Array.isArray(data.attribute_values)
            ? data.attribute_values
            : JSON.parse(data.attribute_values || "[]"),
          status: data.status?.toString() || "",
        });
      }
    } catch (err) {
      console.error("Error fetching attribute:", err);
      setError("Failed to fetch attribute.");
    }
  };

  useEffect(() => {
    if (show && id) {
      fetchAttributeData();
    }
  }, [show, id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAttributeValueChange = (index, newValue) => {
    const updatedValues = [...formData.attribute_values];
    updatedValues[index] = newValue;
    setFormData((prev) => ({
      ...prev,
      attribute_values: updatedValues,
    }));
  };

  const handleAddMore = () => {
    setFormData((prev) => ({
      ...prev,
      attribute_values: [...prev.attribute_values, ""],
    }));
  };

  const handleDeleteValue = (index) => {
    const message = "deleted Successfully"
    setFormData((prev) => {
      const updatedValues = [...prev.attribute_values];
      updatedValues.splice(index, 1);
      return {
        ...prev,
        attribute_values: updatedValues,
      };
    });
 showToast(message,'success');
  };

  // Submit updated data
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const data = new FormData();
    data.append("attributes_id", id);
    data.append("attributes_name", formData.attributes_name);
    data.append("attribute_values", JSON.stringify(formData.attribute_values));
    data.append("status", formData.status);

    try {
      const response = await axios.post(`${baseUrl}/updateAttribute`, data, {
        headers: { "Content-Type": "application/json",Authorization: `Bearer ${auth}` },
      });

      if (response.status === 200 || response.status === 201) {
        onClose();
        window.location.reload();
      } else {
        setError("Failed to update attribute.");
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
          <FaEdit className="me-2" /> Edit Attribute
        </Modal.Title>
        <Button variant="light" onClick={onClose}>
          <FaTimes />
        </Button>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          {/* Attribute Name */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Attribute Name</Form.Label>
            <Form.Control
              type="text"
              name="attributes_name"
              value={formData.attributes_name}
              onChange={handleChange}
              placeholder="Enter attribute name"
              required
            />
          </Form.Group>

          {/* Attribute Values */}
          <Form.Label className="fw-bold">Attribute Values</Form.Label>
          {Array.isArray(formData.attribute_values) &&
            formData.attribute_values.map((value, index) => (
              <Form.Group className="d-flex align-items-center mb-2" key={index}>
                <Form.Label className="me-2 mb-0">Value {index + 1}:</Form.Label>
                <Form.Control
                  type="text"
                  value={value}
                  onChange={(e) => handleAttributeValueChange(index, e.target.value)}
                  required
                />
                {formData.attribute_values.length > 1 && (
                  <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteValue(index)}
                  className="d-flex align-items-center justify-content-center"
                  style={{ width: "32px", height: "32px", padding: 0,marginLeft:"2%" }}
                >
                  <IoMdClose style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#fff" }} />
                </Button>
                )}
              </Form.Group>
            ))}

          <Button
            variant="outline-secondary"
            onClick={handleAddMore}
            className="mb-3"
          >
            + Add More
          </Button>

          {/* Status */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Status</Form.Label>
            <Form.Select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Enable</option>
              <option value="0">Disable</option>
            </Form.Select>
          </Form.Group>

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
              "Update Attribute"
            )}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default EditAttribute;
