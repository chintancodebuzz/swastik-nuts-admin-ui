import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import left from "../../assets/Images/lefticon.png";
import { Axios, authorizationHeaders } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import { allRoutes } from "../../componet/constants/Data";

const initialState = {
  metaTitle: "",
  metaDescription: "",
  routes: "",
  seoType: "common",
  pageName: "",
  // Product details specific fields
  productId: "",
  stockNumber: "",
  categoryId: "",
  subcategoryId: "",
  searchTerm: "",
};

const AddSeo = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Fetch products for product details dropdown
  useEffect(() => {
    if (formData.seoType === "productDetails") {
      fetchProducts();
    }
  }, [formData.seoType]);

  const fetchProducts = async () => {
    try {
      const res = await Axios.get(
        apiendpoints.products, // Update with your actual endpoint
        authorizationHeaders()
      );
      if (res.data?.status) {
        setProducts(res.data.data || []);
        setFilteredProducts(res.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  // Filter routes
  const commonRoutes = allRoutes.filter(
    (route) =>
      !route.value.includes("/product") &&
      !route.value.includes("/product-details")
  );

  const productListRoutes = allRoutes.filter(
    (route) =>
      route.value.includes("/product") &&
      !route.value.includes("/product-details")
  );

  const productDetailRoutes = allRoutes.filter((route) =>
    route.value.includes("/product-details")
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "seoType") {
      // Reset form when changing type
      setFormData({
        ...initialState,
        [name]: value,
        routes:
          value === "dynamic"
            ? "/product/:categoryId?/:subCategoryId?"
            : value === "productDetails"
            ? "/product-details/:productId" // Default route template
            : "",
      });
      setSelectedProduct(null);
      setShowDropdown(false);
    } else if (name === "searchTerm") {
      setFormData((prev) => ({
        ...prev,
        searchTerm: value,
      }));

      // Filter products based on search
      if (value.trim()) {
        const filtered = products.filter(
          (product) =>
            product.stockNumber?.toLowerCase().includes(value.toLowerCase()) ||
            product.title?.toLowerCase().includes(value.toLowerCase()) ||
            product.id?.toString().includes(value)
        );
        setFilteredProducts(filtered);
        setShowDropdown(true);
      } else {
        setFilteredProducts(products);
        setShowDropdown(false);
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleProductSelect = (product) => {
    // Create dynamic route with product ID
    const dynamicRoute = `/product-details/${product.id}`;

    setFormData((prev) => ({
      ...prev,
      productId: product.id,
      stockNumber: product.stockNumber,
      categoryId: product.categoryId,
      subcategoryId: product.subCategoryId,
      searchTerm: `${product.stockNumber} - ${product.title}`,
      routes: dynamicRoute, // Set the route dynamically with product ID
    }));

    setSelectedProduct({
      id: product.id,
      title: product.title,
      stockNumber: product.stockNumber,
      categoryName: product.categoryName,
      subCategoryName: product.subCategoryName,
    });

    setShowDropdown(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!formData.routes.trim()) {
      toast.error("Please select a route");
      setLoading(false);
      return;
    }

    // Additional validation for product details
    if (formData.seoType === "productDetails" && !formData.productId) {
      toast.error("Please select a product");
      setLoading(false);
      return;
    }

    try {
      const res = await Axios.post(
        apiendpoints.addNewSeo,
        formData,
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);
        navigate("/admin/seo");
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="categorylist-section mt-4">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div style={{ cursor: "pointer" }} onClick={() => navigate(-1)}>
              <img src={left} alt="" style={{ height: 30 }} />
            </div>
            <h2>Add SEO</h2>
          </div>

          <form className="row g-3" onSubmit={handleSubmit}>
            {/* SEO Type Selection */}
            <div className="col-12 mb-4">
              <div className="form-label fw-bold">SEO Type:</div>
              <div className="d-flex gap-3">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="seoType"
                    id="commonType"
                    value="common"
                    checked={formData.seoType === "common"}
                    onChange={handleChange}
                  />
                  <label className="form-check-label m-1" htmlFor="commonType">
                    Common Page
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="seoType"
                    id="dynamicType"
                    value="dynamic"
                    checked={formData.seoType === "dynamic"}
                    onChange={handleChange}
                  />
                  <label className="form-check-label m-1" htmlFor="dynamicType">
                    Product List Page
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="seoType"
                    id="productDetailsType"
                    value="productDetails"
                    checked={formData.seoType === "productDetails"}
                    onChange={handleChange}
                  />
                  <label
                    className="form-check-label m-1"
                    htmlFor="productDetailsType"
                  >
                    Product Details Page
                  </label>
                </div>
              </div>
            </div>

            {/* Routes Selection */}
            <div className="col-md-6 mb-3">
              <label className="form-label">Routes:</label>
              {formData.seoType === "common" ? (
                <select
                  name="routes"
                  className="form-control"
                  value={formData.routes}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a route</option>
                  {commonRoutes.map((route, index) => (
                    <option key={index} value={route.value}>
                      {route.label} - {route.value}
                    </option>
                  ))}
                </select>
              ) : formData.seoType === "dynamic" ? (
                <select
                  name="routes"
                  className="form-control"
                  value={formData.routes}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select product list route</option>
                  {productListRoutes.map((route, index) => (
                    <option key={index} value={route.value}>
                      {route.label} - {route.value}
                    </option>
                  ))}
                </select>
              ) : (
                // For product details, show dynamic route or let user select base route
                <div>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.routes}
                    readOnly
                    disabled
                  />
                  <small className="text-muted">
                    Route will be set automatically when you select a product
                  </small>
                </div>
              )}
              <small className="text-muted">
                {formData.seoType === "dynamic" ||
                formData.seoType === "productDetails"
                  ? "This route is automatically set based on your selection"
                  : "Select the page route for SEO"}
              </small>
            </div>

            {/* Product Selection for Product Details */}
            {formData.seoType === "productDetails" && (
              <>
                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    Search Product (Stock Number / Title / ID):
                  </label>
                  <div className="position-relative">
                    <input
                      type="text"
                      name="searchTerm"
                      className="form-control"
                      required
                      placeholder="Search by ID, Stock Number or Title..."
                      value={formData.searchTerm}
                      onChange={handleChange}
                      onFocus={() => setShowDropdown(true)}
                    />

                    {/* Dropdown Results */}
                    {showDropdown && filteredProducts.length > 0 && (
                      <div
                        className="position-absolute w-100 bg-white border rounded shadow"
                        style={{
                          maxHeight: "260px",
                          overflowY: "auto",
                          zIndex: 999,
                        }}
                      >
                        {filteredProducts.map((product) => (
                          <div
                            key={product.id}
                            className="p-2 border-bottom dropdown-item-hover"
                            style={{ cursor: "pointer" }}
                            onClick={() => handleProductSelect(product)}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <strong>Stock:</strong> {product.stockNumber}
                                <div className="text-muted small">
                                  {product.title}
                                </div>
                                <div className="text-muted small">
                                  ID: {product.id}
                                </div>
                              </div>
                              <span className="badge bg-dark">
                                {product.categoryName}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Hidden Fields */}
                  <input
                    type="hidden"
                    name="productId"
                    value={formData.productId}
                  />
                  <input
                    type="hidden"
                    name="categoryId"
                    value={formData.categoryId}
                  />
                  <input
                    type="hidden"
                    name="subcategoryId"
                    value={formData.subcategoryId}
                  />
                  <input
                    type="hidden"
                    name="stockNumber"
                    value={formData.stockNumber}
                  />
                </div>

                {/* Selected Product Preview */}
                {selectedProduct && (
                  <div className="col-12 mb-3">
                    <div className="alert alert-info">
                      <div className="row">
                        <div className="col-md-3">
                          <p className="mb-1">
                            <strong>Product ID:</strong> {selectedProduct.id}
                          </p>
                        </div>
                        <div className="col-md-3">
                          <p className="mb-1">
                            <strong>Stock:</strong>{" "}
                            {selectedProduct.stockNumber}
                          </p>
                        </div>
                        <div className="col-md-6">
                          <p className="mb-1">
                            <strong>Title:</strong> {selectedProduct.title}
                          </p>
                        </div>
                        <div className="col-md-6">
                          <p className="mb-1">
                            <strong>Route:</strong> {formData.routes}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Rest of the form remains the same */}
            {/* Meta Title - Show for all types except product list (dynamic) */}
            {formData.seoType !== "dynamic" && (
              <div className="col-md-6 mb-3">
                <label className="form-label">Meta Title:</label>
                <input
                  type="text"
                  name="metaTitle"
                  className="form-control"
                  value={formData.metaTitle}
                  onChange={handleChange}
                  placeholder="Enter meta title"
                  required={formData.seoType !== "dynamic"}
                />
                <small className="text-muted">
                  {formData.metaTitle.length}/60 characters (Recommended: 50-60
                  characters)
                  {formData.metaTitle.length > 60 && (
                    <span className="text-danger ms-2">Too long!</span>
                  )}
                </small>
              </div>
            )}

            {/* Meta Description - Show for all types */}
            <div className="col-12 mb-3">
              <label className="form-label">Meta Description:</label>
              <textarea
                name="metaDescription"
                className="form-control"
                value={formData.metaDescription}
                onChange={handleChange}
                placeholder="Enter meta description"
                rows="4"
                required
              />
              <small className="text-muted">
                {formData.metaDescription.length}/160 characters (Recommended:
                150-160 characters)
                {formData.metaDescription.length > 160 && (
                  <span className="text-danger ms-2">Too long!</span>
                )}
              </small>
            </div>

            <div className="text-end">
              <button
                type="submit"
                className={`submit-btn ${loading ? "btn-loading" : ""}`}
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default AddSeo;
