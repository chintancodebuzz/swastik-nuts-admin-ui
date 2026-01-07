import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";

const G9Reels = () => {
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

  const [reels, setReels] = useState([]);
  const [modalShow, setModalShow] = useState({ deleteslider: false });

  // Update URL params whenever pagination changes
  useEffect(() => {
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  const handleClose = () => setModalShow({ deleteslider: false });

  const filterslider = (reels || []).filter((i) =>
    `${i.title || ""}`.toLowerCase().includes(search.toLowerCase())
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
      name: "Reel",
      cell: (row) => (
        <video
          src={row?.video}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          style={{
            width: "60px",
            height: "60px",
            objectFit: "cover",
            borderRadius: "8px",
            cursor: "pointer",
            backgroundColor: "#000",
            margin: "10px 0px",
          }}
          onMouseEnter={(e) => e.target.play()}
          onMouseLeave={(e) => {
            e.target.pause();
            e.target.currentTime = 0;
          }}
        />
      ),
      width: "20%",
    },
    {
      name: "Instagram Redirect URL",
      cell: (row) => (row.redirectUrl) || "-",
      width: "20%",
    },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      width: "20%",
    },
    {
      name: "Action",
      center: true,
      cell: (row) => (
        <div className="d-flex align-items-center">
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

  const fetchReels = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(apiendpoints.reels, authorizationHeaders());
      if (res.data?.status) {
        setReels(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to fetch reels"
      );
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const res = await Axios.delete(
        apiendpoints.deleteReels.replace(":id", deleteId),
        authorizationHeaders()
      );
      if (res.data?.status) {
        toast.success(res.data?.message);
        handleClose();
        fetchReels();
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Delete-G9Reels-Error", err);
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
                  <h3 className="mb-0 page-title">Reels</h3>
                  <button
                    className="add-btn boreder-0"
                    type="button"
                    onClick={() => navigate("/admin/add-g9-reels")}
                  >
                    + Add Reel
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
        role={"G9Reels"}
      />
    </>
  );
};

export default G9Reels;
