import React, { useState, useEffect } from "react";
import baseUrl from "../../BaseUrl/baseUrl";
import { showToast } from "../../components/Toastify";
import {
  Form,
  Button,
  Row,
  Col,
  Spinner,
  Alert,
  Container,
  Card,
} from "react-bootstrap";
import axios from "axios";

const SettingPage = () => {
  const [formData, setFormData] = useState({
    site_name: "",
    contact_email: "",
    contact_phone: "",
    address: "",
    currency: "USD",
    merchantno: "",
    secretKey: "",
    pay_by: "",
    payment_mode: "",
    description: "",
    callback_url: "",
    company_Name: ""
  });

  const [logo, setLogo] = useState(null);
  const [favicon, setFavicon] = useState(null);
  const [previewLogo, setPreviewLogo] = useState(null);
  const [previewFavicon, setPreviewFavicon] = useState(null);
  const [loading, setLoading] = useState(false);
  const auth = sessionStorage.getItem('token');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const config = {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${auth}`
          }
        }
        const res = await axios.post(`${baseUrl}/getSettings`, {}, config);
        setFormData(res.data);
        if (res.data.logo) setPreviewLogo(`${baseUrl}/uploads/${res.data.logo}`);
        if (res.data.favicon) setPreviewFavicon(`${baseUrl}/uploads/${res.data.favicon}`);
      } catch (err) {
        console.error("Error fetching settings:", err);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e, type) => {
    const file = e.target.files[0];
    if (type === "logo") {
      setLogo(file);
      setPreviewLogo(URL.createObjectURL(file));
    } else {
      setFavicon(file);
      setPreviewFavicon(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });
    if (logo) data.append("logo", logo);
    if (favicon) data.append("favicon", favicon);

    try {
      const res = await axios.post(`${baseUrl}/updateSettings`, data, {
        headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${auth}` },
      });

      if (res.status === 200) {
        showToast("updated successfully", 'success')
      }
    } catch (err) {
      console.error("Error updating settings:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="my-5">
      <Card className="shadow-sm border-0 rounded-lg">
        <Card.Body>
          <h2 className="mb-4 text-primary text-center">Website Settings</h2>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Site Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="site_name"
                    value={formData.site_name}
                    onChange={handleChange}
                    placeholder="Enter site name"
                    required
                    className="form-input"
                  />
                </Form.Group>
              </Col>              

              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Company Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="company_Name"
                    value={formData.company_Name}
                    onChange={handleChange}
                    placeholder="Enter Company Name"
                    required
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Address</Form.Label>
                  <Form.Control
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Full address"
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">MID</Form.Label>
                  <Form.Control
                    type="text"
                    name="merchantno"
                    value={formData.merchantno}
                    onChange={handleChange}
                    placeholder="123"
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Secret Key</Form.Label>
                  <Form.Control
                    type="text"
                    name="secretKey"
                    value={formData.secretKey}
                    onChange={handleChange}
                    placeholder="dfghj"
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Pay By</Form.Label>
                  <Form.Control
                    type="text"
                    name="pay_by"
                    value={formData.pay_by}
                    onChange={handleChange}
                    placeholder="2"
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Payment Mode</Form.Label>
                  <Form.Control
                    type="text"
                    name="payment_mode"
                    value={formData.payment_mode}
                    onChange={handleChange}
                    placeholder="LIVE"
                    className="form-input"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Contact Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="contact_email"
                    value={formData.contact_email}
                    onChange={handleChange}
                    placeholder="contact@example.com"
                    className="form-input"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Contact Phone</Form.Label>
                  <Form.Control
                    type="text"
                    name="contact_phone"
                    value={formData.contact_phone}
                    onChange={handleChange}
                    placeholder="+1234567890"
                    className="form-input"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>

              <Col md={4}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Currency</Form.Label>
                  <Form.Control
                    type="text"
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    placeholder="e.g. USD"
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Description</Form.Label>
                  <Form.Control
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="E-Commerce Website"
                    className="form-input"
                  />
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">Callback URL</Form.Label>
                  <Form.Control
                    type="text"
                    name="callback_url"
                    value={formData.callback_url}
                    onChange={handleChange}
                    placeholder="e.g. USD"
                    className="form-input"
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* <Form.Group className="mb-4">
              <Form.Label className="fw-semibold">Meta Title</Form.Label>
              <Form.Control
                type="text"
                name="meta_title"
                value={formData.meta_title}
                onChange={handleChange}
                placeholder="Page meta title"
                className="form-input"
              />
            </Form.Group> */}

            {/* <Form.Group className="mb-4">
              <Form.Label className="fw-semibold">Meta Description</Form.Label>
              <Form.Control
                as="textarea"
                name="meta_description"
                rows={3}
                value={formData.meta_description}
                onChange={handleChange}
                placeholder="Page meta description"
                className="form-input"
              />
            </Form.Group>          */}

            {/* {[
              { label: "About Us", name: "about_us" },
              { label: "Terms & Conditions", name: "terms_conditions" },
              { label: "Privacy Policy", name: "privacy_policy" },
              { label: "Return Policy", name: "return_policy" },
            ].map(({ label, name }) => (
              <Form.Group className="mb-4" key={name}>
                <Form.Label className="fw-semibold">{label}</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  className="form-input"
                />
              </Form.Group>
            ))} */}

            {/* <Form.Group className="mb-5">
              <Form.Label className="fw-semibold">Footer Text</Form.Label>
              <Form.Control
                type="text"
                name="footer_text"
                value={formData.footer_text}
                onChange={handleChange}
                placeholder="Footer text here"
                className="form-input"
              />
            </Form.Group> */}

            <Row className="mb-4 align-items-center">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold">Logo</Form.Label>
                  <Form.Control
                    type="file"
                    onChange={(e) => handleImageChange(e, "logo")}
                    className="form-input"
                  />
                  {previewLogo && (
                    <img
                      src={previewLogo}
                      alt="logo"
                      height="60"
                      className="mt-3 rounded shadow-sm"
                      style={{ objectFit: "contain" }}
                    />
                  )}
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold">Favicon</Form.Label>
                  <Form.Control
                    type="file"
                    onChange={(e) => handleImageChange(e, "favicon")}
                    className="form-input"
                  />
                  {previewFavicon && (
                    <img
                      src={previewFavicon}
                      alt="favicon"
                      height="40"
                      className="mt-3 rounded shadow-sm"
                      style={{ objectFit: "contain" }}
                    />
                  )}
                </Form.Group>
              </Col>
            </Row>

            <div className="text-center">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="px-5"
              >
                {loading ? <Spinner animation="border" size="sm" /> : "Update"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Custom styles */}
      <style jsx="true">{`
        .form-input {
          transition: box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .form-input:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 6px #0d6efd66;
          outline: none;
        }
        .fw-semibold {
          font-weight: 600;
        }
      `}</style>
    </Container>
  );
};

export default SettingPage;
