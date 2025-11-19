import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Modal, Button, Spinner } from "react-bootstrap";
import "../../css/product.css";
import baseUrl from "../../BaseUrl/baseUrl";
import { showToast } from "../../components/Toastify";

const EditCategoryPage = ({ show, onClose, id }) => {
  const quillRef = useRef(null);
  const editorRef = useRef(null);
  const auth = sessionStorage.getItem('token');

  const [formData, setFormData] = useState({
    category_name: "",
    description: "",
    image: null,
    imagePreview: null,
  });

  const [loading, setLoading] = useState(true);

  const fetchCategoryDetails = async () => {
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
      const data = response.data.result[0];

      setFormData({
        category_name: data.category_name,
        description: data.description,
        image: null,
        imagePreview: `${baseUrl}/uploads/${data.category_image}`,
      });

      if (quillRef.current) {
        quillRef.current.root.innerHTML = data.description;
      }

      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch category details:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show && id) {
      setLoading(true);
      fetchCategoryDetails();
    }
  }, [id, show]);

  // Load Quill
  useEffect(() => {
    const loadQuill = () => {
      if (!window.Quill) {
        const script = document.createElement("script");
        script.src = "https://cdn.quilljs.com/1.3.7/quill.min.js";
        script.onload = initQuill;
        document.body.appendChild(script);

        const link = document.createElement("link");
        link.href = "https://cdn.quilljs.com/1.3.7/quill.snow.css";
        link.rel = "stylesheet";
        document.head.appendChild(link);
      } else {
        initQuill();
      }
    };

    const initQuill = () => {
      if (editorRef.current && !quillRef.current) {
        quillRef.current = new window.Quill(editorRef.current, {
          theme: "snow",
          modules: {
            toolbar: [
              [{ header: [1, 2, false] }],
              ["bold", "italic", "underline"],
              [{ list: "ordered" }, { list: "bullet" }],
              ["blockquote", "code-block"],
              ["link", "image"],
              [{ align: [] }],
              ["clean"],
            ],
          },
        });

        quillRef.current.on("text-change", () => {
          setFormData((prev) => ({
            ...prev,
            description: quillRef.current.root.innerHTML,
          }));
        });
      }
    };

    loadQuill();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("category_id", id);
    data.append("category_name", formData.category_name);
    data.append("description", formData.description);

    if (formData.image) {
      data.append("category_image", formData.image);
    } else {
      const existingFilename = formData.imagePreview?.split("/").pop();
      data.append("existingImage", existingFilename);
    }

    try {
      const response = await axios.post(`${baseUrl}/updateCategory`, data, {
        headers: { "Content-Type": "multipart/form-data",Authorization: `Bearer ${auth}` },
        
      });

      if (response.status === 200) {
        showToast('updated Successfully','success')
        onClose(); // close modal
      }
      window.location.reload()
    } catch (error) {
      console.error("Update failed:", error);
      showToast('updated Successfully','error')
    }
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="lg"
      backdrop="static"
      className="edit-category-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>✏️ Edit Category</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Image Preview */}
            <div className="mb-3 text-center">
              {formData.imagePreview && (
                <img
                  src={formData.imagePreview}
                  alt="Preview"
                  className="img-thumbnail mb-2"
                  style={{ maxHeight: "200px", borderRadius: "10px" }}
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="form-control"
              />
              <small className="text-muted d-block mt-1">Upload new category image</small>
            </div>

            {/* Category Name */}
            <div className="mb-3">
              <label className="form-label fw-bold">📛 Category Name</label>
              <input
                type="text"
                name="category_name"
                className="form-control"
                value={formData.category_name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="mb-3">
              <label className="form-label fw-bold">📝 Description</label>
              <div
                ref={editorRef}
                style={{
                  height: "220px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  backgroundColor: "#fff",
                  padding: "10px",
                }}
              ></div>
            </div>

            {/* Footer Buttons */}
            <div className="d-flex justify-content-end">
              <Button variant="secondary" onClick={onClose} className="me-2">
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                ✅ Update
              </Button>
            </div>
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default EditCategoryPage;
