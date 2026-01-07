import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  // Product details fields
  productId: "",
  stockNumber: "",
  categoryId: "",
  subcategoryId: "",
  searchTerm: "",
};

const EditSeo = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Fetch products for dropdown
  useEffect(() => {
    if (formData.seoType === "productDetails") {
      fetchProducts();
    }
  }, [formData.seoType]);

  const fetchProducts = async () => {
    try {
      const res = await Axios.get(
        apiendpoints.products,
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "searchTerm") {
      setFormData((prev) => ({
        ...prev,
        searchTerm: value,
      }));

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
      routes: dynamicRoute, // Update route with new product ID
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

  const fetchDetail = async (id) => {
    setFetching(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailNewSeo.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        const data = res.data.data;

        // Determine SEO type based on route and productId
        let seoType = "common";
        if (data.routes?.includes("/product-details")) {
          seoType = "productDetails";
        } else if (
          data.routes?.includes("/product") &&
          !data.routes?.includes("/product-details")
        ) {
          seoType = "dynamic";
        }

        // Find product details if productId exists
        let productSearchTerm = "";
        let selectedProd = null;
        if (data.productId && seoType === "productDetails") {
          try {
            const productRes = await Axios.get(
              apiendpoints.getProductById.replace(":id", data.productId),
              authorizationHeaders()
            );
            if (productRes.data?.status) {
              const product = productRes.data.data;
              productSearchTerm = `${product.stockNumber} - ${product.title}`;
              selectedProd = {
                id: product.id,
                title: product.title,
                stockNumber: product.stockNumber,
                categoryName: product.categoryName,
                subCategoryName: product.subCategoryName,
              };
            }
          } catch (err) {
            console.error("Error fetching product:", err);
          }
        }

        setFormData({
          metaTitle: data.metaTitle || "",
          metaDescription: data.metaDescription || "",
          routes: data.routes || "",
          seoType: seoType,
          pageName: data.pageName || "",
          productId: data.productId || "",
          stockNumber: data.stockNumber || "",
          categoryId: data.categoryId || "",
          subcategoryId: data.subcategoryId || "",
          searchTerm: productSearchTerm,
        });

        setSelectedProduct(selectedProd);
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

    // Validation for product details
    if (formData.seoType === "productDetails" && !formData.productId) {
      toast.error("Please select a product");
      setLoading(false);
      return;
    }

    try {
      const res = await Axios.post(
        apiendpoints.editNewSeo.replace(":id", id),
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

  // Routes configuration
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

  return (
    <section className="categorylist-section mt-4">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div style={{ cursor: "pointer" }} onClick={() => navigate(-1)}>
              <img src={left} alt="" style={{ height: 30 }} />
            </div>
            <h2>Edit SEO</h2>
          </div>

          {fetching ? (
            <div className="d-flex justify-content-center py-5 w-100">
              <div className="spinner-border text-black" role="status" />
            </div>
          ) : (
            <form className="row g-3" onSubmit={handleSubmit}>
              {/* SEO Type Display */}
              <div className="col-12 mb-3">
                <label className="form-label fw-bold">SEO Type:</label>
                <div className="p-2 bg-light rounded">
                  {formData.seoType === "common"
                    ? "Common Page"
                    : formData.seoType === "dynamic"
                    ? "Product List Page"
                    : "Product Details Page"}
                </div>
                <input type="hidden" name="seoType" value={formData.seoType} />
              </div>

              {/* Routes - Dynamic display based on type */}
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
                ) : (
                  <div>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={formData.routes}
                      readOnly
                      disabled
                    />
                    <small className="text-muted">
                      {formData.seoType === "productDetails"
                        ? "Route is dynamically set based on selected product"
                        : "Route is fixed for product list pages"}
                    </small>
                  </div>
                )}
                <input type="hidden" name="routes" value={formData.routes} />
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
                        required
                        className="form-control"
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

                  {/* Show selected product info */}
                  {selectedProduct && (
                    <div className="col-12 mb-3">
                      <div className="alert alert-info">
                        <div className="row">
                          <div className="col-md-3">
                            <p className="mb-1"><strong>Product ID:</strong> {selectedProduct.id}</p>
                          </div>
                          <div className="col-md-3">
                            <p className="mb-1"><strong>Stock:</strong> {selectedProduct.stockNumber}</p>
                          </div>
                          <div className="col-md-6">
                            <p className="mb-1"><strong>Title:</strong> {selectedProduct.title}</p>
                          </div>
                          <div className="col-md-12">
                            <p className="mb-1"><strong>Current Route:</strong> {formData.routes}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Rest of the form remains the same */}
              {/* Meta Title - Show for all except product list (dynamic) */}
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
                    {formData.metaTitle.length}/60 characters
                    {formData.metaTitle.length > 60 && (
                      <span className="text-danger ms-2">Too long!</span>
                    )}
                  </small>
                </div>
              )}

              {/* Meta Description */}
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
                  {formData.metaDescription.length}/160 characters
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
                  {loading ? "Updating..." : "Update"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default EditSeo;