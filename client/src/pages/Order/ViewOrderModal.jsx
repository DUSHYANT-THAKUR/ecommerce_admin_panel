import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Row, Col, Badge } from "react-bootstrap";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import "../../css/Category.css";
import {
  FaMoneyCheckAlt,
  FaRegClock,
  FaCalendarCheck,
  FaClipboardList,
  FaCheckCircle,
  FaReceipt,
} from "react-icons/fa";

const ViewOrderModal = ({ show, onClose, id }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const auth = sessionStorage.getItem("token");

  const fetchSubCategory = async () => {
    setLoading(true);
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth}`,
        },
      };
      // Note: We're now sending { order_id: id } to match our backend expectation
      const response = await axios.post(
        `${baseUrl}/viewOrderById`,
        { order_id: id },
        config
      );
      console.log("viewOrderById", response.data.order);
      if (response.data && response.data.order) {
        setData(response.data.order);
      } else {
        setData(null);
      }
    } catch (error) {
      console.error("Failed to fetch order:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSubCategory();
    }
  }, [id]);

  const getOrderStatus = (status) => {
    switch (parseInt(status)) {
      case 0:
        return "Pending";
      case 1:
        return "Delivered";
      case 2:
        return "Processing";
      case 3:
        return "Cancelled";
      case 4:
        return "Refund Requested";
      case 5:
        return "Refund Complete";
      default:
        return "Unknown";
    }
  };

  const getPaymentStatus = (status) => {
    switch (parseInt(status)) {
      case 0:
        return "Pending";
      case 1:
        return "Success";
      case 2:
        return "Failed";
      case 3:
        return "Refunded";
      default:
        return "Unknown";
    }
  };

  // Function to safely parse the transaction response JSON and return transaction ID.
  const getTransactionId = (transaction) => {
    let parsedResponse = {};
    try {
      parsedResponse = transaction?.response
        ? JSON.parse(transaction.response)
        : {};
    } catch (err) {
      console.error("Invalid JSON in transaction.response:", err);
    }
    return parsedResponse.order_id || "-";
  };

  return (
    <Modal show={show} onHide={onClose} centered size="md">
      <Modal.Header closeButton>
        <Modal.Title>
          <FaReceipt className="me-2 text-primary" />
          Order Details
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : data ? (
          <div className="p-2">
            {/* Order Details */}
            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaClipboardList className="me-2 text-secondary" />
                  Order ID:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.order_id}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaMoneyCheckAlt className="me-2 text-success" />
                  Amount:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                ₹ {data.transactions?.[0]?.orderAmount || 0}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaClipboardList className="me-2 text-info" />
                  Transaction ID:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {getTransactionId(data.transactions?.[0])}
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaCalendarCheck className="me-2 text-warning" />
                  Order Status:
                </strong>
              </Col>
              <Col xs={6}>
                <Badge
                  bg="secondary"
                  className="font-common-style"
                >
                  {getOrderStatus(data.order_status)}
                </Badge>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaCheckCircle className="me-2 text-primary" />
                  Payment Status:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                <Badge
                  bg={
                    data.payment_status === "1"
                      ? "success"
                      : data.payment_status === "2"
                        ? "danger"
                        : data.payment_status === "3"
                          ? "warning"
                          : "secondary"
                  }
                >
                  {getPaymentStatus(data.payment_status)}
                </Badge>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={6}>
                <strong>
                  <FaRegClock className="me-2 text-dark" />
                  Order Date:
                </strong>
              </Col>
              <Col xs={6} className="font-common-style">
                {data.transactions?.[0]?.txTime || "-"}
              </Col>
            </Row>
          </div>
        ) : (
          <p className="text-danger text-center">
            Order details not found.
          </p>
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

export default ViewOrderModal;
