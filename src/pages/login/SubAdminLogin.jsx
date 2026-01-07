import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserCog } from "react-icons/fa";
import { IoEyeSharp } from "react-icons/io5";
import { FaEyeSlash } from "react-icons/fa";
import login_logo from "../../assets/images/login-logo.svg";
import { loaders } from "../../componet/loader/Loader";
import { apiendpoints } from "../../componet/constants/apiroutes";
import { Axios } from "../../componet/helper/Axios";
import { toast } from "react-toastify";

import "./Login.css";

const initialState = {
  email: "",
  password: "",
};

function SubAdminLogin() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialState);

  const [showpassword, setshowpassword] = useState(false);

  const PasswordShowHide = () => {
    setshowpassword((prevShowPassword) => !prevShowPassword);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // In SubAdminLogin.jsx - Update ONLY the handleSubmit function
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await Axios.post(apiendpoints.roleLogin, formData);

      if (res.data.status) {
        toast.success(res.data.message);

        // Store token + access
        localStorage.setItem("Subadmin-G9-token", res?.data?.data?.token);
        localStorage.setItem(
          "Subadmin-access",
          JSON.stringify(res?.data?.data?.access)
        );

        // Redirect to first allowed route
        const firstPath =
          res.data.data.access?.[0]?.pathname || "/subadmin/dashboard";
        navigate(firstPath);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //     if (token) {
  //         navigate("/admin/dashboard");
  //     }
  // }, [token, navigate]);

  useEffect(() => {
    const subadminToken = localStorage.getItem("Subadmin-G9-token");
    if (subadminToken) {
      const access = JSON.parse(
        localStorage.getItem("Subadmin-access") || "[]"
      );
      if (Array.isArray(access) && access.length > 0) {
        navigate(access[0].pathname);
      }
    }
  }, [navigate]);

  return (
    <>
      <section className="login-section">
        <div className="container d-flex align-items-center justify-content-center min-vh-100">
          <div className="row bg-white login-box w-100">
            <div className="col-lg-6 left-box">
              <div className="row align-items-center">
                <div className="header-text my-4">
                  <h4 className="mb-2">
                    SubAdmin Sign In!
                    <span>
                      <FaUserCog
                        style={{ marginLeft: "13px", marginBottom: "2px" }}
                      />
                    </span>
                  </h4>
                  <p>Hello there, sign in to continue!</p>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="">
                    <label htmlFor="email" className="form-label">
                      Email :
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="form-control"
                      placeholder="Enter Your Email Address"
                      autoComplete="off"
                      value={formData?.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="">
                    {/* <label htmlFor="password" className="form-label">Password:</label>
                                             <input
                                                 type="password"
                                                 id="password"
                                                 name="password"
                                                 className="form-control"
                                                 placeholder="Enter Your Password"
                                                 autoComplete='off'
                                                 value={formData?.password}
                                                 onChange={handleChange}
                                                 required
                                             /> */}

                    <label htmlFor="password" className="form-label">
                      Password :
                    </label>
                    <div className="input-group">
                      <input
                        style={{ borderRadius: "10px" }}
                        type={showpassword ? "text" : "password"}
                        name="password"
                        id="password"
                        className="form-control"
                        placeholder="Enter Your Password"
                        autoComplete="off"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <span
                        onClick={PasswordShowHide}
                        style={{
                          position: "absolute",
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          border: "0",
                          color: "#000",
                          backgroundColor: "transparent",
                          cursor: "pointer",
                          zIndex: "999",
                        }}
                      >
                        {showpassword ? (
                          <IoEyeSharp size={24} />
                        ) : (
                          <FaEyeSlash size={24} />
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="">
                    {/* <button
                                                 className={`login-btn ${loading ? 'btn-loading' : ''}`}
                                                 disabled={loading}
                                             >
                                                 {loading && loaders.small}
                                                 {loading ? 'Signing In...' : 'Sign In'}
                                             </button> */}
                    <button
                      className={`login-btn ${loading ? "btn-loading" : ""}`}
                      disabled={loading}
                    >
                      {loading && loaders.small}
                      {loading ? "Signing In..." : "Sign In"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            <div className="col-lg-6 right-box">
              <div className="glass-effect d-flex justify-content-center align-items-center">
                <img
                  src={login_logo}
                  className="login-logo"
                  draggable="false"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default SubAdminLogin;
