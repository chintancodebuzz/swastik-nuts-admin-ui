import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import left from "../../assets/Images/lefticon.png";
import {
  Axios,
  authorizationHeaders,
  authorizationHeadersImage,
} from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";

const initialState = {
  exploreImg: null,
  categoryId: "",
  subcategoryId: "",
  categoryName: "",
  subcategoryName: "",
};

const ExploreCollectionEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loader, setLoader] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "categoryId") {
      const selectedCategory = categories.find(
        (cat) => cat.id === parseInt(value)
      );
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        categoryName: selectedCategory ? selectedCategory.name : "",
        subcategoryId: "", // Reset subcategory when category changes
        subcategoryName: "",
      }));
    } else if (name === "subcategoryId") {
      const selectedSubcategory = subcategories.find(
        (sub) => sub.id === parseInt(value)
      );
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        subcategoryName: selectedSubcategory ? selectedSubcategory.name : "",
      }));
    } else if (name === "exploreImg" && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        exploreImg: file,
      }));
      setImagePreview(URL.createObjectURL(file));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const fetchDetail = async (id) => {
    setFetching(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailNewExploreCollection.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        const data = res.data.data;
        setFormData({
          exploreImg: data.image,
          categoryId: data.categoryId,
          subcategoryId: data.subcategoryId,
          categoryName: "",
          subcategoryName: "",
        });
        setImagePreview(data.image);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      toast.error("Failed to fetch details");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (id) fetchDetail(id);
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const form = new FormData();
      if (formData.exploreImg && typeof formData.exploreImg !== "string") {
        form.append("exploreImg", formData.exploreImg);
      }
      form.append("categoryId", formData.categoryId);
      form.append("subcategoryId", formData.subcategoryId);

      const res = await Axios.post(
        apiendpoints.editNewExploreCollection.replace(":id", id),
        form,
        authorizationHeadersImage()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);
        navigate("/admin/explore-collection");
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Edit error:", err);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(
        `${apiendpoints.category}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setCategories(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      toast.error(err.message || "Failed to fetch categories");
    } finally {
      setLoader(false);
    }
  };

  const fetchSubcategories = async (categoryId = null) => {
    try {
      let url = apiendpoints.subCategory;
      if (categoryId) {
        url = `${apiendpoints.subCategory}?categoryId=${categoryId}`;
      }

      const res = await Axios.get(url, authorizationHeaders());

      if (res.data?.status) {
        setSubcategories(res.data?.data || []);
      }
    } catch (err) {
      console.error("Fetch subcategories error:", err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (formData.categoryId) {
      fetchSubcategories(formData.categoryId);
    }
  }, [formData.categoryId]);

  // Get selected category and subcategory
  const selectedCategory = categories.find(
    (cat) => cat.id === parseInt(formData.categoryId)
  );
  const selectedSubcategory = subcategories.find(
    (sub) => sub.id === parseInt(formData.subcategoryId)
  );
  const filteredSubcategories = subcategories.filter(
    (itm) => itm.categoryId === Number(formData?.categoryId)
  );
  return (
    <section className="categorylist-section mt-4">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div style={{ cursor: "pointer" }} onClick={() => navigate(-1)}>
              <img src={left} alt="" style={{ height: 30 }} />
            </div>
            <h2>Edit Explore Collection</h2>
          </div>

          {fetching || loader ? (
            <div className="d-flex justify-content-center py-5 w-100">
              <div className="spinner-border text-black" role="status" />
            </div>
          ) : (
            <form className="row g-3" onSubmit={handleSubmit}>
              {/* Left Column - Image */}
              <div className="col-lg-6 col-md-6 col-12 mb-4">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Collection Image</h5>

                    <div className="mb-3">
                      <label className="form-label">Image :</label>
                      <input
                        type="file"
                        name="exploreImg"
                        className="form-control"
                        accept="image/*"
                        onChange={handleChange}
                      />
                      <div className="form-text text-muted">
                        Leave empty to keep current image
                      </div>
                    </div>

                    {/* Current Image Preview */}
                    {imagePreview && (
                      <div className="mt-3">
                        <p className="small text-muted mb-2">Current Image:</p>
                        <img
                          src={imagePreview}
                          alt="Current Preview"
                          className="img-fluid rounded"
                          style={{
                            maxWidth: "100%",
                            maxHeight: "300px",
                            objectFit: "contain",
                          }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              "https://via.placeholder.com/300x200?text=Image+Not+Available";
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - Category Selection */}
              <div className="col-lg-6 col-md-6 col-12 mb-4">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Category Information</h5>

                    {/* Category Selection */}
                    <div className="mb-3">
                      <label className="form-label">Category :</label>
                      <select
                        name="categoryId"
                        className="form-select"
                        value={formData.categoryId}
                        onChange={handleChange}
                        required
                      >
                        <option value="">-- Select Category --</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Subcategory Selection */}
                    <div className="mb-3">
                      <label className="form-label">Subcategory :</label>
                      <select
                        name="subcategoryId"
                        className="form-select"
                        value={formData.subcategoryId}
                        onChange={handleChange}
                        required
                        disabled={!formData.categoryId}
                      >
                        <option value="">-- Select Subcategory --</option>
                        {filteredSubcategories.map((subcategory) => (
                          <option key={subcategory.id} value={subcategory.id}>
                            {subcategory.name}
                          </option>
                        ))}
                      </select>
                      {!formData.categoryId && (
                        <div className="form-text text-muted small">
                          Please select a category first
                        </div>
                      )}
                    </div>

                    {/* Selected Information */}
                    {(selectedCategory || selectedSubcategory) && (
                      <div className="card mt-3">
                        <div className="card-body p-3">
                          <h6 className="card-title mb-2">Selected Details</h6>
                          {selectedCategory && (
                            <p className="card-text mb-1">
                              <strong>Category:</strong> {selectedCategory.name}
                            </p>
                          )}
                          {selectedSubcategory && (
                            <p className="card-text mb-0">
                              <strong>Subcategory:</strong>{" "}
                              {selectedSubcategory.name}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="col-12">
                <div className="d-flex justify-content-end">
                  <button
                    type="submit"
                    className={`submit-btn ${loading ? "btn-loading" : ""}`}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Updating...
                      </>
                    ) : (
                      "Update"
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ExploreCollectionEdit;
