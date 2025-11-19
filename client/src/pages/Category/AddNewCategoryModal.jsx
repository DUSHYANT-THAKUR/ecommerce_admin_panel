import React, { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import { showToast } from "../../components/Toastify";

const AddNewProductModal = ({ show, onClose }) => {
  const auth = sessionStorage.getItem("token")
  const [productData, setProductData] = useState({
    category_name: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categoryImage, setCategoryImage] = useState();
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData({
      ...productData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("category_name", productData.category_name);
    formData.append("category_image", categoryImage);
    formData.append("description", productData.description);

    try {
      const response = await axios.post(`${baseUrl}/addCategory`, formData, {
        headers: {
          "Content-Type": "multipart/form-data", // ✅ required for FormData to work
          Authorization: `Bearer ${auth}`,
        },
      });
      if(response.status==200){
      setLoading(false);
      showToast('added Successfully','success')
      onClose();
      }
      window.location.reload();
    } catch (err) {
      console.error("Error adding product:", err);
      setError("There was an error while adding the product.");
      setLoading(false);
    }
  };
  return (
    <div
      className={`modal ${show ? "show" : ""}`}
      style={{ display: show ? "block" : "none" }}
    >
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Add New Category</h5>
            <button
              type="button"
              className="btn btn-sm btn-light border-0"
              onClick={onClose}
              style={{
                fontSize: "1rem",
                lineHeight: "1",
                padding: "4px 8px",
              }}
              aria-label="Close"
              title="Close"
            >
              <FaTimes />
            </button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              {/* Description Fields */}
              <div className="form-group mb-3">
                <label htmlFor="category_image">Category Image</label>
                <input
                  type="file"
                  id="category_image"
                  name="category_image" // ✅ important: match backend multer field name
                  className="form-control"
                  onChange={(e) => setCategoryImage(e.target.files[0])}
                />
              </div>
              <div className="form-group mb-3">
                <label htmlFor="category_name">Category Name</label>
                <input
                  type="text"
                  id="category_name"
                  name="category_name"
                  value={productData.category_name}
                  onChange={handleChange}
                  className="form-control mt-2"
                />
              </div>
              <div className="form-group mb-3">
                <label htmlFor="description">Category Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={productData.description}
                  onChange={handleChange}
                  className="form-control mt-2"
                />
              </div>
              <div className="form-group mb-3">
                {/* <label htmlFor="subcategory">Select Subcategory</label> */}
                {/* <select
              id="subcategory"
              name="subcategory"
              value={productData.subcategory || ""}
              onChange={handleChange}
              className="form-control mt-2"
            >
              <option value="">-- Select a Subcategory --</option>
              {subCategory?.map((sub) => (
                <option key={sub.category_id} value={sub.sub_category_name}>
                  {sub.name}
                </option>
              ))}
            </select> */}
              </div>
              {error && <p className="text-danger">{error}</p>}
              <button
                type="submit"
                className="btn btn-primary w-100 mt-3"
                disabled={loading}
              >
                {loading ? "Adding..." : "Add Category"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddNewProductModal;
