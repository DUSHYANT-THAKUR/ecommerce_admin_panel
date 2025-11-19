import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Row, Col, Badge } from "react-bootstrap";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import "../../css/Category.css";

// Updated Icons
import {
  FaHashtag,
  FaTag,
  FaToggleOn,
  FaCalendarPlus,
  FaCalendarCheck,
  FaReceipt,
  FaListUl
} from "react-icons/fa";

const ViewAttribute = ({ show, onClose, id }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const auth = sessionStorage.getItem('token');

  const ViewAttribute = async () => {
    setLoading(true);
    try {
       const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/ViewAttributeById`, {
        attributes_id: id,
      },config);
      if (response.data) {
        setData(response.data.result[0]);
      } else {
        setData(null);
      }
    } catch (error) {
      console.error("Failed to fetch attribute:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      ViewAttribute();
    }
  }, [id]);

  return (
    <Modal show={show} onHide={onClose} centered size="md">
      <Modal.Header closeButton>
        <Modal.Title>
          <FaReceipt className="me-2 text-primary" />
          View Attribute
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
              <Col xs={6}>
                <strong>
                  <FaHashtag className="me-2 text-secondary" />
                  Attribute ID :
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                 {data.attributes_id}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaTag className="me-2 text-info" />
                  Attribute Name :
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.attributes_name}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaToggleOn className="me-2 text-primary" />
                  Status:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                <Badge bg={data.status == "1" ? "success" : "danger"}>
                  {data.status == "1" ? "Enable" : "Disable"}
                </Badge>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaListUl className="me-2 text-dark" />
                  Attribute Values:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.attribute_values}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaCalendarPlus className="me-2 text-dark" />
                  Created Date:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.created_on}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaCalendarCheck className="me-2 text-dark" />
                  Updated Date:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.updated_on}
              </Col>
            </Row>
          </div>
        ) : (
          <p className="text-danger text-center">Attribute details not found.</p>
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

export default ViewAttribute;
