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
  newArrival: null,
  stockNumber: "",
  productId: "",
  categoryId: "",
  subcategoryId: "",
};

const AddNewArrival = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loader, setLoader] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "stockNumber") {
      // Handle stock number selection from dropdown
      const selectedProduct = products.find((p) => p.stockNumber === value);
      if (selectedProduct) {
        setFormData((prev) => ({
          ...prev,
          stockNumber: value,
          productId: selectedProduct.id,
          categoryId: selectedProduct.categoryId,
          subcategoryId: selectedProduct.subCategoryId,
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: files ? files[0] : value,
      }));
    }
  };

  const fetchDetail = async (id) => {
    setFetching(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailNewArrival.replace(":id", id),
        { headers: { Authorization: localStorage.getItem("token") } }
      );

      if (res.data?.status) {
        setFormData({
          newArrival: res.data.data.newArrival,
          stockNumber: res.data.data.stockNumber,
          productId: res.data.data.productId,
          categoryId: res.data.data.categoryId,
          subcategoryId: res.data.data.subcategoryId,
        });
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
      if (formData.newArrival) form.append("newArrival", formData.newArrival);
      form.append("stockNumber", formData.stockNumber);
      form.append("productId", formData.productId);

      const res = await Axios.post(
        apiendpoints.addNewArrival,
        form,
        authorizationHeadersImage()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);
        navigate("/admin/new-arrival");
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(
        `${apiendpoints.products}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        const productsData = res.data?.data || [];
        setProducts(productsData);
        setFilteredProducts(productsData);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      toast.error(err.message || "Failed to fetch products");
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value) {
      const filtered = products.filter(
        (product) =>
          product.stockNumber.toLowerCase().includes(value.toLowerCase()) ||
          product.title.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  };

  const getSelectedProduct = () => {
    if (formData.productId && products.length > 0) {
      return products.find((p) => p.id === formData.productId);
    }
    return null;
  };

  const selectedProduct = getSelectedProduct();

  return (
    <section className="categorylist-section mt-4">
      <div className="edit-user">
        <div className="row">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div style={{ cursor: "pointer" }} onClick={() => navigate(-1)}>
              <img src={left} alt="" style={{ height: 30 }} />
            </div>
            <h2>{id ? "Edit New Arrival" : "Add New Arrival"}</h2>
          </div>

          {fetching || loader ? (
            <div className="d-flex justify-content-center py-5 w-100">
              <div className="spinner-border text-black" role="status" />
            </div>
          ) : (
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-6 mb-2">
                <label className="form-label">Image :</label>
                <input
                  type="file"
                  name="newArrival"
                  className="form-control"
                  accept="image/*"
                  onChange={handleChange}
                />
                {formData.newArrival && (
                  <img
                    src={
                      typeof formData.newArrival === "string"
                        ? formData.newArrival
                        : URL.createObjectURL(formData.newArrival)
                    }
                    alt="Preview"
                    className="img-thumbnail mt-2"
                    style={{ maxWidth: 150, maxHeight: 150 }}
                  />
                )}
              </div>

              {/* ✅ SEARCHABLE STOCK NUMBER DROPDOWN */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Stock Number / Title / ID :
                </label>

                <div className="position-relative">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by ID, Stock Number or Title..."
                    value={searchTerm}
                    required
                    onChange={(e) => {
                      const value = e.target.value;
                      setSearchTerm(value);
                      setShowDropdown(true);

                      if (!value.trim()) {
                        setFilteredProducts(products);
                        return;
                      }

                      const filtered = products.filter(
                        (product) =>
                          product.stockNumber
                            .toLowerCase()
                            .includes(value.toLowerCase()) ||
                          product.title
                            .toLowerCase()
                            .includes(value.toLowerCase()) ||
                          product.id.toString().includes(value)
                      );

                      setFilteredProducts(filtered);
                    }}
                    onFocus={() => setShowDropdown(true)}
                  />

                  {/* ✅ DROPDOWN RESULTS */}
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
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              stockNumber: product.stockNumber,
                              productId: product.id,
                              categoryId: product.categoryId,
                              subcategoryId: product.subCategoryId,
                            }));
                            setSearchTerm(
                              `${product.stockNumber} - ${product.title}`
                            );
                            setShowDropdown(false);
                          }}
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

                {/* ✅ Hidden Fields */}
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

                {/* ✅ Selected Product Preview */}
                {selectedProduct && (
                  <div className="card mt-3">
                    <div className="card-body p-2">
                      <h6 className="card-title mb-2">Selected Product</h6>
                      <p className="mb-1">
                        <strong>ID:</strong> {selectedProduct.id}
                      </p>
                      <p className="mb-1">
                        <strong>Title:</strong> {selectedProduct.title}
                      </p>
                      <p className="mb-1">
                        <strong>Stock:</strong> {selectedProduct.stockNumber}
                      </p>
                      <p className="mb-1">
                        <strong>Category:</strong>{" "}
                        {selectedProduct.categoryName}
                      </p>
                      <p className="mb-0">
                        <strong>Subcategory:</strong>{" "}
                        {selectedProduct.subCategoryName}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="text-end">
                <button
                  type="submit"
                  className={`submit-btn ${loading ? "btn-loading" : ""}`}
                  disabled={loading}
                >
                  {loading && loader.small}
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

export default AddNewArrival;
