import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Header from "../header/Header";
import Sidebar from "../sidebar/Sidebar";
import Logout from "./../modal/logout/Logout";

const DefaultLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("admin-G9-token");
  const subtoken = localStorage.getItem("Subadmin-G9-token");

  const [mobileToggle, setMobileToggle] = useState(false);

  // Logout-Modal
  const [logoutModalShow, setLogoutModalShow] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);

  const handleLogout = () => {
    setLogoutModalShow(true);
  };

  const handleClose = () => {
    setLogoutModalShow(false);
  };

  const confirmLogout = async () => {
    setIsLogoutLoading(true);

    setTimeout(() => {
      if (token) {
        localStorage.removeItem("admin-G9-token");
        navigate("/");
      } else if (subtoken) {
        localStorage.removeItem("Subadmin-G9-token");
        localStorage.removeItem("Subadmin-access");
        navigate("/subadmin/sign-in");
      }
      setIsLogoutLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (!token && !subtoken) {
      navigate("/");
    }
  }, []);
  return (
    <>
      <div className="layout main-section has-sidebar fixed-sidebar fixed-header">
        {/* Sidebar */}
        <Sidebar
          mobileToggle={mobileToggle}
          setMobileToggle={setMobileToggle}
          handleLogout={handleLogout}
        />

        {/* Right side */}
        <main className="layout">
          <div className="content">
            <Header
              mobileToggle={mobileToggle}
              setMobileToggle={setMobileToggle}
              handleLogout={handleLogout}
            />

            <Outlet />
          </div>
        </main>
      </div>

      {/* Logout Modal */}
      <Logout
        show={logoutModalShow}
        handleClose={handleClose}
        isLogoutLoading={isLogoutLoading}
        handleLogout={confirmLogout}
      />
    </>
  );
};

export default DefaultLayout;
