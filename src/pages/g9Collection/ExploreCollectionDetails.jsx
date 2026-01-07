import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Modal } from "react-bootstrap";
import { Axios, authorizationHeaders } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import left from "../../assets/Images/lefticon.png";
import { toast } from "react-toastify";

const ExploreCollectionDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    image: "",
    categoryId: "",
    subcategoryId: "",
    categoryName: "",
    subcategoryName: "",
    createdAt: "",
  });
  const [loading, setLoading] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailNewExploreCollection.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        const data = res.data.data;
        const formDataObj = {
          image: data.image,
          categoryId: data.categoryId,
          subcategoryId: data.subcategoryId,
          categoryName: "",
          subcategoryName: "",
          createdAt: data.createdAt
            ? new Date(data.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "N/A",
        };

        // Find category name
        if (data.categoryId && categories.length > 0) {
          const category = categories.find(
            (cat) =>
              cat.id === parseInt(data.categoryId) || cat.id === data.categoryId
          );
          if (category) {
            formDataObj.categoryName = category.name;
          }
        }

        // Find subcategory name
        if (data.subcategoryId && subcategories.length > 0) {
          const subcategory = subcategories.find(
            (sub) =>
              sub.id === parseInt(data.subcategoryId) ||
              sub.id === data.subcategoryId
          );
          if (subcategory) {
            formDataObj.subcategoryName = subcategory.name;
          }
        }

        setFormData(formDataObj);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Fetch detail error:", err);
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setCategoriesLoading(true);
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
      console.error("Fetch categories error:", err);
      toast.error("Failed to fetch categories");
    } finally {
      setCategoriesLoading(false);
    }
  };

  const fetchSubcategories = async () => {
    try {
      const res = await Axios.get(
        `${apiendpoints.subCategory}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setSubcategories(res.data?.data || []);
      }
    } catch (err) {
      console.error("Fetch subcategories error:", err);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
  }, []);

  useEffect(() => {
    if (!categoriesLoading && id) {
      fetchDetail();
    }
  }, [id, categoriesLoading]);

  const handleOpenImageModal = () => setShowImageModal(true);
  const handleCloseImageModal = () => setShowImageModal(false);

  const showLoader = categoriesLoading || loading;

  return (
    <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
            <h2 className="d-flex mb-0 title">
              <div
                className="pe-4"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(-1)}
              >
                <img src={left} alt="" style={{ height: "30px" }} />
              </div>
              <div>Explore Collection Details</div>
            </h2>
          </div>

          {showLoader ? (
            <div className="d-flex justify-content-center align-items-center py-5 w-100">
              <div className="spinner-border text-black" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row g-3">
              {/* Left Column - Image */}
              <div className="col-lg-6 col-md-6 col-12 mb-4">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Image Preview</h5>

                    {formData.image ? (
                      <>
                        <div className="text-center mb-3">
                          <img
                            src={formData.image}
                            alt="Collection Image"
                            className="img-fluid rounded"
                            style={{
                              maxHeight: "300px",
                              objectFit: "contain",
                              cursor: "pointer",
                            }}
                            onClick={handleOpenImageModal}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src =
                                "https://via.placeholder.com/300x200?text=Image+Not+Available";
                            }}
                          />
                        </div>

                        <div className="d-grid">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={handleOpenImageModal}
                          >
                            <i className="bi bi-zoom-in me-2"></i>
                            View Full Image
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-5">
                        <div className="text-muted mb-2">
                          <i
                            className="bi bi-image"
                            style={{ fontSize: "3rem" }}
                          ></i>
                        </div>
                        <p className="text-muted">No image available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - Details */}
              <div className="col-lg-6 col-md-6 col-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Collection Information</h5>

                    <div className="row">
                      {/* Category ID */}
                      <div className="col-12 mb-3">
                        <label className="form-label fw-semibold">
                          Category ID:
                        </label>
                        <div className="form-control bg-light">
                          {formData.categoryId || "N/A"}
                        </div>
                      </div>

                      {/* Category Name */}
                      <div className="col-12 mb-3">
                        <label className="form-label fw-semibold">
                          Category Name:
                        </label>
                        <div className="form-control bg-light">
                          {formData.categoryName || "Not available"}
                        </div>
                      </div>

                      {/* Subcategory ID */}
                      <div className="col-12 mb-3">
                        <label className="form-label fw-semibold">
                          Subcategory ID:
                        </label>
                        <div className="form-control bg-light">
                          {formData.subcategoryId || "N/A"}
                        </div>
                      </div>

                      {/* Subcategory Name */}
                      <div className="col-12 mb-3">
                        <label className="form-label fw-semibold">
                          Subcategory Name:
                        </label>
                        <div className="form-control bg-light">
                          {formData.subcategoryName || "Not available"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Modal */}
      <Modal
        show={showImageModal}
        onHide={handleCloseImageModal}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Collection Image</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-0">
          {formData.image ? (
            <img
              src={formData.image}
              alt="Collection Image"
              className="img-fluid"
              style={{ maxHeight: "70vh", objectFit: "contain" }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://via.placeholder.com/800x600?text=Image+Not+Available";
              }}
            />
          ) : (
            <div className="py-5 text-muted">
              <i className="bi bi-image" style={{ fontSize: "4rem" }}></i>
              <p className="mt-3">No image available</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={handleCloseImageModal}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default ExploreCollectionDetails;
