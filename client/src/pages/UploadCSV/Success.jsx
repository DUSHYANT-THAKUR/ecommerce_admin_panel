import React from "react";
import { Link } from "react-router-dom";
import { MdCheckCircle } from "react-icons/md";
import "./Success.css"; // Keep custom styles here

const Success = () => {
  return (
    <div className="success-wrapper">
      <div className="success-card">
        <div className="success-icon">
          <MdCheckCircle />
        </div>
        <h2 className="success-title">Uploaded Successfully!</h2>
        <p className="success-message">
          Your file has been uploaded. <br />
          Thank you for your patience!
        </p>
        <Link to="/products" className="btn btn-success view-btn">
          View Uploaded Products
        </Link>
      </div>
    </div>
  );
};

export default Success;
