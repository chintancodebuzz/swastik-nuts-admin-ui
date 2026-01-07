import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";
import { apiendpoints } from "../../componet/constants/apiroutes";

const Seo = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [loader, setLoader] = useState(false);

  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page")) || 1
  );
  const [perPage, setPerPage] = useState(
    parseInt(searchParams.get("limit")) || 10
  );

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [newSeo, setNewSeo] = useState([]);

  const [modalShow, setModalShow] = useState({ deleteslider: false });

  // Update URL params whenever pagination changes
  useEffect(() => {
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  const handleClose = () => setModalShow({ deleteslider: false });

  const filterslider = (newSeo || []).filter((i) =>
    `${i.metaTitle || ""} ${i.routes || ""} ${i.productId || ""} ${
      i.stockNumber || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const startIndex = (currentPage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, filterslider.length);
  const currentPageData = filterslider.slice(startIndex, endIndex);

  const handlePageChange = (page) => setCurrentPage(page);
  const handleRowsPerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  // Function to get SEO type label
  const getSeoTypeLabel = (seo) => {
    if (seo.routes?.includes("/product-details")) return "Product Details";
    if (
      seo.routes?.includes("/product") &&
      !seo.routes?.includes("/product-details")
    )
      return "Product List";
    return "Common Page";
  };

  const columns = [
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "5%",
    },
    {
      name: "Type",
      selector: (row) => getSeoTypeLabel(row),
      width: "10%",
    },
    {
      name: "Meta Title",
      selector: (row) => row.metaTitle || "-",
      width: "10%",
    },
    {
      name: "Meta Description",
      selector: (row) => row.metaDescription?.substring(0, 50) + "..." || "-",
      width: "20%",
    },
    {
      name: "Routes",
      selector: (row) => row.routes || "-",
      width: "20%",
    },
    // {
    //   name: "Product",
    //   selector: (row) =>
    //     row.productId
    //       ? `ID: ${row.productId} ${
    //           row.stockNumber ? `(${row.stockNumber})` : ""
    //         }`
    //       : "-",
    //   width: "8%",
    // },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      width: "15%",
    },
    {
      name: "Action",
      center: true,
      cell: (row) => (
        <div className="d-flex align-items-center">
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-2 border"
            onClick={() => navigate(`/admin/seo-details/${row?.id}`)}
          >
            <FaEye />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-2 border"
            onClick={() => navigate(`/admin/seo-edit/${row?.id}`)}
          >
            <FaEdit />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon border text-danger"
            onClick={() => {
              setModalShow({ ...modalShow, deleteslider: true });
              setDeleteId(row?.id);
            }}
          >
            <FaTrash />
          </button>
        </div>
      ),
      width: "16%",
    },
  ];

  const fetchNewArrival = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(apiendpoints.newSeo, authorizationHeaders());
      if (res.data?.status) {
        setNewSeo(res.data?.data || []);
      } else {
        toast.error(res.data?.message || "Failed to fetch SEO data");
      }
    } catch (err) {
      console.error("Fetch-Seo-Error", err);
      toast.error("Failed to fetch SEO data");
      setError("Failed to fetch SEO data");
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchNewArrival();
  }, []);

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const res = await Axios.delete(
        apiendpoints.deleteNewSeo.replace(":id", deleteId),
        authorizationHeaders()
      );
      if (res.data?.status) {
        toast.success(res.data?.message || "Deleted successfully");
        handleClose();
        fetchNewArrival();
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Delete-Seo-Error", err);
      toast.error("Failed to delete item");
    } finally {
      setIsDeleteLoading(false);
    }
  };

  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <h3 className="mb-0 page-title">SEO Management</h3>
                  <button
                    className="add-btn boreder-0"
                    type="button"
                    onClick={() => navigate("/admin/add-seo")}
                  >
                    + Add SEO
                  </button>
                </div>
              </div>

              <div className="card-body">
                {/* Search Bar */}
                <div className="row mb-3">
                  <div className="col-md-4">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search by Meta Title, Routes, Product ID..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="table-responsive">
                  {error ? (
                    <div
                      className="text-center text-dark my-5"
                      style={{ fontSize: "22px", fontWeight: "700" }}
                    >
                      {error}
                    </div>
                  ) : (
                    <DataTableComponents
                      columns={columns}
                      currentPageData={currentPageData}
                      loader={loader}
                      filterDataLength={filterslider.length || 0}
                      perPage={perPage}
                      handleRowsPerPageChange={handleRowsPerPageChange}
                      handlePageChange={handlePageChange}
                      currentPage={currentPage}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Delete
        show={modalShow.deleteslider}
        handleClose={handleClose}
        isDeleteLoading={isDeleteLoading}
        handleDelete={handleDelete}
        role={"SEO Entry"}
      />
    </>
  );
};

export default Seo;
