import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner, Form } from "react-bootstrap";
import { FaTimes } from "react-icons/fa";
import { IoMdAddCircleOutline } from "react-icons/io";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";

function SetAttributeModal({ show, onClose, id }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState("");
  const [values, setValues] = useState({});
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [discountAmount, setDiscountAmount] = useState([]);
  const [finalRate, setFinalRate] = useState([]);
  const [attributeOptionsFromAPI, setAttributeOptionsFromAPI] = useState([]);
  const auth = sessionStorage.getItem('token');


  const handleCheckboxChange = (value) => {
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
        price: price,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("product_id", id);
    formData.append("product_attribute", selectedType);
    formData.append("discount_percentage", discountPercentage);
    formData.append("discount_amount", JSON.stringify(discountAmount));
    formData.append("final_rate", JSON.stringify(finalRate));

    const attributeArray = Object.entries(values)
      .filter(([key, val]) => val.checked && val.price)
      .map(([key, val]) => ({
        attribute: key,
        price: val.price,
      }));

    formData.append("price", JSON.stringify(attributeArray));

    try {
      await axios.post(`${baseUrl}/setAttribute`, formData, {
        headers: { "Content-Type": "application/json" ,Authorization: `Bearer ${auth}`},
      });
      setLoading(false);
      onClose();
      window.location.reload();
    } catch (err) {
      console.error("Error adding product:", err);
      setError("There was an error while adding the product.");
      setLoading(false);
    }
  };

  const fetchAllAttribute = async () => {
    try {
      const response = await axios.post(
        `${baseUrl}/fetchAllAttributes`,
        {},
        {
          headers: { "Content-Type": "application/json" ,Authorization: `Bearer ${auth}`},
        }
      );

      // Convert stringified array to actual array
      const formattedAttributes = response.data.result.map((attr) => ({
        name: attr.attributes_name,
        values: JSON.parse(attr.attribute_values),
      }));

      setAttributeOptionsFromAPI(formattedAttributes);
    } catch (err) {
      console.error("Error fetching attributes:", err);
    }
  };

  useEffect(() => {
    fetchAllAttribute();
  }, []);

  useEffect(() => {
    const attributeArray = Object.entries(values)
      .filter(([key, val]) => val.checked && val.price)
      .map(([key, val]) => ({
        attribute: key,
        price: val.price,
      }));

    const discountAmountArray = [];
    const discountFinalRateArray = [];

    for (let i = 0; i < attributeArray.length; i++) {
      const { attribute, price } = attributeArray[i];
      const originalPrice = parseFloat(price) || 0;
      const discount_percentage = parseFloat(discountPercentage) || 0;

      const discount_amount = (originalPrice * discount_percentage) / 100;
      const final_rate = originalPrice - discount_amount;

      discountAmountArray.push({
        attribute: attribute,
        discountAmount: discount_amount.toFixed(2),
      });

      discountFinalRateArray.push({
        attribute: attribute,
        finalRate: final_rate.toFixed(2),
      });
    }

    setDiscountAmount(discountAmountArray);
    setFinalRate(discountFinalRateArray);
  }, [values, discountPercentage]);

  const selectedAttributeValues =
    attributeOptionsFromAPI.find((attr) => attr.name === selectedType)
      ?.values || [];

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header className="bg-primary text-white">
        <Modal.Title>
          <IoMdAddCircleOutline className="me-2" /> Set Attribute
        </Modal.Title>
        <Button variant="light" onClick={onClose}>
          <FaTimes />
        </Button>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <div className="row mb-3">
            <div className="col-md-12">
              <label className="form-label fw-bold">Select Attribute</label>
              <select
                className="form-select"
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value);
                  setValues({});
                }}
              >
                <option value="">-- Select Attribute Type --</option>
                {attributeOptionsFromAPI.map((attr, index) => (
                  <option key={index} value={attr.name}>
                    {attr.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedAttributeValues.length > 0 && (
            <div className="row">
              {selectedAttributeValues.map((option) => (
                <div
                  className="col-md-6 mb-3 d-flex align-items-center"
                  key={option}
                >
                  <input
                    type="checkbox"
                    className="form-check-input me-2"
                    id={option}
                    checked={values[option]?.checked || false}
                    onChange={() => handleCheckboxChange(option)}
                  />
                  <label htmlFor={option} className="me-2">
                    {option}
                  </label>
                  {values[option]?.checked && (
                    <input
                      type="number"
                      placeholder="Price"
                      className="form-control ms-2 w-50"
                      value={values[option]?.price || ""}
                      onChange={(e) =>
                        handlePriceChange(option, e.target.value)
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="row">
            <div className="col-md-12">
              <label className="form-label fw-bold">Discount (%)</label>
              <input
                type="number"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          {discountAmount.length > 0 && discountPercentage && (
            <div className="row">
              {discountAmount.map((item, index) => {
                const columnClass =
                  discountAmount.length === 1
                    ? "col-md-12"
                    : discountAmount.length === 2
                    ? "col-md-6"
                    : "col-md-4";
                return (
                  <div className={columnClass} key={index}>
                    <label className="form-label fw-bold">
                      Discount For {item.attribute}
                    </label>
                    <input
                      type="number"
                      value={item.discountAmount}
                      className="form-control"
                      readOnly
                    />
                  </div>
                );
              })}
            </div>
          )}

          {finalRate.length > 0 && discountPercentage && (
            <div className="row mt-3">
              {finalRate.map((item, index) => {
                const columnClass =
                  finalRate.length === 1
                    ? "col-md-12"
                    : finalRate.length === 2
                    ? "col-md-6"
                    : "col-md-4";
                return (
                  <div className={columnClass} key={index}>
                    <label className="form-label fw-bold">
                      Final Rate For {item.attribute}
                    </label>
                    <input
                      type="number"
                      value={item.finalRate}
                      className="form-control"
                      readOnly
                    />
                  </div>
                );
              })}
            </div>
          )}

          {error && <p className="text-danger">{error}</p>}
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
              "Set Attribute"
            )}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default SetAttributeModal;
