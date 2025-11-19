import React, { useEffect, useState } from "react";
import { FaTimes, FaPlus } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";

const AddNewProductModal = ({ show, onClose }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [optionalFile, setOptionalFile] = useState(null);
  const [optionalPreview, setOptionalPreview] = useState(null);
  const [product_name, setProductName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [category_id, setCategoryId] = useState("");
  const [subcategory_id, setSubcategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [finalRate, setFinalRate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetchCategoryData, setFetchCategoryData] = useState([]);
  const [fetchSubCategoryData, setFetchSubCategoryData] = useState([]);
  const [productType, setProductType] = useState("simple");
  const auth = sessionStorage.getItem('token');

  useEffect(() => {
    if (show) fetchCategories();
  }, [show]);

  const fetchCategories = async () => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/fetchCategory`, {}, config);
      setFetchCategoryData(res.data.result || []);
    } catch (err) {
      console.error("Error fetching categories", err);
    }
  };

  const fetchSubCategories = async (categoryId) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const res = await axios.post(`${baseUrl}/fetchSubCategory`, {
        category_id: categoryId,
      }, config);
      setFetchSubCategoryData(res.data.result || []);
    } catch (err) {
      console.error("Error fetching subcategories", err);
    }
  };

  const handleCategoryChange = (e) => {
    const selectedId = e.target.value;
    setCategoryId(selectedId);
    fetchSubCategories(selectedId);
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    if (selectedFile) {
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleOptionalImageChange = (e) => {
    const selectedFile = e.target.files[0];
    setOptionalFile(selectedFile);
    if (selectedFile) {
      setOptionalPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("optionalImage", optionalFile);
    formData.append("product_name", product_name);
    formData.append("product_type", productType);
    formData.append("quantity", quantity);
    formData.append("category_id", category_id);
    formData.append("subcategory_id", subcategory_id);
    formData.append("description", description);
    if (productType == "simple") {
      const changedPrice = [];
      changedPrice.push({ "attribute": "", price: price })
      const changedAmount = [];
      changedAmount.push({ "attribute": "", discountAmount: discountAmount })
      const changedRate = []
      changedRate.push({ "attribute": "", finalRate: finalRate })

      formData.append("price", JSON.stringify(changedPrice));
      formData.append("discount_percentage", discountPercentage);
      formData.append("discount_amount", JSON.stringify(changedAmount));
      formData.append("final_rate", JSON.stringify(changedRate));
    }

    try {
      await axios.post(`${baseUrl}/add_products`, formData, {
        headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${auth}` },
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

  useEffect(() => {
    const originalPrice = parseFloat(price);
    const discount_percentage = parseFloat(discountPercentage);

    const discount_amount = (originalPrice * discount_percentage) / 100;
    const final_rate = originalPrice - discount_amount;
    console.log(discountAmount,final_rate)
    setDiscountAmount(discount_amount);
    setFinalRate(final_rate);
  }, [price, discountPercentage]);

  return (
    <div
      className={`modal fade ${show ? "show d-block" : ""}`}
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content shadow">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              <FaPlus className="me-2" /> Add New Product
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Product Name</label>
                  <input
                    type="text"
                    value={product_name}
                    onChange={(e) => setProductName(e.target.value)}
                    className="form-control"
                    placeholder="Enter product name"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Quantity</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="form-control"
                    placeholder="0"
                    required
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Select Category</label>
                  <select
                    className="form-select"
                    value={category_id}
                    onChange={handleCategoryChange}
                    required
                  >
                    <option value="">-- Select Category --</option>
                    {fetchCategoryData.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    Select Subcategory
                  </label>
                  <select
                    className="form-select"
                    value={subcategory_id}
                    onChange={(e) => setSubcategoryId(e.target.value)}
                    disabled={!fetchSubCategoryData.length}
                    required
                  >
                    <option value="">-- Select Subcategory --</option>
                    {fetchSubCategoryData.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.subcategory_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="row">
                <div className="col-md-12">
                  <label className="form-label fw-bold">Product Type</label>
                  <select
                    className="form-select"
                    value={productType}
                    onChange={(e) => {
                      setProductType(e.target.value);
                    }}
                  >
                    <option value="">-- Select Product Type --</option>
                    <option value="simple">Simple</option>
                    <option value="configuration">Configuration</option>
                  </select>
                </div>
              </div>
              {productType == "simple" && (
                <div>
                  <div className="row">
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Price (₹)</label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="form-control"
                        placeholder="price"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Discount (%)</label>
                      <input
                        type="text"
                        value={discountPercentage}
                        onChange={(e) => setDiscountPercentage(e.target.value)}
                        className="form-control"
                        placeholder="discount"
                        required
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <label className="form-label fw-bold">
                        Discount Amount
                      </label>
                      <input
                        type="number"
                        value={discountAmount}
                        onChange={(e) => {
                          setDiscountAmount(e.target.value);
                        }}
                        className="form-control"
                        placeholder="discount amount"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Final Rate</label>
                      <input
                        type="number"
                        value={finalRate}
                        onChange={(e) => {
                          setFinalRate(e.target.value);
                        }}
                        className="form-control"
                        placeholder="final rate"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}
              <div className="row">
                <div className="col-md-12">
                  <label className="form-label fw-bold">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="form-control"
                    placeholder="Enter product description"
                    rows="2"
                    required
                  ></textarea>
                </div>
              </div>
              <div className="row">
                <div className="col-md-12">
                  <label className="form-label fw-bold">
                    Upload Product Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleImageChange}
                    required
                  />
                  {preview && (
                    <div className="mt-3 text-center">
                      <img
                        src={preview}
                        alt="Preview"
                        className="img-fluid rounded shadow-sm"
                        style={{ maxHeight: "180px" }}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="row">
                <div className="col-md-12">
                  <label className="form-label fw-bold">
                    Upload Optional Product Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleOptionalImageChange}
                  />
                  {optionalPreview && (
                    <div className="mt-3 text-center">
                      <img
                        src={optionalPreview}
                        alt="Optional Preview"
                        className="img-fluid rounded shadow-sm"
                        style={{ maxHeight: "180px" }}
                      />
                    </div>
                  )}
                </div>
              </div>
              {error && (
                <div className="col-12">
                  <p className="text-danger text-center">{error}</p>
                </div>
              )}
              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-primary w-100 fw-bold"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddNewProductModal;
