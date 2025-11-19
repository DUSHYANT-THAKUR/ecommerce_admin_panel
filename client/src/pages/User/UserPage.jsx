import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaComment, FaEye, FaTrashAlt } from "react-icons/fa";
import baseUrl from "../../BaseUrl/baseUrl";
import ViewUser from "./ViewUser";
import SearchBox from "../../components/SearchBox";
import Paginations from "../../components/Pagination";
const UsersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalType, setModalType] = useState(null); // "view", "edit", "add"
  const [selectedId, setSelectedId] = useState(null);

    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(0);
    const [message, setMessage] = useState("");
    const auth = sessionStorage.getItem('token');

const openModal = (type, id = null) => {
  setModalType(type);
  setSelectedId(id);
};

const closeModal = () => {
  setModalType(null);
  setSelectedId(null);
};
  const fetchUsers = async () => {
    try {
      let formData = new FormData()
      formData.append("page",page)
      formData.append("searchItem",searchTerm)
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/viewUser`, formData,config);
      setUserList(response.data.result || []);
      setTotalPage(response.data.totalPage)
      setMessage(response.data.message)
      setLoading(false);
    } catch (error) {
      console.error("Error fetching users:", error);
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchUsers();
  }, [page,searchTerm]);
  const deleteUser = async (id) => {
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/deleteUser`, {
        page: 1,
        id: id,
      },config);
      fetchUsers();
    } catch (error) {
      console.error("Error fetching users:", error);
      setLoading(false);
    }
  };

  return (
    <div className="container my-4">
        <div className="search-bar mb-4">
        <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </div>
      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>PhoneNo</th>
                <th>Email</th>
                <th>securityPin</th>
                <th>Date Joined</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {userList.length > 0 ? (
                userList.map((user, index) => (
                  <tr key={user.id}>
                    <td>{index + 1}</td>
                    <td>{user.firstName + " " + user.lastName}</td>
                    <td>{user.phoneNo}</td>
                    <td>{user.email}</td>
                    <td>{user.securityPin}</td>
                    <td>{user.createdDate}</td>
                    {/* <td>{user.dateJoined}</td> */}
                <td className="text-center">
                  <div className="d-flex justify-content-center gap-3">
                    <button className="btn btn-info btn-sm" onClick={()=>{openModal("view",user.id)}}>
                      <FaEye className="me-1"/> View
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteUser(user.id)}
                    >
                      <FaTrashAlt className="me-1"/> Delete
                    </button>
                  </div>
                </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
            {modalType === "view" && (
  <ViewUser show={true} onClose={closeModal} id={selectedId} />
)}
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
  );
};
export default UsersPage;
