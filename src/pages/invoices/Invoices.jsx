import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaDownload, FaEdit, FaEye, FaShare, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";

const Invoices = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [loader, setLoader] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page")) || 1
  );
  const [perPage, setPerPage] = useState(
    parseInt(searchParams.get("limit")) || 10
  );

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [invoices, setInvoices] = useState([]);

  const [modalShow, setModalShow] = useState({
    deleteinvoices: false,
  });

  const handleClose = () => {
    setModalShow({
      deleteinvoices: false,
    });
  };

  const filterinvoices = (invoices || []).filter((i) => {
    const searchstr = `${i.userId} ${i.orderId} ${i.invoiceId}`.toLowerCase();
    return searchstr.includes(search.toLowerCase());
  });

  const startIndex = (currentPage - 1) * perPage;
  const currentPageData = filterinvoices.slice(
    startIndex,
    startIndex + perPage
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleRowsPerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const columns = [
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "100px",
    },
    {
      name: "Invoice Id",
      cell: (row) => row.invoiceId || "-",

      width: "15%",
    },
    {
      name: "User Name",
      cell: (row) => row.userName || "-",

      width: "15%",
    },
    // {
    //   name: "Invoice Id",
    //   cell: (row) => row.invoiceId || "-",

    //   width: "15%",
    // },
    {
      name: "Sub Invoice",
      //   cell: (row) => row.items || "0",
      cell: (row) => (
        <div className="p-2">
          <span
            className="bg-light text-dark px-3 py-2 rounded-pill fw-semibold cursor-pointer d-inline-block"
            style={{ cursor: "pointer" }}
            onClick={() =>
              navigate(`/admin/invoice-item/${row.id}`, {
                state: { data: row },
              })
            }
          >
            {row.subInvoiceCount ?? 0}
          </span>
        </div>
      ),
      width: "10%",
    },
    {
      name: "Total Amount",
      cell: (row) => row.totalamount || "-",

      width: "16%",
    },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      minwidth: "80px",
      width: "22%",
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
              if (row?.invoice) {
                window.open(row.invoice, "_blank", "noopener,noreferrer");
              } else {
                toast.error("PDF not available");
              }
            }}
          >
            <FaEye />
          </button>

          {/* <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={async () => {
              try {
                toast.info("Sharing Invoices...");

                const payload = {
                  orderId: row?.orderId,
                };

                const res = await Axios.post(
                  `${apiendpoints.shareOrder}`,
                  payload,
                  authorizationHeaders()
                );

                if (res.data?.status) {
                  toast.success(
                    res.data?.message || "Invoices shared successfully!"
                  );
                } else {
                  toast.error(res.data?.message || "Failed to share Invoices.");
                }
              } catch (err) {
                console.error("Share API error:", err);
                toast.error(
                  err.response?.data?.message ||
                    "Something went wrong while sharing."
                );
              }
            }}
          >
            <FaShare />
          </button> */}

          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={async () => {
              try {
                toast.info("Download Invoices...");

                const payload = {
                  orderId: row?.orderId,
                };

                const res = await Axios.post(
                  apiendpoints.downloadOrder,
                  payload,
                  {
                    headers: {
                      ...authorizationHeaders().headers,
                    },
                    responseType: "blob",
                  }
                );

                if (res.status === 200) {
                  const blob = new Blob([res.data], {
                    type: "application/pdf",
                  });
                  saveAs(blob, `Invoice_${row.invoiceId}.pdf`);
                  toast.success("PDF downloaded successfully!");
                } else {
                  toast.error("Failed to download PDF.");
                }
              } catch (error) {
                console.error("Download error:", error);
                toast.error("An error occurred while downloading the PDF.");
              }
            }}
          >
            <FaDownload />
          </button>
        </div>
      ),
      width: "120px",
    },
  ];

  const fetchInvoices = async () => {
    setLoader(true);

    try {
      const res = await Axios.get(
        `${apiendpoints.invoice}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setInvoices(res.data?.data?.invoices || []);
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
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  useEffect(() => {
    fetchInvoices();
  }, []);
  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <h3 className="mb-0 page-title">Invoice</h3>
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
                    filterDataLength={filterinvoices.length || 0}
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

      {/* Delete-Company Modal */}
      {/* <Delete show={modalShow.deleteinvoices} handleClose={handleClose} isDeleteLoading={isDeleteLoading} handleDelete={handleDelete} role={"invoices"} /> */}
    </>
  );
};

export default Invoices;
