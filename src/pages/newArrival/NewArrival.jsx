import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";
import { apiendpoints } from "../../componet/constants/apiroutes";

const NewArrival = () => {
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
  const [newArrivals, setNewArrivals] = useState([]);

  const [modalShow, setModalShow] = useState({ deleteslider: false });

  // Update URL params whenever pagination changes
  useEffect(() => {
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  const handleClose = () => setModalShow({ deleteslider: false });

  const filterslider = (newArrivals || []).filter((i) =>
    `${i.productId || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  const startIndex = (currentPage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, filterslider.length);
  const currentPageData = filterslider.slice(startIndex, endIndex);

  const handlePageChange = (page) => setCurrentPage(page);
  const handleRowsPerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const columns = [
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "20%",
    },
    {
      name: "Banner",
      cell: (row) => (
        <img
          src={row.banner}
          alt="Banner"
          style={{
            maxWidth: "70px",
            maxHeight: "70px",
            objectFit: "cover",
            borderRadius: "6px",
            margin: "6px 0px",
          }}
        />
      ),
      width: "20%",
    },
    {
      name: "Stock Number",
      selector: (row) => row.stockNumber,
      minWidth: "20%",
    },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      minWidth: "20%",
    },
    {
      name: "Action",
      center: true,
      cell: (row) => (
        <div className="d-flex align-items-center">
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={() => navigate(`/admin/new-arrival-details/${row?.id}`)}
          >
            <FaEye />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={() => navigate(`/admin/new-arrival-edit/${row?.id}`)}
          >
            <FaEdit />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon border"
            onClick={() => {
              setModalShow({ ...modalShow, deleteslider: true });
              setDeleteId(row?.id);
            }}
          >
            <FaTrash />
          </button>
        </div>
      ),
      width: "20%",
    },
  ];

  const fetchNewArrival = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(
        apiendpoints.newArrival,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setNewArrivals(res.data?.data || []);
      } else {
        toast.error(res.data?.message || "Failed to fetch new arrivals");
      }
    } catch (err) {
      console.error("Fetch-NewArrival-Error", err);
      toast.error("Failed to fetch new arrivals");
      setError("Failed to fetch new arrivals");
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
        apiendpoints.deleteNewArrival.replace(":id", deleteId),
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
      console.error("Delete-NewArrival-Error", err);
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
                  <h3 className="mb-0 page-title">New Arrivals</h3>
                  <button
                    className="add-btn boreder-0"
                    type="button"
                    onClick={() => navigate("/admin/add-new-arrival")}
                  >
                    + Add New Arrivals
                  </button>
                </div>
              </div>

              <div className="card-body table-responsive">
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
      </section>

      <Delete
        show={modalShow.deleteslider}
        handleClose={handleClose}
        isDeleteLoading={isDeleteLoading}
        handleDelete={handleDelete}
        role={"NewArrival"}
      />
    </>
  );
};

export default NewArrival;
