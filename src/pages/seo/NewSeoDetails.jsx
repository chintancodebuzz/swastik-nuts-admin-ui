import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Axios, authorizationHeaders } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import left from "../../assets/Images/lefticon.png";
import { toast } from "react-toastify";

const NewSeoDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    metaTitle: "",
    metaDescription: "",
    pageName: "",
    routes: "",
    seoType: "common",
    // Product details fields
    productId: "",
    stockNumber: "",
    categoryId: "",
    subcategoryId: "",
  });
  const [loading, setLoading] = useState(false);
  const [createdAt, setCreatedAt] = useState("");
  const [productDetails, setProductDetails] = useState(null);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailNewSeo.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        const data = res.data.data;

        // Determine SEO type
        let seoType = "common";
        if (data.routes?.includes("/product-details")) {
          seoType = "productDetails";
        } else if (
          data.routes?.includes("/product") &&
          !data.routes?.includes("/product-details")
        ) {
          seoType = "dynamic";
        }

        setFormData({
          metaTitle: data.metaTitle || "",
          metaDescription: data.metaDescription || "",
          pageName: data.pageName || "",
          routes: data.routes || "",
          seoType: seoType,
          productId: data.productId || "",
          stockNumber: data.stockNumber || "",
          categoryId: data.categoryId || "",
          subcategoryId: data.subcategoryId || "",
        });

        setCreatedAt(
          data.createdAt
            ? new Date(data.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "N/A"
        );

        // Fetch product details if productId exists
        if (data.productId && seoType === "productDetails") {
          try {
            const productRes = await Axios.get(
              apiendpoints.getProductById.replace(":id", data.productId),
              authorizationHeaders()
            );
            if (productRes.data?.status) {
              setProductDetails(productRes.data.data);
            }
          } catch (err) {
            console.error("Error fetching product details:", err);
          }
        }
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

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
  }, [id]);

  const handleEditClick = () => {
    navigate(`/admin/seo/edit/${id}`);
  };

  return (
    <section className="categorylist-section mt-4">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center gap-3">
              <div style={{ cursor: "pointer" }} onClick={() => navigate(-1)}>
                <img src={left} alt="" style={{ height: 30 }} />
              </div>
              <h2 className="mb-0">SEO Details</h2>
            </div>
           
          </div>

          {loading ? (
            <div className="d-flex justify-content-center align-items-center py-5 w-100">
              <div className="spinner-border text-black" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row">
              <div className="col-lg-12 col-md-10 col-12 mx-auto">
                <form className="row g-3">
                  {/* SEO Type */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">SEO Type:</label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={
                        formData.seoType === "common"
                          ? "Common Page"
                          : formData.seoType === "dynamic"
                          ? "Product List Page"
                          : "Product Details Page"
                      }
                      readOnly
                      disabled
                    />
                  </div>

                  {/* Routes */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Routes:</label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={formData.routes || "N/A"}
                      readOnly
                      disabled
                    />
                  </div>

                  {/* Product Details for Product Details Page */}
                  {formData.seoType === "productDetails" && (
                    <>
                      <div className="col-12 mb-4">
                        <h5 className="border-bottom pb-2">
                          Product Information
                        </h5>
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold">
                          Product ID:
                        </label>
                        <input
                          type="text"
                          className="form-control bg-light"
                          value={formData.productId || "N/A"}
                          readOnly
                          disabled
                        />
                      </div>

                      {/* <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold">
                          Stock Number:
                        </label>
                        <input
                          type="text"
                          className="form-control bg-light"
                          value={formData.stockNumber || "N/A"}
                          readOnly
                          disabled
                        />
                      </div> */}

                      {/* Product Details Card */}
                      {productDetails && (
                        <div className="col-6 mb-3">
                          <div className="card">
                            <div className="card-header">
                              <h6 className="mb-0">Product Details</h6>
                            </div>
                            <div className="card-body">
                              <div className="row">
                                <div className="col-md-4">
                                  <p>
                                    <strong>Title:</strong>{" "}
                                    {productDetails.title}
                                  </p>
                                </div>
                                <div className="col-md-4">
                                  <p>
                                    <strong>Category:</strong>{" "}
                                    {productDetails.categoryName}
                                  </p>
                                </div>
                                <div className="col-md-4">
                                  <p>
                                    <strong>Subcategory:</strong>{" "}
                                    {productDetails.subCategoryName}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Meta Title - Show for all except product list */}
                  {formData.seoType !== "dynamic" && (
                    <div className="col-6 mb-3">
                      <label className="form-label fw-semibold">
                        Meta Title:
                      </label>
                      <input
                        type="text"
                        className="form-control bg-light"
                        value={formData.metaTitle || "N/A"}
                        readOnly
                        disabled
                      />
                    </div>
                  )}

                  {/* Meta Description */}
                  <div className="col-12 mb-3">
                    <label className="form-label fw-semibold">
                      Meta Description:
                    </label>
                    <textarea
                      className="form-control bg-light"
                      value={formData.metaDescription || "N/A"}
                      readOnly
                      disabled
                      rows="4"
                      style={{ resize: "none" }}
                    />
                  </div>

                  {/* Character Count Display */}
                  <div className="col-12">
                    <div className="d-flex justify-content-between text-muted small">
                      {formData.seoType !== "dynamic" && (
                        <div>
                          <strong>Meta Title:</strong>{" "}
                          {formData.metaTitle?.length || 0} characters
                          {formData.metaTitle?.length > 60 && (
                            <span className="text-danger ms-2">
                              (Recommended: ≤60 characters)
                            </span>
                          )}
                        </div>
                      )}
                      <div>
                        <strong>Meta Description:</strong>{" "}
                        {formData.metaDescription?.length || 0} characters
                        {formData.metaDescription?.length > 160 && (
                          <span className="text-danger ms-2">
                            (Recommended: ≤160 characters)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Created At */}
                  <div className="col-12">
                    <div className="d-flex justify-content-end">
                      <small className="text-muted">
                        <strong>Created:</strong> {createdAt}
                      </small>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default NewSeoDetails;
