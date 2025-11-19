// import React from "react";

// const Header = ({ toggleSidebar }) => {
//   return (
//     <div className="header d-flex justify-content-between align-items-center px-3 py-3 text-white sticky-top" style={{backgroundColor:"#669ef1"}}>
//       <button
//         className="btn btn-outline-light d-md-none"
//         onClick={toggleSidebar}
//       >
//         ☰
//       </button>
//       <h5 className="m-0">Gaming E-commerce Admin</h5>
//       <div>User Profile</div>
//     </div>
//   );
// };

// export default Header;

import React from "react";
import { FaBars, FaUserCircle, FaChevronDown } from "react-icons/fa";

const Header = ({ toggleSidebar }) => {
  return (
    <header
      className="d-flex justify-content-between align-items-center px-4 py-3 sticky-top shadow"
      style={{
        background: "rgb(33 37 41 / 82%)",
        // color: "#ffffff",
        height: "70px",
        // backdropFilter: "blur(6px)",
         zIndex: 1050,
      }}
    >
      {/* Left: Sidebar toggle and title */}
<div className="d-flex align-items-center gap-3">
  <button
    className="btn d-md-none"
    onClick={toggleSidebar}
    style={{
      fontSize: "1.5rem",
      border: "none",
      background: "transparent",
      color: "#ffffff",
      transition: "color 0.3s",
    }}
  >
    <FaBars />
  </button>

  <div className="d-flex align-items-center gap-2">
    <img
      src="https://cdn-icons-png.flaticon.com/128/13756/13756316.png" // Replace this with your admin image URL
      alt="Admin Avatar"
      style={{
        width: "50px",
        height: "50px",
        borderRadius: "50%",
        objectFit: "cover",
        border: "2px solid #ffffff33",
      }}
    />
    <span className="fw-semibold text-white">Admin</span>
  </div>
</div>

      {/* Right: User profile */}

    </header>
  );
};

export default Header;
