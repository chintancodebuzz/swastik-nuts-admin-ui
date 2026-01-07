import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import left from "../../assets/Images/lefticon.png";
import { loaders } from "../../componet/loader/Loader";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import { accessOptions } from "../../componet/constants/Data";

// ...existing code...

const initialState = {
  email: "",
  password: "",
  rolename: "",
  access: [], // will store objects: { name, pathname }
};

const AddRole = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initialState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value.trimStart(),
    }));
  };

  // now accepts the whole option object and toggles access entries as { name, pathname }
  const handleAccessChange = (option) => {
    setFormData((prev) => {
      let updatedAccess = [...prev.access];

      // If option has multiple children → add/remove all of them
      if (option.children) {
        const allSelected = option.children.every((child) =>
          updatedAccess.some((a) => a.pathname === child.pathname)
        );

        if (allSelected) {
          // Remove all children entries
          updatedAccess = updatedAccess.filter(
            (a) =>
              !option.children.some((child) => child.pathname === a.pathname)
          );
        } else {
          // Add missing child entries
          option.children.forEach((child) => {
            if (!updatedAccess.some((a) => a.pathname === child.pathname)) {
              updatedAccess.push({
                name: child.name,
                pathname: child.pathname,
              });
            }
          });
        }
      }

      // Normal single item (has only pathname)
      else {
        const exists = updatedAccess.some(
          (a) => a.pathname === option.pathname
        );
        if (exists) {
          updatedAccess = updatedAccess.filter(
            (a) => a.pathname !== option.pathname
          );
        } else {
          updatedAccess.push({ name: option.label, pathname: option.pathname });
        }
      }

      return { ...prev, access: updatedAccess };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.email ||
      !formData.password ||
      !formData.rolename ||
      formData.access.length === 0
    ) {
      toast.error("Please fill all fields and select at least one access");
      return;
    }

    setLoading(true);

    try {
      const form = new FormData();

      form.append("email", formData.email);
      form.append("password", formData.password);
      form.append("rolename", formData.rolename);
      form.append("access", JSON.stringify(formData.access));
      // Because access is an array of objects

      const res = await Axios.post(
        apiendpoints.addRole,
        form,
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);
        setFormData(initialState);
        navigate("/admin/role");
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
        <div className="edit-user">
          <div className="row">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <h2 className="d-flex mb-0 title">
                <div
                  className="pe-4"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(-1)}
                >
                  <img src={left} alt="" style={{ height: "30px" }} />
                </div>
                <div>Add Role</div>
              </h2>
            </div>

            <form className="row g-3 gx-4" onSubmit={handleSubmit}>
              <div className="col-12 col-md-6 mb-2">
                <label htmlFor="email" className="form-label">
                  Email :
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  className="form-control"
                  placeholder="Enter Email"
                  autoComplete="off"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12 col-md-6 mb-2">
                <label htmlFor="password" className="form-label">
                  Password :
                </label>
                <input
                  type="text"
                  name="password"
                  id="password"
                  className="form-control"
                  placeholder="Enter Password"
                  autoComplete="off"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12 mb-2">
                <label htmlFor="rolename" className="form-label">
                  Role :
                </label>
                <input
                  type="text"
                  name="rolename"
                  id="rolename"
                  className="form-control"
                  placeholder="Enter Role"
                  autoComplete="off"
                  value={formData.rolename}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12 mb-3">
                <label className="form-label d-block mb-3">Access :</label>

                {/* Render as 3-column grid (responsive) */}
                <div className="row">
                  {accessOptions.map((option) => (
                    <div key={option.id} className="access-item col-lg-3">
                      <div className="form-check mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`access-${option.id}`}
                          checked={
                            option.children
                              ? option.children.every((child) =>
                                  formData.access.some(
                                    (a) => a.pathname === child.pathname
                                  )
                                )
                              : formData.access.some(
                                  (a) => a.pathname === option.pathname
                                )
                          }
                          onChange={() => handleAccessChange(option)}
                        />
                        <label
                          className="form-check-label ps-2"
                          htmlFor={`access-${option.id}`}
                        >
                          {option.label}
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-end col-12">
                <button
                  type="submit"
                  className={`submit-btn ${loading ? "btn-loading" : ""}`}
                  disabled={loading}
                >
                  {loading && loaders.small}
                  {loading ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default AddRole;
