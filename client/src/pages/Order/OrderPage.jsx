import React, { useState, useEffect } from "react";
import axios from "axios";
import baseUrl from "../../BaseUrl/baseUrl";
import ViewOrderModal from "./ViewOrderModal";
import { showToast } from "../../components/Toastify";
import Paginations from "../../components/Pagination";
import SearchBox from "../../components/SearchBox";
const OrdersPage = () => {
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
  }, [page, searchTerm]);


  const fetchOrders = async () => {
    try {
      const formData = new FormData()
      formData.append("searchItem", searchTerm);
      formData.append("page", page)
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth}`,
        },
      };
      const response = await axios.post(`${baseUrl}/order`, formData, config);
      console.log("response", response.data)
      setOrders(response.data.orderHistory || []);
      setTotalPage(response.data.totalPage)
      setMessage(response.data.message)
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
              <th>OrderID</th>
              <th>TransactionId</th>
              <th>Name</th>
              <th>PaymentType</th>
              <th>PayAmount</th>
              <th>PaymentStatus</th>
              <th>OrderDate</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => {
              const transaction = order.transactions?.[0] || {};
              const billing = order.billing || {};

              // Parse `response` field to extract transaction ID
              let parsedResponse = {};
              try {
                parsedResponse = transaction.response ? JSON.parse(transaction.response) : {};
              } catch (err) {
                console.error("Invalid JSON in transaction.response:", err);
              }
              const transactionId = parsedResponse.order_id || "-";

              return (
                <tr key={index}>
                  <td>{order.order_id}</td>
                  <td>{transactionId}</td>
                  <td>{(billing.FirstName || "") + " " + (billing.lastName || "")}</td>
                  <td>{transaction.payment_type || "Online"}</td>
                  <td>₹{transaction.orderAmount || 0}</td>
                  <td>
                    <span
                      className={`badge bg-${transaction.txStatus === "Pending"
                          ? "warning"
                          : transaction.txStatus === "Success"
                            ? "success"
                            : transaction.txStatus === "Failed"
                              ? "danger"
                              : transaction.txStatus === "Refund"
                                ? "info"
                                : "secondary"
                        }`}
                    >
                      {transaction.txStatus || "Unknown"}
                    </span>
                  </td>
                  <td>{new Date(order.purchase_date).toLocaleDateString("en-IN")}</td>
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
              );
            })}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="text-center">No orders found.</p>
        )}
      </div>
      {modalType === "view" && (
        <ViewOrderModal show={true} onClose={closeModal} id={selectedId} />
      )}
      <div className="row">
        <Paginations
          page={page}
          setPage={setPage}
          totalPage={totalPage}
          message={message}
        />
      </div>
    </div>
  );
};
export default OrdersPage;
