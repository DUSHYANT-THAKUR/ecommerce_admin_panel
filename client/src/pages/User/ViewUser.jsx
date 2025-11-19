import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Row, Col, Badge } from "react-bootstrap";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import "../../css/Category.css";
import {
  FaUserAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaCalendarAlt,
} from "react-icons/fa";

const ViewUser = ({ show, onClose, id }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
    const auth = sessionStorage.getItem('token');
  const fetchUser = async () => {
    setLoading(true);
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/viewUserById`, { id },config);
      if (response.data) {
        setData(response.data.result[0]);
      } else {
        setData(null);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (id) {
      fetchUser();
    }
  }, [id]);
  return (
    <Modal show={show} onHide={onClose} centered size="md">
      <Modal.Header closeButton>
        <Modal.Title>
          <FaUserAlt className="me-2 text-primary" />
          User Details
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : data ? (
          <div className="p-2">
            <Row className="mb-3">
              <Col xs={12} className="text-center">
                <img
                  src="https://cdn-icons-png.flaticon.com/512/10841/10841603.png"
                  alt={data.firstName}
                  style={{
                    maxHeight: "150px",
                    objectFit: "cover",
                    borderRadius: "40%",
                  }}
                />
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaUserAlt className="me-2 text-secondary" />
                  Name:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.firstName + " " + data.lastName}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaPhoneAlt className="me-2 text-success" />
                  Phone No:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.phoneNo}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaEnvelope className="me-2 text-info" />
                  Email ID:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.email}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaCalendarAlt className="me-2 text-warning" />
                  Joining Date:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.createdDate}
              </Col>
            </Row>
          </div>
        ) : (
          <p className="text-danger text-center">User details not found.</p>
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

export default ViewUser;
