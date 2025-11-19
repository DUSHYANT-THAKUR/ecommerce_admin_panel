import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaTrashAlt, FaEye, FaEdit } from "react-icons/fa";
import AddNewCategoryModal from "./AddNewCategoryModal";
import ViewCategoryModal from "./ViewCategory"
import EditCategoryPage from "./EditCategoryPage";
import axios from "axios";
import "../../css/product.css";
import Paginations from "../../components/Pagination";
import baseUrl from "../../BaseUrl/baseUrl";
import { showToast } from "../../components/Toastify";
import SearchBox from "../../components/SearchBox";


const Category = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [modalType, setModalType] = useState(null); // "view", "edit", "add"
  const [selectedId, setSelectedId] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [message, setMessage] = useState("");
  const auth = sessionStorage.getItem("token")


  // const handleSearch = (e) => setSearchTerm(e.target.value);
  const openModal = (type, id = null) => {
    setModalType(type);
    setSelectedId(id);
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedId(null);
  };

  const AllProduct = async () => {
    try {
      const formData = new FormData();
      formData.append("page", page)
      formData.append("searchItem", searchTerm)
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/fetchCategory`, formData, config);
      if (response.data.result && Array.isArray(response.data.result)) {
        setProducts(response.data.result);
        setTotalPage(response.data.totalPage)
        setMessage(response.data.message)
      } else {
        console.error("Unexpected data format:", response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/deleteCategory`, {
        category_id: id,
      }, config);

      if (response.data.status) {
        showToast('deleted Successfully', 'success')
        AllProduct(); // Refresh the product list
      } else {
        alert("Failed to delete Category.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      // alert("An error occurred while deleting the product.");
    }
  };


  useEffect(() => {
    AllProduct();
  }, [page, searchTerm]);

  return (
    <div className="admin-product-page">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center my-3">
          <h3>Manage Category</h3>
          <button onClick={() => openModal("add")} className="btn btn-primary">
            Add New Category
          </button>
        </div>

        <div className="search-bar mb-4">
          <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </div>

        <div className="table-responsive ">
          <table className="table table-bordered table-striped table-hover align-middle text-center shadow-sm " >
            <thead className="table-dark " >
              <tr >
                <th>ID</th>
                <th>Category Name</th>
                {/* <th>Category Image</th> */}
                <th>Category Description</th>
                {/* <th>Created On</th> */}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.category_id}>
                  <td style={{ width: "5%" }}>{product.category_id}</td>

                  <td style={{ width: "35%" }}>
                    <div className="d-flex align-items-center">
                      <img
                        src={`${baseUrl}/uploads/${product.category_image}`}
                        alt={product.category_name}
                        className="img-fluid rounded me-3"
                        style={{ height: "5rem", width: "5rem", objectFit: "cover" }}
                      />
                      <span className="fw-bold">{product.category_name}</span>
                    </div>
                  </td>

                  <td style={{ width: "40%" }}>{product.description.replace(/<[^>]+>/g, "")}</td>

                  <td style={{ width: "10%" }}>
                    <div className="d-flex justify-content-center flex-wrap gap-2">
                      <Link
                        onClick={() => openModal("view", product.category_id)}
                        className="btn btn-outline-info btn-sm"
                        title="View Category"
                      >
                        <FaEye className="me-1" />
                      </Link>

                      <Link
                        onClick={() => openModal("edit", product.category_id)}
                        className="btn btn-outline-warning btn-sm"
                        title="Edit Category"
                      >
                        <FaEdit className="me-1" />
                      </Link>

                      <Link
                        onClick={() => handleDeleteProduct(product.category_id)}
                        className="btn btn-outline-danger btn-sm"
                        title="Delete Category"
                      >
                        <FaTrashAlt className="me-1" />
                      </Link>

                    </div>
                  </td>
                </tr>

              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="row">
          <Paginations
            page={page}
            setPage={setPage}
            totalPage={totalPage}
            message={message}
          />
        </div>
        {modalType === "add" && (
          <AddNewCategoryModal show={true} onClose={closeModal} />
        )}
        {modalType === "view" && (
          <ViewCategoryModal show={true} onClose={closeModal} id={selectedId} />
        )}
        {modalType === "edit" && (
          <EditCategoryPage show={true} onClose={closeModal} id={selectedId} />
        )}
      </div>
    </div>
  );
};

export default Category;
