import React, { useState } from "react";
import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { FaEdit, FaTimes } from "react-icons/fa";
import { IoMdAddCircleOutline } from "react-icons/io";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import { showToast } from "../../components/Toastify";

const AddAttribute = ({ show, onClose }) => {
  const [attributeName, setAttributeName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [attributeValues, setAttributeValues] = useState([""]);
  const auth = sessionStorage.getItem('token');
  const handleAddMore = () => {
    setAttributeValues([...attributeValues, ""]);
  };
  const handleAttributeValueChange = (index, newValue) => {
    const updatedValues = [...attributeValues];
    updatedValues[index] = newValue;
    setAttributeValues(updatedValues);
  };
  const handleDelete = (index) => {
    const updatedValues = attributeValues.filter((_, i) => i !== index);
    setAttributeValues(updatedValues.length > 0 ? updatedValues : [""]);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData();
    data.append("attributes_name", attributeName);
    data.append("attribute_values", JSON.stringify(attributeValues));
    try {
      const response = await axios.post(`${baseUrl}/addAttribute`, data, {
        headers: { "Content-Type": "application/json" ,Authorization: `Bearer ${auth}`},
      });

      if (response.status==200) {
        onClose();
        showToast('added Successfully','success')
   setTimeout(() => {
    window.location.reload();
  }, 2000);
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
          <IoMdAddCircleOutline className="me-2" /> Add New Attribute
        </Modal.Title>
        <Button variant="light" onClick={onClose}>
          <FaTimes />
        </Button>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-12">
              <Form.Group>
                <Form.Label className="fw-bold">Attribute Type</Form.Label>
                <Form.Control
                  type="text"
                  onChange={(e) => setAttributeName(e.target.value)}
                  placeholder="Enter attribute name"
                  required
                />
              </Form.Group>
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-12">
              <Form.Label className="fw-bold">Attribute Values</Form.Label>
              {attributeValues.map((value, index) => (
                <Form.Group
                  className="d-flex align-items-center mb-2"
                  key={index}
                >
                  <Form.Control
                    type="text"
                    value={value}
                    onChange={(e) =>
                      handleAttributeValueChange(index, e.target.value)
                    }
                    placeholder={`Value ${index + 1}`}
                    required
                  />
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(index)}
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: "32px",
                      height: "32px",
                      padding: 0,
                      marginLeft: "2%",
                    }}
                  >
                    <FaTimes />
                  </Button>
                </Form.Group>
              ))}

              <Button
                variant="outline-secondary"
                onClick={handleAddMore}
                className="mt-2"
              >
                + Add More
              </Button>
            </div>
          </div>

          {error && <p className="text-danger mt-3">{error}</p>}

          <Button
            type="submit"
            className="w-100 mt-3"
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
                Adding...
              </>
            ) : (
              "Add Attribute"
            )}  
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default AddAttribute;
