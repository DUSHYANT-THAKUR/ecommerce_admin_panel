import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  BsCartCheckFill,
  BsFillBagCheckFill,
  BsPersonFillCheck,
} from "react-icons/bs";
import { BiBox } from "react-icons/bi";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import baseUrl from "../../BaseUrl/baseUrl";
const DashboardPage = () => {
  const [chartData,setchartData]=useState([])
  const [totalOrder, settotalOrder] = useState("");
  const [successOrder, setsuccessOrder] = useState("");
  const [failedOrder, setfailedOrder] = useState("");
  const [totalProduct, settotalProduct] = useState("");
    const auth = sessionStorage.getItem('token');
  // useEffect(() => {
  //   fetchOrders();
  //   fetchdata()
  // }, []);
  const fetchOrders = async () => {
    try {
       const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/countDetails`, {},config);
      settotalOrder(response.data.totalOrder[0].Total);
      setsuccessOrder(response.data.successOrder[0].Total);
      setfailedOrder(response.data.failedOrder[0].Total);
      settotalProduct(response.data.totalProduct[0].Total);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };
    const fetchdata = async () => {
    try {
       const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/monthWiseData`, {},config);
     setchartData(response.data.data)
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };
  const stats = [
    {
      title: "Total Orders",
      value: totalOrder,
      icon: <BsCartCheckFill className="fs-3" />,
      bg: "primary",
    },
    {
      title: "Success Order",
      value: successOrder,
      icon: <BsFillBagCheckFill className="fs-3" />,
      bg: "success",
    },
    {
      title: "Failed Order",
      value: failedOrder,
      icon: <BsPersonFillCheck className="fs-3" />,
      bg: "danger",
    },
    {
      title: "Total Product",
      value: totalProduct,
      icon: <BiBox className="fs-3" />,
      bg: "info",
    },
  ];
  return (
    // <div className="dashboard-page container my-4">
    //   <style
    //     dangerouslySetInnerHTML={{
    //       __html: `
    //         .card-custom {
    //           transition: transform 0.3s;
    //           border: none;
    //           border-radius: 1rem;
    //           padding: 1rem;
    //           color: white;
    //         }
    //         .card-custom:hover {
    //           transform: scale(1.02);
    //         }
    //         .icon-circle {
    //           width: 50px;
    //           height: 50px;
    //           border-radius: 50%;
    //           background-color: white;
    //           color: black;
    //           display: flex;
    //           align-items: center;
    //           justify-content: center;
    //           font-size: 1.5rem;
    //         }
    //         .card-title {
    //           font-size: 1rem;
    //           margin-bottom: 0.2rem;
    //         }
    //         .card-value {
    //           font-size: 1.5rem;
    //           font-weight: bold;
    //           margin: 0;
    //         }
    //       `,
    //     }}
    //   />
    //   <h3 className="page-title mb-4">Admin Dashboard</h3>
    //   {/* Cards */}
    //   <div className="row g-4">
    //     {stats.map((stat, idx) => (
    //       <div key={idx} className="col-12 col-md-6 col-lg-3">
    //         <div className={`card-custom bg-${stat.bg}`}>
    //           <div className="d-flex align-items-center gap-3">
    //             <div className="icon-circle">{stat.icon}</div>
    //             <div>
    //               <div className="card-title">{stat.title}</div>
    //               <p className="card-value">{stat.value}</p>
    //             </div>
    //           </div>
    //         </div>
    //       </div>
    //     ))}
    //   </div>
    //   {/* Line Chart */}
    //   <div className="card mt-5 shadow-sm">
    //     <div className="card-body">
    //       <h5 className="mb-3">Monthly Order Overview</h5>
    //       <ResponsiveContainer width="100%" height={300}>
    //         <LineChart data={chartData} margin={{ top: 10, right: 30, bottom: 0, left: 0 }}>
    //           <CartesianGrid strokeDasharray="3 3" />
    //           <XAxis dataKey="month" />
    //           <YAxis />
    //           <Tooltip />
    //           {/* :white_check_mark: Two lines: Success and Failed */}
    //           <Line type="monotone" dataKey="success" stroke="#28A745" strokeWidth={2} name="Success Orders" />
    //           <Line type="monotone" dataKey="failed" stroke="#DC3545" strokeWidth={2} name="Failed Orders" />
    //         </LineChart>
    //       </ResponsiveContainer>
    //     </div>
    //   </div>
    // </div>
    <div>
      Admin Dashboard
    </div>
  );
};
export default DashboardPage;