import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";
import { apiendpoints } from "../../componet/constants/apiroutes";

const ExploreCollection = () => {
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
  const [collections, setCollections] = useState([]);
  const [modalShow, setModalShow] = useState({
    deleteCollection: false,
  });

  // Update URL params whenever pagination changes
  useEffect(() => {
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  const handleClose = () => {
    setModalShow({ deleteCollection: false });
  };

  const filterCollections = (collections || []).filter((i) =>
    `${i.categoryId || ""} ${i.subcategoryId || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const startIndex = (currentPage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, filterCollections.length);
  const currentPageData = filterCollections.slice(startIndex, endIndex);

  const handlePageChange = (page) => setCurrentPage(page);

  const handleRowsPerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setCurrentPage(1); // reset to first page when page size changes
  };

  const columns = [
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "80px",
    },
    {
      name: "Image",
      cell: (row) => (
        <img
          src={row.image}
          alt="Collection"
          style={{
            width: "50px",
            height: "50px",
            objectFit: "cover",
            borderRadius: "6px",
            margin: "6px 0px",
          }}
        />
      ),
      width: "120px",
    },
    {
      name: "Category",
      selector: (row) => row?.category?.name,
      minWidth: "100px",
    },
    {
      name: "Subcategory",
      selector: (row) => row?.subcategory?.name,
      minWidth: "100px",
    },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      minWidth: "120px",
    },
    {
      name: "Action",
      center: true,
      cell: (row) => (
        <div className="d-flex align-items-center">
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={() =>
              navigate(`/admin/explore-collection-details/${row?.id}`)
            }
          >
            <FaEye />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={() =>
              navigate(`/admin/explore-collection-edit/${row?.id}`)
            }
          >
            <FaEdit />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon border"
            onClick={() => {
              setModalShow({ ...modalShow, deleteCollection: true });
              setDeleteId(row?.id);
            }}
          >
            <FaTrash />
          </button>
        </div>
      ),
      width: "200px",
    },
  ];

  const fetchCollections = async () => {
    setLoader(true);
    try {
      const res = await Axios.get(
        `${apiendpoints.newExploreCollection}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setCollections(res.data?.data || []);
      } else {
        toast.error(res.data?.message || "Failed to fetch collections");
      }
    } catch (err) {
      console.error("Fetch-Collections-Error", err);
      toast.error("Failed to fetch collections");
      setError("Failed to fetch collections");
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const res = await Axios.delete(
        apiendpoints.deleteNewExploreCollection.replace(":id", deleteId),
        authorizationHeaders()
      );
      if (res.data?.status) {
        toast.success(res.data?.message || "Deleted successfully");
        handleClose();
        fetchCollections();
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Delete-Collection-Error", err);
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
                  <h3 className="mb-0 page-title">G9 Collections</h3>
                  <button
                    className="add-btn boreder-0"
                    type="button"
                    onClick={() => navigate("/admin/add-explore-collection")}
                  >
                    + Add New Collection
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
                    filterDataLength={filterCollections.length || 0}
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
        show={modalShow.deleteCollection}
        handleClose={handleClose}
        isDeleteLoading={isDeleteLoading}
        handleDelete={handleDelete}
        role={"Collection"}
      />
    </>
  );
};

export default ExploreCollection;
