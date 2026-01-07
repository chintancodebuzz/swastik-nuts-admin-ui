import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";
import { InputSwitch } from "primereact/inputswitch";
import { useSearchParams } from "react-router-dom";

const Role = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [loader, setLoader] = useState(false);
  const [accessModalShow, setAccessModalShow] = useState(false);
  const [selectedAccess, setSelectedAccess] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page")) || 1
  );
  const [perPage, setPerPage] = useState(
    parseInt(searchParams.get("limit")) || 10
  );

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [role, setRole] = useState([]);

  const [modalShow, setModalShow] = useState({
    deleteRole: false,
  });

  const handleClose = () => {
    setModalShow({
      deleteRole: false,
    });
  };

  const filterRole = (role || []).filter((i) => {
    const searchstr = `${i.email} ${i.rolename}`.toLowerCase();
    return searchstr.includes(search.toLowerCase());
  });

  const startIndex = (currentPage - 1) * perPage;
  const currentPageData = filterRole.slice(startIndex, startIndex + perPage);

  const handlePageChange = (page) => setCurrentPage(page);
  const handleRowsPerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const columns = [
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "100px",
      style: {
        margin: "10px 0",
      },
    },

    {
      name: "Email",
      cell: (row) => row.email || "-",
      width: "20%",
    },
    {
      name: "Role",
      cell: (row) => row.rolename || "-",
      width: "15%",
    },
    {
      name: "Access",
      cell: (row) => (
        <button
          type="button"
          className="btn btn-sm btn-neutral text-nowrap eye-icon border"
          onClick={() => {
            setSelectedAccess(row?.access || []);
            setAccessModalShow(true);
          }}
        >
          <FaEye />
        </button>
      ),
      width: "13%",
    },
    {
      name: "Status",
      cell: (row) => (
        <InputSwitch
          checked={
            row.status === true || row.status === "Active" || row.status === 1
          }
          onChange={() => handleStatusToggle(row.id, row.status)}
        />
      ),
      width: "18%",
    },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      width: "15%",
    },
    {
      name: "Action",
      center: "true",
      cell: (row) => (
        <div className="d-flex align-items-center">
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={() => {
              navigate(`/admin/role-edit`, { state: { role: row } });
            }}
          >
            <FaEdit />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon border"
            onClick={() => {
              setModalShow({ ...modalShow, deleteRole: true });
              setDeleteId(row?.id);
            }}
          >
            <FaTrash />
          </button>
        </div>
      ),
      width: "130px",
    },
  ];

  const handleStatusToggle = async (id, currentStatus) => {
    const isActive =
      currentStatus === true ||
      currentStatus === "Active" ||
      currentStatus === 1;
    const newStatus = !isActive;

    try {
      const res = await Axios.post(
        apiendpoints.roleStatusUpdate,
        {
          id: id, // or send only id if API toggles internally
        },
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success("Status updated successfully");
        setRole((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: newStatus } : item
          )
        );
      } else {
        toast.error(res.data?.message || "Failed to update status");
        setRole((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: isActive } : item
          )
        );
      }
    } catch (err) {
      toast.error("Failed to update status");
      setRole((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: isActive } : item
        )
      );
    }
  };

  const fetchRole = async () => {
    setLoader(true);

    try {
      const res = await Axios.get(
        `${apiendpoints.role}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setRole(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      if (err?.message === "Network Error") {
        setError(err.message);
      }
      if (err.response?.status === 404) {
        setError(err.response.data.message);
      } else if (err.response?.status === 500) {
        setError(err.response.data.message);
      }
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchRole();
  }, []);
  useEffect(() => {
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  const handleDelete = async () => {
    setIsDeleteLoading(true);

    try {
      const res = await Axios.delete(
        apiendpoints.deleteRole.replace(":id", deleteId),
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);

        handleClose();
        fetchRole();

        setRole((prev) => prev.filter((i) => i.id !== deleteId));
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Delete-Role-Error++", err);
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
                  <h3 className="mb-0 page-title">Roles</h3>
                  <button
                    className="add-btn boreder-0"
                    type="button"
                    onClick={() => navigate("/admin/addrole")}
                  >
                    + Add Role
                  </button>
                </div>
              </div>

              <div className="card-body table-responsive">
                <div className="row mt-2 mb-2 justify-content-between">
                  <div className="col-md-auto search ms-auto">
                    <div className="dt-search d-flex align-items-center gap-1">
                      <label htmlFor="dt-search-0" className="search-label">
                        Search:
                      </label>
                      <input
                        type="search"
                        className="form-control form-control-sm search"
                        id="dt-search-0"
                        name="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {error ? (
                  <div
                    className="text-center text-dark my-5"
                    style={{ fontSize: "22px", fontWeight: "700" }}
                  >
                    Data Not Found
                  </div>
                ) : (
                  <DataTableComponents
                    columns={columns}
                    currentPageData={currentPageData}
                    loader={loader}
                    filterDataLength={filterRole.length || 0}
                    // ✅ real total from API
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

      {/* Access Modal */}
      <div
        className={`modal fade ${accessModalShow ? "show d-block" : ""}`}
        tabIndex="-1"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Role Access List</h5>
              <button
                className="btn-close"
                onClick={() => setAccessModalShow(false)}
              ></button>
            </div>

            <div className="modal-body">
              <div className="modal-body">
                {selectedAccess.length > 0 ? (
                  <ul className="list-group">
                    {[
                      ...new Set(
                        selectedAccess.map((item) => {
                          // 1) Prefer name if exists
                          if (item.name) return item.name;

                          // 2) Otherwise extract folder from pathname
                          if (item.pathname) {
                            const parts = item.pathname.split("/");
                            return parts[2] || item.pathname; // admin / materials / metal
                          }

                          return "Unknown";
                        })
                      ),
                    ].map((value, index) => (
                      <li className="list-group-item" key={index}>
                        {value.charAt(0).toUpperCase() + value.slice(1)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-center text-muted">No access found</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete-Company Modal */}
      <Delete
        show={modalShow.deleteRole}
        handleClose={handleClose}
        isDeleteLoading={isDeleteLoading}
        handleDelete={handleDelete}
        role={"Role"}
      />
    </>
  );
};

export default Role;
