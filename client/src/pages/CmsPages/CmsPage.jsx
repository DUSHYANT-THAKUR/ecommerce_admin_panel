import React, { useState, useEffect } from "react";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
// import ViewOrderModal from "./ViewOrderModal";
import { showToast } from "../../components/Toastify";
import Paginations from "../../components/Pagination";
import SearchBox from "../../components/SearchBox";
const CmsPage = () => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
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


  useEffect(() => {
    fetchOrders();
  }, []);


  const fetchOrders = async () => {
    try {
    //   const formData = new FormData()
    //   formData.append("searchItem", searchTerm);
    //   formData.append("page", page)
      const config = {
        headers: {
          "Content-Type": "application/json",
        //   Authorization: `Bearer ${auth}`,
        },
      };
      const response = await axios.post(`${baseUrl}/view_all_pages`, {}, config);
      console.log("response", response.data)
      setOrders(response.data.result || []);
    //   setTotalPage(response.data.totalPage)
    //   setMessage(response.data.message)
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };
  const handleDelete = async (id) => {
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth}`,
        },
      };
      const response = await axios.post(
        `${baseUrl}/deleteOrder`,
        { id },
        config
      );
      if (response.status == 200) {
        showToast("deleted Successfully", "success");
      }
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  return (
    <div className="container my-4">
      <div className="search-bar mb-4">
        <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      </div>
      <div className="table-responsive">
        <table className="table table-hover table-bordered text-center">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Slug</th>
              <th>Content</th>
              <th>Created On</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => (
                <tr key={index}>
                  <td>{order.id}</td>
                  <td>{order.title}</td>
                  <td>{order.slug}</td>
                  <td>{order.content}</td>
                  <td>{order.created_at}</td>
                  <td className="d-flex flex-row">
                    <button
                      className="btn btn-sm btn-info me-2"
                      onClick={() => openModal("view", order.order_id)}
                    >
                      View
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(order.order_id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="text-center">No orders found.</p>
        )}
      </div>
      {/* {modalType === "view" && (
        <ViewOrderModal show={true} onClose={closeModal} id={selectedId} />
      )} */}
      {/* <div className="row">
        <Paginations
          page={page}
          setPage={setPage}
          totalPage={totalPage}
          message={message}
        />
      </div> */}
    </div>
  );
};
export default CmsPage;
