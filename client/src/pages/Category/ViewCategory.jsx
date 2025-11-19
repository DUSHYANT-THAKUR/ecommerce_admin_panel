import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  Spinner,
  Row,
  Col,
  Image,
  Alert,
} from "react-bootstrap";
import { FaFolderOpen } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import "../../css/Category.css";

const ViewCategory = ({ show, onClose, id }) => {
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const auth = sessionStorage.getItem("token")

  // Fetch category when modal opens
  useEffect(() => {
    if (show && id) {
      const fetchCategory = async () => {
        try {
           const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
          const response = await axios.post(`${baseUrl}/view_category_details`, {
            category_id: id,
          },config);
          setCategory(response.data.result[0]);
          setError("");
        } catch (err) {
          console.error(err);
          setError("Failed to fetch category details.");
        } finally {
          setLoading(false);
        }
      };

      setLoading(true); // Reset loading state when opening
      fetchCategory();
    }
  }, [show, id]);

  // Reset state when modal is closed
  useEffect(() => {
    if (!show) {
      setCategory(null);
      setError("");
      setLoading(true);
    }
  }, [show]);

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="lg"
      className="view-category-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center gap-2">
          <FaFolderOpen className="text-primary" />
          View Category Details
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : error ? (
          <Alert variant="danger" className="text-center">
            {error}
          </Alert>
        ) : category ? (
          <div className="p-3">
            <Row className="align-items-center g-4">
              <Col md={4} className="text-center">
                <Image
                  src={
                    category?.category_image
                      ? `${baseUrl}/uploads/${category.category_image}`
                      : "https://via.placeholder.com/250x250?text=No+Image"
                  }
                  alt={category?.category_name}
                  fluid
                  rounded
                  className="shadow-sm"
                  style={{ maxHeight: "250px", objectFit: "cover" }}
                />
              </Col>
              <Col md={8}>
                <Row className="mb-2">
                  <Col sm={6}>
                    <strong className="text-muted">Category ID</strong>
                    <div className="fs-5">{category.category_id}</div>
                  </Col>
                  <Col sm={6}>
                    <strong className="text-muted">Category Name</strong>
                    <div className="fs-5">{category.category_name}</div>
                  </Col>
                </Row>
                <Row className="mb-2">
                  <Col sm={6}>
                    <strong className="text-muted">Description</strong>
                    <div className="fs-5">{category.description}</div>
                  </Col>
                  <Col sm={6}>
                    <strong className="text-muted">Created On</strong>
                    <div className="fs-5">{category.created_date}</div>
                  </Col>
                </Row>
              </Col>
            </Row>
          </div>
        ) : (
          <Alert variant="warning" className="text-center">
            Category not found.
          </Alert>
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

export default ViewCategory;
