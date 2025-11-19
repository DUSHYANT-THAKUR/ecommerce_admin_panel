import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaTrashAlt, FaEye, FaEdit } from "react-icons/fa";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import AddNewProductModal from "./addNewProductModal";
import ViewProductModal from "./ViewProductModal";
import EditProductSimpleModalPage from "./EditProductSimpleModalPage";
import EditAttributeModalpage from "./EditAttributeModalpage";
import Paginations from "../../components/Pagination";
import SetAttributeModal from "./SetAttributeModal";
import "../../css/product.css";
import SearchBox from "../../components/SearchBox";
const ProductPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [modalType, setModalType] = useState(null); // "view", "edit", "add"
  const [selectedId, setSelectedId] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [message, setMessage] = useState("");
  const auth = sessionStorage.getItem("token");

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
      formData.append("searchItem", searchTerm);
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth}`,
        },
      };
      const response = await axios.post(
        `${baseUrl}/get_all_products`,
        formData,
        config
      );
      if (response.data.data && Array.isArray(response.data.data)) {
        console.log(response.data.message);
        setProducts(response.data.data);
        setTotalPage(response.data.totalPage);
        setMessage(response.data.message);
      } else {
        console.error("Unexpected data format:", response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };
  const handleDeleteProduct = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth}`,
          },
        };
        const response = await axios.post(
          `${baseUrl}/deleteProduct`,
          {
            product_id: productId,
          },
          config
        );
        if (response.data) {
          alert("Product deleted successfully.");
          AllProduct();
        } else {
          alert("Failed to delete product.");
        }
      } catch (error) {
        console.error("Delete error:", error);
      }
    }
  };

  useEffect(() => {
    AllProduct();
  }, [page, searchTerm]);

  return (
    <div className="admin-product-page">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center my-3">
          <h3>Manage Products</h3>
          <button
            onClick={() => setModalType("add")}
            className="btn btn-primary"
          >
            Add New Product
          </button>
        </div>
        <div className="search-bar mb-4">
          <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </div>
        <div className="table-responsive">
          <table className="table  table-striped table-hover align-middle text-center shadow-sm">
            <thead className="table-dark">
              <tr>
                <th>#ID</th>
                <th>Product Image</th>
                <th>Product Name</th>
                <th>Category</th>
                {/* <th>Price</th> */}
                <th>Quantity</th>
                {/* <th>Final Rate</th> */}
                <th>Product Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, index) => (
                <tr key={product.product_id || index}>
                  <td>{index + 1}</td>
                  <td>
                    {" "}
                    <img
                      src={
                        product.image?.startsWith("http")
                          ? product.image
                          : product.image
                          ? `${baseUrl}/uploads/${product.image}`
                          : "/default-product-image.png"
                      }
                      alt={product.product_name}
                      className="img-thumbnail rounded"
                      style={{
                        height: "100px",
                        objectFit: "cover",
                      }}
                    />
                  </td>
                  <td>{product.product_name}</td>
                  <td>{product.categories}</td>
                  {/* <td>
                    <strong>{product.price}</strong>
                  </td> */}
                  <td>{product.quantity}</td>
                  <td>
                    {product.product_type == "configuration" ? (
                      <div className="d-flex flex-column gap-1">
                        <Link
                          onClick={() =>
                            openModal("productType", product.product_id)
                          }
                          className="btn btn-outline-info btn-sm"
                        >
                          set Attribute
                        </Link>
                      </div>
                    ) : (
                      "Simple"
                    )}
                  </td>
                  {/* <td>
                      {product.final_rate}
                  </td> */}
                  <td>
                    <div className="d-flex justify-content-center  gap-1">
                      <Link
                        onClick={() => openModal("view", product.product_id)}
                        className="btn btn-outline-info btn-sm"
                      >
                        <FaEye className="me-1" />
                      </Link>
                      {product.product_type == "simple" ? (
                        <Link
                          onClick={() =>
                            openModal("editSimple", product.product_id)
                          }
                          className="btn btn-outline-warning btn-sm "
                        >
                          <FaEdit className="me-1" />
                        </Link>
                      ) : (
                        <Link
                          onClick={() =>
                            openModal("editConfig", product.product_id)
                          }
                          className="btn btn-outline-warning btn-sm "
                        >
                          <FaEdit className="me-1" />
                        </Link>
                      )}

                      <Link
                        onClick={() => handleDeleteProduct(product.product_id)}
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
        <ViewProductModal show={true} onClose={closeModal} id={selectedId} />
      )}
      {modalType === "editSimple" && (
        <EditProductSimpleModalPage
          show={true}
          onClose={closeModal}
          id={selectedId}
        />
      )}
      {modalType === "editConfig" && (
        <EditAttributeModalpage
          show={true}
          onClose={closeModal}
          id={selectedId}
        />
      )}
      {modalType === "add" && (
        <AddNewProductModal show={true} onClose={closeModal} />
      )}
      {modalType === "productType" && (
        <SetAttributeModal show={true} onClose={closeModal} id={selectedId} />
      )}
    </div>
  );
};
export default ProductPage;
