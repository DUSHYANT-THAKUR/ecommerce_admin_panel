import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import loginImg from "../../assets/img/image10.webp";
import '../../css/Login.css'
import fireImg from "../../assets/img/av2nro2dt-removebg-preview.png";
import baseUrl from "../../BaseUrl/baseUrl"
import { ROUTES } from "../../App";

const Login = ({ setIsLoggedIn }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${baseUrl}/adminLogin`, { email, password });

      if (res.status === 200) {
        const { result: userData, token } = res.data;

        // sessionStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.setItem("token", token);
        setIsLoggedIn(true);

        toast.success("Login successful!", {
          position: "bottom-right",
          autoClose: 2000,
          hideProgressBar: true,
        });

        setTimeout(() => {
          navigate(`${ROUTES.DASHBOARD}`, { replace: true }); // replace history
        }, 1000);
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.response?.data?.message || "Login failed. Please try again.", {
        position: "bottom-right",
        autoClose: 2000,
        hideProgressBar: true,
      });
    }
  };

  // Redirect if already logged in
  useEffect(() => {
    if (sessionStorage.getItem("token")) {
      navigate(`${ROUTES.LOGIN}`, { replace: true });
    }
  }, []);

  return (
    <div className="auth-page-wrapper d-flex flex-column min-vh-100">
      <div className="container-fluid flex-grow-1 d-flex align-items-center justify-content-center auth-outer">
        <div className="row w-100 align-items-center justify-content-center">
          <div className="col-lg-6 col-md-10 col-12 mb-5 mb-lg-0 d-flex justify-content-center">
            <form className="auth-form" onSubmit={handleLogin}>
              <h2 className="mb-4 text-center auth-mainheading">Login</h2>

              <div className="form-group mb-3">
                <label className="mb-1 text-info">Email</label>
                <input
                  type="email"
                  className="form-control form-input"
                  placeholder="Enter your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group mb-4">
                <label className="mb-1 text-info">Password</label>
                <input
                  type="password"
                  className="form-control form-input"
                  placeholder="Enter your Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="d-grid">
                <button type="submit" className="btn w-100 text-white p-2 btn-gaming-blue">
                  Login
                </button>
              </div>

              <p className="mt-3 text-center text-white">
                Don&apos;t have an account?{" "}
                <Link to={`${ROUTES.LOGIN}`} className="text-decoration-none text-info">
                  Sign Up
                </Link>
              </p>
            </form>
          </div>

          <div className="col-lg-6 d-none d-lg-flex justify-content-center align-items-center position-relative">
            <img src={fireImg} alt="Fire Ring" className="rotating-fire" />
            <img src={loginImg} alt="Ninja Girl" className="ninja-girl" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
