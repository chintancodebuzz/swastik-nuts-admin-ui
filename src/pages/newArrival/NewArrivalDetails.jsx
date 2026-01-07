import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Modal } from "react-bootstrap";
import { Axios, authorizationHeaders } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import left from "../../assets/Images/lefticon.png";
import { toast } from "react-toastify";

const NewArrivalDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    banner: "",
    stockNumber: "",
    productId: "",
    productName: "",
    categoryName: "",
    subCategoryName: "",
    createdAt: "",
  });
  const [loading, setLoading] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailNewArrival.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        const data = res.data.data;
        const formDataObj = {
          banner: data.banner,
          stockNumber: data.stockNumber,
          productId: data.productId,
          createdAt: data.createdAt
            ? new Date(data.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "N/A",
          productName: "",
          categoryName: "",
          subCategoryName: "",
        };

        // Find product details if productId exists
        if (data.productId && products.length > 0) {
          const product = products.find(
            (p) => p.id === parseInt(data.productId) || p.id === data.productId
          );
          if (product) {
            formDataObj.productName = product.title;
            formDataObj.categoryName = product.categoryName;
            formDataObj.subCategoryName = product.subCategoryName;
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

  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const res = await Axios.get(
        `${apiendpoints.products}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setProducts(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Fetch products error:", err);
      toast.error("Failed to fetch products");
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!productsLoading && id) {
      fetchDetail();
    }
  }, [id, productsLoading]);

  const handleOpenImageModal = () => setShowImageModal(true);
  const handleCloseImageModal = () => setShowImageModal(false);

  // Show loader if either products are loading or data is loading
  const showLoader = productsLoading || loading;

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
              <div>New Arrival Details</div>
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

                    {formData.banner ? (
                      <>
                        <div className="text-center mb-3">
                          <img
                            src={formData.banner}
                            alt="New Arrival Banner"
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
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title">Product Information</h5>

                    <div className="row">
                      {/* Stock Number */}
                      <div className="col-12 mb-3">
                        <label className="form-label fw-semibold">
                          Stock Number:
                        </label>
                        <div className="form-control bg-light">
                          {formData.stockNumber || "N/A"}
                        </div>
                      </div>

                      {/* Product ID */}
                      <div className="col-12 mb-3">
                        <label className="form-label fw-semibold">
                          Product ID:
                        </label>
                        <div className="form-control bg-light">
                          {formData.productId || "N/A"}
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
          <Modal.Title>Image Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-0">
          {formData.banner ? (
            <img
              src={formData.banner}
              alt="New Arrival Banner"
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

export default NewArrivalDetails;
