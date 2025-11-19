import React, { useEffect, useState } from "react";
import { FaPlusCircle, FaTimes } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";

const AddNewSubCategoryModal = ({ show, onClose }) => {
  const [productData, setProductData] = useState({
    category_id:"",
    subcategory_name: "",
    // description: "",
  });
  const [categoryImage, setCategoryImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories,setCategories] = useState([]);
    const auth = sessionStorage.getItem('token');
  

    const fetchCategories = async () => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/fetchCategories`,{},config);
      setCategories(response.data.result || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch categories.");
    }
  };
  useEffect(()=>
  {
fetchCategories()
  },[])
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setCategoryImage(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("category_id", productData.category_id);
    formData.append("subcategory_name", productData.subcategory_name);
    formData.append("image", categoryImage);
    // formData.append("description", productData.description);
    

    try {
      const response = await axios.post(`${baseUrl}/addSubCategory`, formData, {
        headers: { "Content-Type": "multipart/form-data" ,Authorization: `Bearer ${auth}`},
      });
      setLoading(false);
      onClose();
      window.location.reload();
    } catch (err) {
      console.error("Add error:", err);
      setError("Failed to add category.");
      setLoading(false);
    }
  };

  return (
    <div
      className={`modal fade ${show ? "show d-block" : ""}`}
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow-lg">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              <FaPlusCircle className="me-2" />
              Add Sub Category
            </h5>
            <button type="button" style={{backgroundColor:"#38833840",border:"none"}} onClick={onClose}>
              <FaTimes />
            </button>
          </div>

          <div className="modal-body px-4">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-bold">Sub Category Name</label>
                <input
                  type="text"
                  name="subcategory_name"
                  className="form-control"
                  value={productData.subcategory_name}
                  onChange={handleChange}
                  placeholder="Enter sub category"
                  required
                />
              </div>
              <div className="mb-3">
  <label className="form-label fw-bold">Select Category</label>
  <select
    className="form-select"
    name="category_id"
    value={productData.category_id}
    onChange={handleChange}
    required
  >
    <option value="">-- Select a Category --</option>
    {categories.map((cat) => (
      <option key={cat.category_id} value={cat.category_id}>
        {cat.category_name}
      </option>
    ))}
  </select>
</div>

              {/* <div className="mb-3">
                <label className="form-label fw-bold">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  value={productData.description}
                  onChange={handleChange}
                  placeholder="Enter category description"
                  required
                ></textarea>
              </div> */}

              <div className="mb-3">
                <label className="form-label fw-bold">Category Image</label>
                <input
                  type="file"
                  className="form-control"
                  onChange={handleImageChange}
                  accept="image/*"
                  required
                />
                {preview && (
                  <div className="mt-3 text-center">
                    <img
                      src={preview}
                      alt="Preview"
                      className="img-fluid rounded shadow-sm"
                      style={{ maxHeight: "150px" }}
                    />
                  </div>
                )}
              </div>

              {error && <p className="text-danger text-center">{error}</p>}

              <button
                type="submit"
                className="btn btn-primary w-100 mt-2"
                disabled={loading}
              >
                {loading ? "Adding..." : "Add Sub Category"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddNewSubCategoryModal;
