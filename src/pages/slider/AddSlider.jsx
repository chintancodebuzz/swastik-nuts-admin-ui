import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import left from "../../assets/Images/lefticon.png";
import {
  Axios,
  authorizationHeaders,
  authorizationHeadersImage,
} from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import { loaders } from "../../componet/loader/Loader";

const initialState = {
  slider: null,
  categoryId: "",
  subcategoryId: "",
};

const AddSlider = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(false);

  /* -------------------- CHANGE HANDLER -------------------- */
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "slider" && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({ ...prev, slider: file }));
      setImagePreview(URL.createObjectURL(file));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "categoryId" && { subcategoryId: "" }),
    }));
  };

  /* -------------------- FETCH CATEGORY -------------------- */
  const fetchCategories = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(
        apiendpoints.category,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setCategories(res.data.data || []);
      }
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoader(false);
    }
  };

  /* -------------------- FETCH SUBCATEGORY -------------------- */
  const fetchSubcategories = async () => {
    try {
      const res = await Axios.get(
        apiendpoints.subCategory,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setSubcategories(res.data.data || []);
      }
    } catch {
      console.log("Subcategory fetch failed");
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
  }, []);

  const filteredSubcategories = subcategories.filter(
    (sub) => sub.categoryId === Number(formData.categoryId)
  );

  /* -------------------- SUBMIT -------------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const form = new FormData();
      form.append("slider", formData.slider);
      form.append("categoryId", formData.categoryId);
      form.append("subcategoryId", formData.subcategoryId);

      const res = await Axios.post(
        apiendpoints.addSlider,
        form,
        authorizationHeadersImage()
      );

      if (res.data?.status) {
        toast.success(res.data.message);
        navigate("/admin/slider");
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* ===================== UI ===================== */
  return (
    <section className="categorylist-section mt-4">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div style={{ cursor: "pointer" }} onClick={() => navigate(-1)}>
              <img src={left} alt="" style={{ height: 30 }} />
            </div>
            <h2>Add Banner</h2>
          </div>

          {loader ? (
            <div className="text-center py-5">
              <div className="spinner-border text-black" />
            </div>
          ) : (
            <form className="row g-4" onSubmit={handleSubmit}>
              {/* LEFT - IMAGE */}
              <div className="col-lg-6">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Banner Image</h5>
                    <input
                      type="file"
                      name="slider"
                      className="form-control"
                      accept="image/*"
                      onChange={handleChange}
                      required
                    />

                    {imagePreview && (
                      <img
                        src={imagePreview}
                        className="img-fluid rounded mt-3"
                        style={{ maxHeight: "250px", objectFit: "contain" }}
                        alt="Preview"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT - CATEGORY */}
              <div className="col-lg-6">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Banner Mapping</h5>

                    <div className="mb-3">
                      <label className="form-label">Category</label>
                      <select
                        name="categoryId"
                        className="form-select"
                        value={formData.categoryId}
                        onChange={handleChange}
                      >
                        <option value="">-- Select Category --</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Subcategory</label>
                      <select
                        name="subcategoryId"
                        className="form-select"
                        value={formData.subcategoryId}
                        onChange={handleChange}
                        disabled={!formData.categoryId}
                      >
                        <option value="">-- Select Subcategory --</option>
                        {filteredSubcategories.map((sub) => (
                          <option key={sub.id} value={sub.id}>
                            {sub.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* BUTTON */}
              <div className="col-12 text-end">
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
          )}
        </div>
      </div>
    </section>
  );
};

export default AddSlider;
