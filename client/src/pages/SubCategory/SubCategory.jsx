import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaTrashAlt, FaEye, FaEdit } from "react-icons/fa";
import AddNewSubCategoryModal from "./AddNewSubCategoryModal";
import EditSubCategoryModal from "./EditSubCategoryModal";
import Paginations from "../../components/Pagination";
import ViewSubCategory from "./ViewSubCategory";
import axios from "axios";
import "../../css/product.css";
import baseUrl from "../../BaseUrl/baseUrl";
import SearchBox from "../../components/SearchBox";

const Category = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [modalType, setModalType] = useState(null); // "view", "edit", "add"
  const [selectedId, setSelectedId] = useState(null);
  const [products, setProducts] = useState([]);
  const auth = sessionStorage.getItem("token");

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState("");
  const [message, setMessage] = useState("");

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
      formData.append("page", page);
      formData.append("searchItem", searchTerm)
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth}`,
        },
      };
      const response = await axios.post(
        `${baseUrl}/fetchSubCategories`,
        formData,
        config
      );
      if (response.data.result && Array.isArray(response.data.result)) {
        setProducts(response.data.result);
        setTotalPage(response.data.totalPage);
        setMessage(response.data.message);
      } else {
        console.error("Unexpected data format:", response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this Category ?")) {
      try {
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth}`,
          },
        };
        const response = await axios.post(
          `${baseUrl}/deleteSubCategory`,
          {
            id: id,
          },
          config
        );
        if (response.data) {
          alert("Sub Category deleted successfully.");
          AllProduct(); // Refresh the product list
        } else {
          alert("Failed to Sub Category.");
        }
      } catch (error) {
        console.error("Delete error:", error);
        // alert("An error occurred while deleting the product.");
      }
    }
  };

  const handleSearch = (e) => { };

  useEffect(() => {
    AllProduct();
  }, [page, searchTerm]);

  return (
    <div className="admin-product-page">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center my-3">
          <h3>Manage Sub Category</h3>
          <button
            onClick={() => setModalType("add")}
            className="btn btn-primary"
          >
            Add New
          </button>
        </div>

        <div className="search-bar mb-4">
          <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-striped table-hover align-middle text-center shadow-sm">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>SubCategory Name</th>
                {/* <th>SubCategory Image</th>   */}
                <th>Created On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td style={{ width: "5%" }}>{product.id}</td>
                  <td  style={{ width: "20%" }}>{product.category_name}</td>
                  <td style={{ width: "35%" }}><img src={
                    product?.image
                      ? `${baseUrl}/uploads/${product.image}`
                      : "https://via.placeholder.com/250x250?text=No+Image"
                  } className="img-fluid rounded me-3"
                    style={{ height: "5rem", width: "5rem", objectFit: "cover" }} />{product.subcategory_name}</td>
                  {/* <td>{product.image}</td> */}
                  <td>{product.created_date}</td>
                  <td style={{ width: "10%" }}>
                    <div className="d-flex  gap-1 justify-content-center">
                      <Link
                        onClick={() => openModal("view", product.id)}
                        className="btn btn-outline-info btn-sm"
                      >
                        <FaEye className="me-1" />
                      </Link>

                      <Link
                        onClick={() => openModal("edit", product.id)}
                        className="btn btn-outline-warning btn-sm"
                      >
                        <FaEdit className="me-1" />
                      </Link>

                      <Link
                        onClick={() => handleDeleteProduct(product.id)}
                        className="btn btn-outline-danger btn-sm"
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
      </div>
      {modalType === "view" && (
        <ViewSubCategory show={true} onClose={closeModal} id={selectedId} />
      )}
      {modalType === "edit" && (
        <EditSubCategoryModal
          show={true}
          onClose={closeModal}
          id={selectedId}
        />
      )}
      {modalType === "add" && (
        <AddNewSubCategoryModal show={true} onClose={closeModal} />
      )}
    </div>
  );
};

export default Category;
