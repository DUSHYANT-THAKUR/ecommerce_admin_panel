import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Row, Col, Badge } from "react-bootstrap";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import "../../css/Category.css"
import { FaTag, FaCalendarAlt, FaImage, FaLayerGroup, FaList } from "react-icons/fa";

const ViewSubCategory = ({ show, onClose, id }) => {
  const [subcategory, setSubCategory] = useState(null);
  const [loading, setLoading] = useState(false);
    const auth = sessionStorage.getItem('token');

  const fetchSubCategory = async () => {
    setLoading(true);
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/viewSubCategory`, {
        id: id,
      },
    config);
      if (response.data) {
        setSubCategory(response.data.result[0]);
      } else {
        setSubCategory(null);
      }
    } catch (error) {
      console.error("Failed to fetch sub-category:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSubCategory();
    }
  }, [id]);

  return (
    <Modal show={show} onHide={onClose} centered size="md">
      <Modal.Header closeButton>
        <Modal.Title>
          {/* <FaList className="me-2 text-primary" /> */}
          Sub Category Details
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : subcategory ? (
          <div className="p-2">
            <Row className="mb-3">
              <Col xs={12} className="text-center">
                {subcategory.image ? (
                  <img
                    src={`${baseUrl}/uploads/${subcategory.image}`}
                    alt={subcategory.subcategory_name}
                    className="img-fluid rounded shadow"
                    style={{ maxHeight: "200px", objectFit: "cover" }}
                  />
                ) : (
                  <div className="text-muted">
                    <FaImage className="me-2" />
                    No image available
                  </div>
                )}
              </Col>
            </Row>

            <Row className="mb-2">
              <Col xs={6}>
                <strong><FaTag className="me-2 text-secondary" />SubCategory ID:</strong>
              </Col>
              <Col xs={6} className="font-common-style">
              {subcategory.id}
              </Col>
            </Row>

            <Row className="mb-2">
              <Col xs={6}>
                <strong><FaLayerGroup className="me-2 text-success" />Category Name:</strong>
              </Col>
              <Col xs={6} className="font-common-style">{subcategory.category_name}</Col>
            </Row>

            <Row className="mb-2">
              <Col xs={6}>
                <strong><FaList className="me-2 text-info" />SubCategory Name:</strong>
              </Col>
              <Col xs={6} className="font-common-style">{subcategory.subcategory_name}</Col>
            </Row>

            <Row className="mb-2">
              <Col xs={6}>
                <strong><FaCalendarAlt className="me-2 text-warning" />Created On:</strong>
              </Col>
              <Col xs={6} className="font-common-style">{subcategory.created_date}</Col>
            </Row>
          </div>
        ) : (
          <p className="text-danger text-center">Sub-category details not found.</p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ViewSubCategory;
