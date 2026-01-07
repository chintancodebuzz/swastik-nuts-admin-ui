import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaDownload, FaEdit, FaEye, FaShare, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import Delete from "../../componet/modal/delete/Delete";
import { CreatedDate } from "../../componet/helper/DateTimeUtils";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import CustomDateFilterModal from "../../componet/modal/CustomDateFilter/CustomDateFilterModal";
import { IoChevronDownSharp } from "react-icons/io5";
import { useDebounce } from "../../componet/hooks/useDebounce";

const Order = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 1000);
  const [error, setError] = useState(null);
  const [loader, setLoader] = useState(false);

  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [customStartDate, setCustomStartDate] = useState(null);
  const [customEndDate, setCustomEndDate] = useState(null);
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [selectedStart, setSelectedStart] = useState(null);
  const [selectedEnd, setSelectedEnd] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page")) || 1
  );
  const [perPage, setPerPage] = useState(
    parseInt(searchParams.get("limit")) || 10
  );

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [order, setOrder] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [cachedInvoice, setCachedInvoice] = useState({});

  const [modalShow, setModalShow] = useState({
    deleteorder: false,
  });

  const handleClose = () => {
    setModalShow({
      deleteorder: false,
    });
  };

  const fetchOrder = async () => {
    setLoader(true);

    try {
      const res = await Axios.get(
        `${apiendpoints.order}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        setOrder(res.data?.data?.orders || []);
        setTotalAmount(res.data?.data?.totalReceivedPayment || 0);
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

  // New: Fetch orders with search query
  const fetchOrdersWithSearch = async (searchQuery) => {
    setLoader(true);

    try {
      const params = new URLSearchParams();
      if (searchQuery) {
        params.append("search", searchQuery);
      }

      const url = `${apiendpoints.order}${
        params.toString() ? "?" + params.toString() : ""
      }`;
      const res = await Axios.get(url, authorizationHeaders());

      if (res.data?.status) {
        setOrder(res.data?.data?.orders || []);
        setTotalAmount(res.data?.data?.totalReceivedPayment || 0);
        setCurrentPage(1); // Reset to first page on search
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

  // Initial load
  useEffect(() => {
    fetchOrder();
  }, []);
  useEffect(() => {
    setSearchParams({ page: currentPage, limit: perPage });
  }, [currentPage, perPage, setSearchParams]);

  // Debounced search effect
  useEffect(() => {
    if (debouncedSearch) {
      fetchOrdersWithSearch(debouncedSearch);
    } else {
      fetchOrder();
    }
  }, [debouncedSearch]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleRowsPerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const handleDownload = async (row) => {
    try {
      const payload = {
        orderId: row?.id,
      };

      const res = await Axios.post(`${apiendpoints.downloadOrder}`, payload, {
        ...authorizationHeaders(),
        responseType: "blob",
      });

      if (res.status === 200) {
        const fileName = `Order_${row?.orderId}.pdf`; // Set the desired file name
        const blob = new Blob([res.data], { type: "application/pdf" }); // Create a blob from the response data
        saveAs(blob, fileName); // Use file-saver to save the file
        toast.success("PDF downloaded successfully!");
      } else {
        toast.error("Failed to download PDF.");
      }
    } catch (error) {
      console.error("Download error:", error);
      toast.error("An error occurred while downloading the PDF.");
    }
  };
  const getItemStatusDisplay = (status) => {
    switch (status) {
      case "Delivered":
        return "Completed";
      case "Ready to Ship":
        return "Ready to Ship";
      case "Queued":
        return "Queued";
      case "Pending":
        return "Pending";
      case "Accepted":
        return "Accepted";
      default:
        return status;
    }
  };
  const columns = [
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "60px",
      style: {
        margin: "10px 0",
      },
    },
    {
      name: "Payment Id",
      cell: (row) => row.paymentId || "-",
      width: "15%",
    },
    {
      name: "Invoice Id",
      cell: (row) => row.orderId || "-",
      width: "10%",
    },
    {
      name: "Name",
      cell: (row) => row.name || "-",
      width: "10%",
    },
    {
      name: "Email",
      cell: (row) => row.email || "-",
      width: "12%",
    },
    {
      name: "Amount",
      cell: (row) => {
        const total = Number(row.paymentDetails?.total);
        return total || total === 0 ? total.toFixed(2) : "-";
      },
      width: "7%",
    },
    {
      name: "Status",
      cell: (row) => getItemStatusDisplay(row.status) || "-",
      width: "7%",
    },
    {
      name: "Total Items",
      cell: (row) =>
        row.totalItems ? (
          <span
            onClick={() =>
              navigate(`/admin/totalitem/${row.id}`, {
                state: { items: row.items },
              })
            }
            style={{
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            {row.totalItems}
          </span>
        ) : (
          "-"
        ),
      width: "8%",
    },

    // {
    //     name: 'Description',
    //     cell: (row) => (
    //         row.description
    //             ? <div dangerouslySetInnerHTML={{ __html: row.description }} />
    //             : "-"
    //     ),
    //     width: "15%",
    // },
    {
      name: "Created Date",
      cell: (row) => CreatedDate(row.createdAt) || "-",
      minwidth: "80px",
      width: "14%",
    },
    {
      name: "Action",
      center: "true",
      cell: (row) => (
        <div className="d-flex align-items-center">
          {/* <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={() => {
              navigate(`/admin/order-details/${row?.id}`);
            }}
          >
            <FaEye />
          </button> */}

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
                                toast.info("Sharing Invoice...");

                                const payload = {
                                    orderId: row?.id,
                                };

                                const res = await Axios.post(
                                    `${apiendpoints.shareOrder}`,
                                    payload,
                                    authorizationHeaders()
                                );

                                if (res.data?.status) {
                                    toast.success(res.data?.message || "Invoice shared successfully!");
                                } else {
                                    toast.error(res.data?.message || "Failed to Invoice order.");
                                }
                            } catch (err) {
                                console.error("Share API error:", err);
                                toast.error(
                                    err.response?.data?.message || "Something went wrong while sharing."
                                );
                            }
                        }}
                    >
                        <FaShare />
                    </button> */}
          {/* <button
                        type="button"
                        className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
                        onClick={() => handleDownload(row)}
                    >
                        <FaDownload />
                    </button> */}
          <button
            type="button"
            className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
            onClick={async () => {
              try {
                toast.info("Download Invoice...");

                const payload = {
                  orderId: row?.id,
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
                  saveAs(blob, `Invoice_${row.orderId}.pdf`);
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

  const handleExportCSV = async () => {
    try {
      let url = "";

      if (selectedStart && selectedEnd) {
        // 🔹 Filtered data export
        url = `${apiendpoints.order}?startDate=${encodeURIComponent(
          selectedStart
        )}&endDate=${encodeURIComponent(selectedEnd)}`;
      } else {
        // 🔹 All data export
        url = `${apiendpoints.order}`;
      }

      const res = await Axios.get(url, authorizationHeaders());

      if (res.data?.status) {
        const orders = res.data?.data?.orders || [];

        if (!orders.length) {
          toast.error(
            selectedStart && selectedEnd
              ? "No orders found for selected filter!"
              : "No orders available to export!"
          );
          return;
        }

        const csvData = [];

        let totalSubtotal = 0;
        let totalAmount = 0;

        orders.forEach((order, orderIndex) => {
          const orderItems = order.items?.length ? order.items : [null];

          // accumulate totals
          totalSubtotal += Number(order.paymentDetails?.subtotal) || 0;
          totalAmount += Number(order.paymentDetails?.total) || 0;

          orderItems.forEach((item, itemIndex) => {
            csvData.push({
              "S.No.": `${orderIndex + 1}.${itemIndex + 1}`,
              "Payment ID": order.paymentId || "-",
              "Order ID": order.orderId || "-",
              "Customer Name": order.name || "-",
              Email: order.email || "-",
              "Order Total": order.paymentDetails?.total || "-",
              "Order Status": order.status || "-",
              "Total Items": order.totalItems || "-",
              "Created Date": order.createdAt
                ? new Date(order.createdAt).toLocaleString()
                : "-",
              // "Product ID": item?.productId || "-",
              // "Product Title": item?.title || "-",
              // "Purity": item?.purity?.name || "-",
              // "Selling Price": item?.price || "-",
              // "Item Subtotal": item?.subtotal || "-",
              // "GST Amount": item?.gstAmount || "-",
              // "Item Status": item?.status || "-",
              // "Product Images": item?.media?.[0]?.images?.join(", ") || "-",
              // "Order GST": order.paymentDetails?.gst || "-",
              // "Delivery Charge": order.paymentDetails?.deliveryCharge || "-",
              // "Insurance Charge": order.paymentDetails?.insuranceCharge || "-",
            });
          });
        });

        // 🔹 Add blank row then total summary row at end
        csvData.push({});
        csvData.push({
          "S.No.": "",
          "Payment ID": "",
          "Order ID": "TOTALS",
          "Customer Name": "",
          Email: "",
          "Order Total": totalAmount.toFixed(2),
          "Total Items": "",
          "Order Status": "",
          "Created Date": "",
          // "Product ID": "",
          // "Product Title": "",
          // "Purity": "",
          // "Selling Price": "",
          // "Item Subtotal": "",
          // "GST Amount": "",
          // "Item Status": "",
          // "Product Images": "",
          // "Order GST": "",
          // "Delivery Charge": "",
          // "Insurance Charge": "",
        });

        const csv = Papa.unparse(csvData);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(
          blob,
          selectedStart && selectedEnd ? "filtered-orders.csv" : "orders.csv"
        );

        toast.success(
          selectedStart && selectedEnd
            ? "Filtered orders exported successfully!"
            : "All orders exported successfully!"
        );
      } else {
        toast.error(res.data?.message || "Failed to fetch export data");
      }
    } catch (err) {
      console.error("Export Error:", err);
      toast.error("Failed to export data");
    }
  };

  const handleFilter = (type) => {
    let startDate = "";
    let endDate = "";
    const today = new Date();

    const formatDate = (date) => {
      const d = new Date(date);
      const month = `${d.getMonth() + 1}`.padStart(2, "0");
      const day = `${d.getDate()}`.padStart(2, "0");
      const year = d.getFullYear();
      return `${year}/${month}/${day}`;
    };

    if (type === "today") {
      // ✅ Today: both start and end are same
      startDate = formatDate(today);
      endDate = formatDate(today);
    } else if (type === "thisWeek") {
      const day = today.getDay();
      const sunday = new Date(today);
      sunday.setDate(today.getDate() - day);
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);

      startDate = formatDate(sunday);
      endDate = formatDate(saturday);
    } else if (type === "lastWeek") {
      const day = today.getDay();
      const lastSunday = new Date(today);
      lastSunday.setDate(today.getDate() - day - 7);
      const lastSaturday = new Date(lastSunday);
      lastSaturday.setDate(lastSunday.getDate() + 6);

      startDate = formatDate(lastSunday);
      endDate = formatDate(lastSaturday);
    } else if (type === "thisMonth") {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      startDate = formatDate(firstDay);
      endDate = formatDate(lastDay);
    } else if (type === "lastMonth") {
      const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastDay = new Date(today.getFullYear(), today.getMonth(), 0);

      startDate = formatDate(firstDay);
      endDate = formatDate(lastDay);
    }

    // ✅ Save filter range for export and API calls
    setSelectedStart(startDate);
    setSelectedEnd(endDate);

    // Call API with filtered dates
    fetchFilteredData(startDate, endDate);
  };

  const fetchFilteredData = async (startDate, endDate) => {
    try {
      // Build URL with query parameters in correct order
      let url = `${apiendpoints.order}?startDate=${encodeURIComponent(
        startDate
      )}&endDate=${encodeURIComponent(endDate)}`;

      const res = await Axios.get(url, authorizationHeaders());

      if (res.data?.status) {
        setOrder(res.data?.data?.orders || []);
        setTotalAmount(res.data?.data?.totalReceivedPayment || 0);
      } else {
        toast.error(res.data?.message || "Failed to fetch data");
      }
    } catch (err) {
      toast.error("Failed to fetch data");
    }
  };

  // Calculate current page data
  const filterorder = (order || []).filter((o) => {
    const searchTerm = search.toLowerCase();
    return (
      (o.name || "").toLowerCase().includes(searchTerm) ||
      (o.orderId || "").toString().toLowerCase().includes(searchTerm) ||
      (o.email || "").toString().toLowerCase().includes(searchTerm) ||
      (o.paymentId || "").toString().toLowerCase().includes(searchTerm)
    );
  });

  const startIndex = (currentPage - 1) * perPage;
  const endIndex = startIndex + perPage;
  const currentPageData = filterorder.slice(startIndex, endIndex);

  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <h3 className="mb-0 page-title">Orders</h3>
                  <div className="d-flex gap-3 flex-column align-items-center">
                    <div className="d-flex gap-2">
                      <div className="dropdown">
                        <button
                          className="add-btn d-flex align-items-center gap-2"
                          onClick={() => {
                            setShowFilterDropdown(!showFilterDropdown);
                            setShowCustomDatePicker(false);
                            setCustomStartDate(null);
                            setCustomEndDate(null);
                          }}
                        >
                          Filter
                          <IoChevronDownSharp />
                        </button>

                        {showFilterDropdown && (
                          <div className="dropdown-menu show p-2">
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                handleFilter("");
                                setShowFilterDropdown(false);
                              }}
                            >
                              All
                            </button>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                handleFilter("today");
                                setShowFilterDropdown(false);
                              }}
                            >
                              ToDay
                            </button>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                handleFilter("thisWeek");
                                setShowFilterDropdown(false);
                              }}
                            >
                              This Week
                            </button>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                handleFilter("lastWeek");
                                setShowFilterDropdown(false);
                              }}
                            >
                              Last Week
                            </button>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                handleFilter("thisMonth");
                                setShowFilterDropdown(false);
                              }}
                            >
                              This Month
                            </button>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                handleFilter("lastMonth");
                                setShowFilterDropdown(false);
                              }}
                            >
                              Last Month
                            </button>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                setShowCustomDatePicker(true);
                                setShowFilterDropdown(false);
                                setCustomStartDate(null);
                                setCustomEndDate(null);
                              }}
                            >
                              Select Date
                            </button>
                          </div>
                        )}
                      </div>

                      {/* ✅ Export Button */}
                      <button
                        className="add-btn"
                        type="button"
                        onClick={handleExportCSV}
                      >
                        Export CSV
                      </button>
                    </div>
                  </div>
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
                  <div>
                    <h5 className="fw-semibold mb-0">
                      Total Payment :{" "}
                      <span className="text-success">
                        {" "}
                        ₹{Number(totalAmount).toFixed(2)}
                      </span>
                    </h5>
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
                    filterDataLength={filterorder.length || 0}
                    perPage={perPage}
                    handleRowsPerPageChange={handleRowsPerPageChange}
                    currentPage={currentPage}
                    handlePageChange={handlePageChange}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Date Filter Modal */}
      <CustomDateFilterModal
        show={showCustomDatePicker}
        handleClose={() => setShowCustomDatePicker(false)}
        customStartDate={customStartDate}
        setCustomStartDate={setCustomStartDate}
        customEndDate={customEndDate}
        setCustomEndDate={setCustomEndDate}
        toast={toast}
        onApply={(start, end) => {
          setSelectedStart(start);
          setSelectedEnd(end);

          fetchFilteredData(start, end);
        }}
      />

      {/* Delete-Company Modal */}
      {/* <Delete show={modalShow.deleteorder} handleClose={handleClose} isDeleteLoading={isDeleteLoading} handleDelete={handleDelete} role={"order"} /> */}
    </>
  );
};

export default Order;
