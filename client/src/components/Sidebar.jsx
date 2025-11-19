import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  MdDashboard,
  MdCategory,
  MdFilterList
} from "react-icons/md";
import {
  BsCartCheckFill,
  BsLayers
} from "react-icons/bs";
import {
  FaBoxOpen,
  FaUserCircle,
  FaTag
} from "react-icons/fa";
import { IoIosSettings } from "react-icons/io";
import { RiLogoutCircleRLine } from "react-icons/ri";
import { toast } from "react-toastify";

import { ROUTES } from "../App"; // or wherever ROUTES is exported from

const Sidebar = ({ isOpen, isLoggedIn, setIsLoggedIn }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    setIsLoggedIn(false);

    toast.success("Logged out successfully!", {
      position: "bottom-right",
      autoClose: 2000,
      hideProgressBar: true
    });

    navigate(`${ROUTES.LOGIN}`);
  };

  const isActive = (path) => location.pathname === `/${path}`;

  return (
    <div
      className={`sidebar text-dark bg-light p-3 d-flex flex-column pt-5 ${isOpen ? "sidebar-show" : "sidebar-hide"}`}
      style={{  width: "241px" }}
    >
      <h4 className="mb-4 text-center fw-bold">Admin Panel</h4>
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.UPLOAD_CSV) ? "active" : ""}`} to={`/${ROUTES.UPLOAD_CSV}`}>
            <MdDashboard className="fs-5 me-3" /> Upload CSV
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.CATEGORY) ? "active" : ""}`} to={`/${ROUTES.CATEGORY}`}>
            <MdCategory className="fs-5 me-3" /> Category
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.SUB_CATEGORY) ? "active" : ""}`} to={`/${ROUTES.SUB_CATEGORY}`}>
            <BsLayers className="fs-5 me-3" /> Sub Category
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.ATTRIBUTE) ? "active" : ""}`} to={`/${ROUTES.ATTRIBUTE}`}>
            <FaTag className="fs-5 me-3" /> Attribute
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.PRODUCTS) ? "active" : ""}`} to={`/${ROUTES.PRODUCTS}`}>
            <FaBoxOpen className="fs-5 me-3" /> Products
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.ORDER) ? "active" : ""}`} to={`/${ROUTES.ORDER}`}>
            <BsCartCheckFill className="fs-5 me-3" /> Orders
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.USER) ? "active" : ""}`} to={`/${ROUTES.USER}`}>
            <FaUserCircle className="fs-5 me-3" /> Users
          </Link>
        </li>
                <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.CMS) ? "active" : ""}`} to={`/${ROUTES.CMS}`}>
            <FaUserCircle className="fs-5 me-3" /> CMS Pages
          </Link>
        </li>
        <li className="nav-item">
          <Link className={`nav-link ${isActive(ROUTES.SETTINGS) ? "active" : ""}`} to={`/${ROUTES.SETTINGS}`}>
            <IoIosSettings className="fs-4 me-3" /> Website Settings
          </Link>
        </li>

        {/* {isLoggedIn && ( */}
          <li className="nav-item mt-auto">
            <button
              onClick={handleLogout}
              className="nav-link btn btn-link text-decoration-none d-flex align-items-center"
              style={{ cursor: "pointer" }}
            >
              <RiLogoutCircleRLine className="fs-5 me-3" /> Logout
            </button>
          </li>
        {/* )} */}
      </ul>
    </div>
  );
};

export default Sidebar;
