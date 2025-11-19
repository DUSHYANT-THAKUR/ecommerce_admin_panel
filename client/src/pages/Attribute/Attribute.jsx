// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { FaTrashAlt, FaEye, FaEdit,FaListUl  } from "react-icons/fa";
// import baseUrl from "../../BaseUrl/baseUrl";
// import ViewAttribute from "./ViewAttribute";
// import AddAttribute from "./AddAttribute";
// import EditAttribute from "./EditAttribute";
// import { Link } from "react-router-dom";
// import Paginations from "../../components/Pagination";
// import SearchBox from "../../components/SearchBox";
// const Attribute = () => {
//   const [data, setData] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [modalType, setModalType] = useState(null); // "view", "edit", "add"
//   const [selectedId, setSelectedId] = useState(null);
//     const auth = sessionStorage.getItem('token');

//      const [page, setPage] = useState(1);
//       const [totalPage, setTotalPage] = useState(0);
//       const [message, setMessage] = useState("");

//   const openModal = (type, id = null) => {
//     setModalType(type);
//     setSelectedId(id);
//   };

//   const closeModal = () => {
//     setModalType(null);
//     setSelectedId(null);
//   };

//   const fetchAttribute = async () => {
//     try {
//        const formData = new FormData();
//       formData.append("page",page)
//       formData.append("searchItem",searchTerm)
//        const config = {
//         headers : {
//           'Content-Type':'application/json',
//           Authorization: `Bearer ${auth}`,
//         }
//       }
//       const response = await axios.post(`${baseUrl}/fetchAttribute`, formData,config);
//      // setData(response.data.result || []);
//       if (response.data.result && Array.isArray(response.data.result)) {
//         setData(response.data.result);
//         setTotalPage(response.data.totalPage)
//         setMessage(response.data.message)
//       } else {
//         console.error("Unexpected data format:", response.data);
//       }
//     } catch (error) {
//       console.error("Error fetching Attributes:", error);
//     }
//   };
//   useEffect(() => {
//     fetchAttribute();
//   }, [page,searchTerm]);
//   const handleDeleteAttribute = async (id) => {
//     try {
//        const config = {
//         headers : {
//           'Content-Type':'application/json',
//           Authorization: `Bearer ${auth}`,
//         }
//       }
//       const response = await axios.post(`${baseUrl}/deleteAttribute`, {attributes_id:id},config);
//       console.log(response)
//       if(response.data){
//         alert("deleted Successfully")
//          window.location.reload();
//       }
//     } catch (error) {
//       console.error("Error fetching Attributes:", error);
//     }
//   };

//   return (
//     <div className="container my-4">
//         <div className="d-flex justify-content-between align-items-center my-3">
//           <h3>Attribute List</h3>
//           <button onClick={()=>openModal("add")} className="btn btn-primary">
//             Add New Attribute
//           </button>
//         </div>
//          <div className="search-bar mb-4">
//         <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
//         </div>
//       <div className="table-responsive">
//         <table className="table table-bordered table-striped table-hover align-middle text-center shadow-sm">
//           <thead className="table-dark">
//             <tr>
//               <th>Attribute #ID</th>
//               <th>Attribute Name</th>
//               <th>status</th>
//               <th>created_on</th>
//               <th>Action</th>
//             </tr>
//           </thead>
//           <tbody>
//             {data.map((order) => (
//               <tr key={order.attributes_id}>
//                 <td>{order.attributes_id}</td>
//                 <td>{order.attributes_name}</td>
//                 <td>
//                   <span
//                     className={`badge bg-${
//                       order.status == "1" ? "success" : "danger"
//                     }`}
//                   >
//                     {order.status == "1" ? "Enable" : "Disable"}
//                   </span>
//                 </td>
//                 <td>{order.created_on}</td>
//                 <td>
//                   <div className="d-flex flex-column gap-1">
//                     <Link
//                       onClick={() => openModal("view", order.attributes_id)}
//                       className="btn btn-outline-info btn-sm"
//                     >
//                       <FaEye className="me-1" /> View
//                     </Link>

//                     <Link
//                       onClick={() => openModal("edit", order.attributes_id)}
//                       className="btn btn-outline-warning btn-sm"
//                     >
//                       <FaEdit className="me-1" /> Edit
//                     </Link>

//                     <Link
//                       onClick={() => handleDeleteAttribute(order.attributes_id)}
//                       className="btn btn-outline-danger btn-sm"
//                     >
//                       <FaTrashAlt className="me-1" /> Delete
//                     </Link>
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         {data.length === 0 && <p className="text-center">No Attributes.</p>}
//       </div>
//        <div className="row">
//           <Paginations
//             page={page}
//             setPage={setPage}
//             totalPage={totalPage}
//             message={message}
//           />
//         </div>
//       {modalType === "view" && (
//         <ViewAttribute show={true} onClose={closeModal} id={selectedId} />
//       )}
//       {modalType === "edit" && (
//         <EditAttribute show={true} onClose={closeModal} id={selectedId} />
//       )}
//       {modalType === "add" && <AddAttribute show={true} onClose={closeModal} />}
//     </div>
//   );
// };
// export default Attribute;


import React from 'react'
import DescriptionHtmlEditor from '../../components/DescriptionHtmlEditor'
function Attribute() {
  return (
    <div>
      <DescriptionHtmlEditor />
    </div>
  )
}

export default Attribute

