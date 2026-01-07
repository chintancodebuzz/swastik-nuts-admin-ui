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
};

const NewArrivalEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [products, setProducts] = useState([]);
  const [loader, setLoader] = useState(false);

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
        authorizationHeaders()
      );

      if (res.data?.status) {
        setFormData({
          newArrival: res.data.data.banner,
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
        // apiendpoints.editNewArrival,
        apiendpoints.editNewArrival.replace(":id", id),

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
        setProducts(res.data?.data || []);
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
            <h2>Edit New Arrival</h2>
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

              <div className="col-md-6 mb-2">
                <label className="form-label">Stock Number :</label>
                <select
                  name="stockNumber"
                  className="form-select"
                  value={formData.stockNumber}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Stock Number --</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.stockNumber}>
                      {product.stockNumber} - {product.title} (
                      {product.categoryName})
                    </option>
                  ))}
                </select>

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

                {/* Selected product info */}
                {selectedProduct && (
                  <div className="card mt-2">
                    <div className="card-body p-2">
                      <h6 className="card-title mb-2">
                        Selected Product Details
                      </h6>
                      <div className="row">
                        <div className="col-6">
                          <p className="card-text mb-1 small">
                            <strong>Title:</strong> {selectedProduct.title}
                          </p>
                          <p className="card-text mb-1 small">
                            <strong>Stock No:</strong>{" "}
                            {selectedProduct.stockNumber}
                          </p>
                        </div>
                        <div className="col-6">
                          <p className="card-text mb-1 small">
                            <strong>Category:</strong>{" "}
                            {selectedProduct.categoryName}
                          </p>
                          <p className="card-text mb-0 small">
                            <strong>Subcategory:</strong>{" "}
                            {selectedProduct.subCategoryName}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* <div className="col-12 text-end">
                <button
                  className={`btn btn-primary ${loading ? "disabled" : ""}`}
                  disabled={loading}
                  type="submit"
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
              </div> */}

              <div className="text-end">
                <button
                  type="submit"
                  className={`submit-btn ${loading ? "btn-loading" : ""}`}
                  disabled={loading}
                >
                  {loading && loader.small}
                  {loading ? "Submitting..." : "Update"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default NewArrivalEdit;
