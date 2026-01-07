import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaEdit, FaEye, FaTrash, FaShare, FaDownload } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";
import left from "../../assets/Images/lefticon.png";
import { apiendpoints } from "../../componet/constants/apiroutes";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";

const InvoicesItem = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const { id } = useParams();
  const [invoicesItem, setInvoicesItem] = useState([]);

  const fetchSubInvoices = async () => {
    setLoader(true);

    try {
      const res = await Axios.get(
        apiendpoints.subInvoice.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        setInvoicesItem(res.data?.data?.invoices || []);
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
    fetchSubInvoices();
  }, []);
  //   useEffect(() => {
  //     const staticData = [
  //       {
  //         id: 1,
  //         userId: "USR101",
  //         orderId: "ORD5001",
  //         invoiceId: "INV9001",
  //         items: 4,
  //         createdAt: "2024-01-15T10:15:00Z",
  //         invoice: "https://dummyurl.com/invoice1.pdf",
  //       },
  //       {
  //         id: 2,
  //         userId: "USR102",
  //         orderId: "ORD5002",
  //         invoiceId: "INV9002",
  //         items: 2,
  //         createdAt: "2024-01-18T12:40:00Z",
  //         invoice: "https://dummyurl.com/invoice2.pdf",
  //       },
  //       {
  //         id: 3,
  //         userId: "USR103",
  //         orderId: "ORD5003",
  //         invoiceId: "INV9003",
  //         items: 6,
  //         createdAt: "2024-01-20T09:10:00Z",
  //         invoice: "",
  //       },
  //     ];

  //     setInvoicesItem(staticData);
  //   }, []);

  const filterinvoices = invoicesItem.filter((i) => {
    const searchstr = `${i.orderId} ${i.userId} ${i.invoiceId}`.toLowerCase();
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
      width: "20%",
    },
    // { name: "User Id", cell: (row) => row.userId || "-", width: "15%" },
    {
      name: "Sub Invoice Id",
      cell: (row) => row.subInvoiceNo || "-",
      width: "20%",
    },
    {
      name: "Total Amount",
      cell: (row) => row.totalamount || "-",
      width: "20%",
    },
    // {
    //   name: "Invoice Id",
    //   cell: (row) => row.mainInvoiceId || "-",
    //   width: "20%",
    // },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt),
      width: "20%",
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
              if (row?.subInvoice) {
                window.open(row.subInvoice, "_blank", "noopener,noreferrer");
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
                  id: row?.id.toString(),
                };

                const res = await Axios.post(
                  apiendpoints.downloadSubInvoiceOrder,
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
                  saveAs(blob, `Invoice_${row.subInvoiceNo}`);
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
      width: "100px",
    },
  ];

  return (
    <section className="categorylist-section mt-4 mt-xl-5">
      <div className="card">
        <div className="card-header d-flex justify-content-start align-items-center">
          <div
            className="pe-4"
            style={{ cursor: "pointer" }}
            onClick={() => navigate(-1)}
          >
            <img src={left} alt="" style={{ height: "30px" }} />
          </div>
          <h3 className="mb-0 page-title">Invoice Item</h3>
        </div>

        <div className="card-body table-responsive">
          <div className="row mb-2 justify-content-end">
            <div className="col-md-auto">
              <label className="search-label me-2">Search:</label>
              <input
                type="search"
                className="form-control form-control-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <DataTableComponents
            columns={columns}
            currentPageData={currentPageData}
            loader={loader}
            filterDataLength={filterinvoices.length}
            perPage={perPage}
            handleRowsPerPageChange={handleRowsPerPageChange}
            handlePageChange={handlePageChange}
            currentPage={currentPage}
          />
        </div>
      </div>
    </section>
  );
};

export default InvoicesItem;
