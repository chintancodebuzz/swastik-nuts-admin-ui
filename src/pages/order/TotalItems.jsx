import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FaDownload,
  FaInfoCircle,
  FaSpinner,
  FaCheck,
  FaFileInvoice,
  FaEye,
  FaArrowRight,
} from "react-icons/fa";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import left from "../../assets/Images/lefticon.png";
import DataTableComponents from "../../componet/Data-Table/DataTableComponents";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import Modal from "react-bootstrap/Modal";
import Form from "react-bootstrap/Form";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import "bootstrap/dist/css/bootstrap.min.css";

const statusOrder = ["Pending", "Queued", "Ready to Ship", "Delivered"];

const getAllowedOptions = (currentStatus) => {
  if (currentStatus === "Delivered") {
    return [];
  }

  const currentIndex = statusOrder.indexOf(currentStatus);
  if (currentIndex === -1) return statusOrder;

  return statusOrder;
};

const createItemKey = (item) => {
  return `${item.productId}-${item.purity.value}-${item.media?.[0]?.id}`;
};

const TotalItems = () => {
  const location = useLocation();
  const [totalItems, setTotalItems] = useState([]);

  const { id } = useParams();

  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [fetching, setFetching] = useState(false);
  const [invoiceId, setInvoiceId] = useState(null);

  const fetchOrderDetails = async () => {
    if (!id) return;
    setFetching(true);
    setLoader(true);
    try {
      const endpoint = apiendpoints.detailOrder.replace(":id", id);
      const res = await Axios.get(endpoint, authorizationHeaders());

      let items = [];
      if (res?.data?.data) {
        const d = res.data.data;

        if (Array.isArray(d.items)) items = d.items;
        else if (Array.isArray(d.products)) items = d.products;
        else if (Array.isArray(d.orderProducts)) items = d.orderProducts;
        else if (Array.isArray(d.orderItems)) items = d.orderItems;
        else if (Array.isArray(d)) items = d;
      } else if (Array.isArray(res?.data)) {
        items = res.data;
      }

      if (!Array.isArray(items)) items = [];

      setTotalItems(items);

      const tryInvoiceId = res?.data?.data?.orderId || null;
      if (tryInvoiceId) setInvoiceId(tryInvoiceId);
      setError(null);
    } catch (error) {
      console.error("Error fetching order details:", error);
      setError("Failed to load order items");
    } finally {
      setFetching(false);
      setLoader(false);
    }
  };

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [processingInput, setProcessingInput] = useState("");
  const [selectedRow, setSelectedRow] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const [statusLoading, setStatusLoading] = useState({});

  const hasCheckedItems = totalItems.some((item) => item.isChecked);

  const getCheckedItems = () => {
    return totalItems.filter((item) => item.isChecked);
  };

  const isCheckboxEnabled = (row) => {
    return row.status === "Ready to Ship" && !row.isPdf;
  };

  const enabledItems = totalItems.filter((item) => isCheckboxEnabled(item));
  const masterChecked =
    enabledItems.length > 0 && enabledItems.every((item) => item.isChecked);
  const masterIndeterminate =
    enabledItems.some((item) => item.isChecked) && !masterChecked;
  const masterCheckboxRef = useRef(null);

  useEffect(() => {
    if (masterCheckboxRef.current) {
      masterCheckboxRef.current.indeterminate = !!masterIndeterminate;
    }
  }, [masterIndeterminate]);

  const shouldShowMasterCheckbox = () => {
    return totalItems.some(
      (item) => item.status === "Ready to Ship" && !item.isPdf
    );
  };

  const filtertotalItems = Array.isArray(totalItems)
    ? totalItems.filter((i) => {
        const searchstr = (i?.title || "").toLowerCase();
        return searchstr.includes(search.toLowerCase());
      })
    : [];

  const startIndex = (currentPage - 1) * perPage;
  const currentPageData = filtertotalItems.slice(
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

  const openModal = (type, row) => {
    setModalType(type);
    setSelectedRow(row);
    setRejectionReason("");
    setProcessingInput("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType("");
    setSelectedRow(null);
    setModalLoading(false);
  };

  const handleModalSubmit = async () => {
    if (!selectedRow) return;

    let payload = {
      orderId: Number(id),
      purityValue: selectedRow.purity.value.toString(),
      productId: selectedRow.productId.toString(),
      metalId: selectedRow.media?.[0]?.id.toString(),
      status: modalType,
    };

    if (rejectionReason.trim()) {
      payload.message = rejectionReason;
    } else if (processingInput.trim()) {
      payload.message = processingInput;
    }

    setModalLoading(true);

    try {
      const res = await Axios.post(
        apiendpoints.orderStatus,
        payload,
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);

        setTotalItems((prev) =>
          prev.map((item) => {
            const currentItemKey = createItemKey(item);
            const selectedItemKey = createItemKey(selectedRow);

            return currentItemKey === selectedItemKey
              ? { ...item, status: modalType }
              : item;
          })
        );

        closeModal();
      } else {
        toast.error(res.data?.message);
      }
    } catch (error) {
      toast.error("Error updating status");
      console.error(error);
    } finally {
      setModalLoading(false);
    }
  };

  const handleCheckbox = (row) => {
    if (!isCheckboxEnabled(row)) return;

    const updated = totalItems.map((item) => {
      const currentItemKey = createItemKey(item);
      const targetItemKey = createItemKey(row);

      return currentItemKey === targetItemKey
        ? { ...item, isChecked: !item.isChecked }
        : item;
    });
    setTotalItems(updated);
  };

  const handleMasterCheckbox = (e) => {
    if (!shouldShowMasterCheckbox()) return;

    const checked = e.target.checked;
    const updated = totalItems.map((item) => ({
      ...item,

      isChecked: isCheckboxEnabled(item) ? checked : item.isChecked,
    }));
    setTotalItems(updated);
  };

  const handleGenerateInvoice = async () => {
    const checkedItems = getCheckedItems();

    if (checkedItems.length === 0) {
      toast.error("No items selected");
      return;
    }

    const nonReadyItems = checkedItems.filter(
      (item) => item.status !== "Ready to Ship" || item.isPdf
    );

    if (nonReadyItems.length > 0) {
      toast.error(
        "Only 'Ready to Ship' items without existing invoices can be selected for invoice generation"
      );
      return;
    }

    const payload = checkedItems.map((item) => ({
      orderId: Number(id),
      productId: Number(item.productId),
      metalId: Number(item.media?.[0]?.id || 0),
      purityValue: Number(item.purity.value),
    }));

    setInvoiceLoading(true);

    try {
      const res = await Axios.post(apiendpoints.orderStatus, payload, {
        ...authorizationHeaders(),
        responseType: "blob",
      });

      if (res && res.data) {
        const blob = new Blob([res.data], { type: "application/pdf" });
        saveAs(blob, `Invoice_${invoiceId}.pdf`);
        toast.success("PDF downloaded successfully!");
      } else {
        toast.error("PDF not received from server");
      }

      const invoiceIdFromAPI =
        res.headers["x-invoice-id"] || res.headers["x-order-id"] || null;

      if (invoiceIdFromAPI) {
        setInvoiceId(invoiceIdFromAPI);
      }

      await fetchOrderDetails();

      if (
        res.data?.invoiceUrl ||
        res.data?.pdfUrl ||
        res.data?.data?.invoiceUrl
      ) {
        const url =
          res.data.invoiceUrl || res.data.pdfUrl || res.data.data.invoiceUrl;
        window.open(url, "_blank");
      }
    } catch (error) {
      console.error("Invoice generation error:", error);

      if (error?.response?.data) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const errJson = JSON.parse(reader.result);
            toast.error(errJson.message || "Error generating invoice");
          } catch {
            toast.error("Error generating invoice");
          }
        };
        reader.readAsText(error.response.data);
      } else {
        toast.error("Error generating invoice");
      }
    } finally {
      setInvoiceLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const handleSingleStatusUpdate = async (row, newStatus) => {
    const rowKey = createItemKey(row);

    setStatusLoading((prev) => ({ ...prev, [rowKey]: true }));

    try {
      const payload = {
        orderId: Number(id),
        purityValue: row.purity.value.toString(),
        productId: row.productId.toString(),
        metalId: row.media?.[0]?.id.toString(),
        status: newStatus,
      };

      const res = await Axios.post(
        apiendpoints.orderProductStatus,
        payload,
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success(res.data?.message || "Status updated successfully");

        await fetchOrderDetails();
        return true;
      } else {
        toast.error(res.data?.message || "Update failed");
        return false;
      }
    } catch (error) {
      toast.error("Error updating status");
      console.error(error);
      return false;
    } finally {
      setStatusLoading((prev) => ({ ...prev, [rowKey]: false }));
    }
  };

  const PdfTooltip = (props) => (
    <Tooltip id="pdf-tooltip" {...props}>
      <div className="text-center">
        <FaFileInvoice className="mb-1" />
        <div>Invoice Already Generated</div>
      </div>
    </Tooltip>
  );

  const columns = [
    {
      // name: <span>#</span>,
      cell: (row) => {
        if (row.isPdf) {
          return (
            <OverlayTrigger placement="top" overlay={PdfTooltip}>
              <div className="position-relative d-inline-block">
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{
                    width: "20px",
                    height: "20px",
                    backgroundColor: "#198754",
                    borderRadius: "3px",
                    border: "2px solid #198754",
                    cursor: "not-allowed",
                  }}
                >
                  <FaCheck className="text-white" size={10} />
                </div>
              </div>
            </OverlayTrigger>
          );
        }

        return (
          <input
            type="checkbox"
            className="checkbox"
            checked={row?.isChecked || false}
            onChange={() => handleCheckbox(row)}
            disabled={!isCheckboxEnabled(row)}
            style={{
              cursor: isCheckboxEnabled(row) ? "pointer" : "not-allowed",
              opacity: isCheckboxEnabled(row) ? 1 : 0.5,
            }}
          />
        );
      },
      width: "50px",
    },
    {
      name: "No.",
      selector: (_, index) => (currentPage - 1) * perPage + (index + 1),
      width: "6%",
    },
    {
      name: "Stock Number",
      cell: (row) => row.stockNumber || "-",
      width: "12%",
    },
    {
      name: "Color",
      cell: (row) => row.media?.[0]?.name || "-",
      width: "10%",
    },
    {
      name: "Purity",
      cell: (row) => row.purity.name || "-",
      width: "8%",
    },
    {
      name: "Quantity",
      cell: (row) => row.quantity || "-",
      width: "8%",
    },
    {
      name: "Unit Price",
      cell: (row) => row.price || "-",
      width: "10%",
    },
    {
      name: "Total Price",
      cell: (row) => row.subtotal || "-",
      width: "10%",
    },
    {
      name: "Status",
      cell: (row) => {
        const allowedOptions = getAllowedOptions(row.status);
        const rowKey = createItemKey(row);
        const isLoading = statusLoading[rowKey];

        if (row.status === "Delivered") {
          return (
            <div className="d-flex align-items-center">
              <select
                value={row.status}
                disabled
                style={{
                  padding: "4px 6px",
                  borderRadius: "4px",
                  border: "1px solid #ccc",
                  backgroundColor: "#e9ecef",
                  opacity: 0.65,
                }}
              >
                <option value={row.status}>{row.status}</option>
              </select>
              {isLoading && (
                <FaSpinner className="ms-2 text-primary spinning" />
              )}
            </div>
          );
        }

        return (
          <div className="d-flex align-items-center">
            <select
              value={row.status}
              onChange={async (e) => {
                const newStatus = e.target.value;
                const success = await handleSingleStatusUpdate(row, newStatus);
                if (!success) {
                  e.target.value = row.status;
                }
              }}
              disabled={isLoading}
              style={{
                padding: "4px 6px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              {allowedOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {isLoading && <FaSpinner className="ms-2 text-primary spinning" />}
          </div>
        );
      },
      width: "12%",
    },
    {
      name: "Sub Invoice ID",
      cell: (row) => row.subInvoiceNo || "-",
      width: "10%",
    },
    {
      name: "Action",
      center: "true",
      cell: (row) => {
        const hasInvoiceId = row?.invoiceId;

        return (
          <OverlayTrigger
            placement="top"
            overlay={
              <Tooltip id={`action-tooltip-${row?.productId}`}>
                {hasInvoiceId ? "View Invoice" : "No invoice yet"}
              </Tooltip>
            }
          >
            <div className="d-flex align-items-center">
              <button
                type="button"
                className="btn btn-sm btn-neutral text-nowrap eye-icon me-3 border"
                onClick={() => {
                  if (hasInvoiceId) {
                    navigate(`/admin/invoice-item/${row?.invoiceId}`);
                  }
                }}
                disabled={!hasInvoiceId}
                style={{
                  opacity: hasInvoiceId ? 1 : 0.5,
                  cursor: hasInvoiceId ? "pointer" : "not-allowed",
                }}
              >
                <FaArrowRight />
              </button>
            </div>
          </OverlayTrigger>
        );
      },
      width: "100px",
    },
  ];

  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <h2 className="d-flex mb-0 title">
                    <div
                      className="pe-4"
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(-1)}
                    >
                      <img src={left} alt="" style={{ height: "30px" }} />
                    </div>
                    <div>Total Items</div>
                  </h2>

                  {/* Generate Invoice Button with Info Badge */}
                  <div className="d-flex align-items-center gap-2">
                    <div className="position-relative">
                      <button
                        className="btn btn-dark"
                        onClick={handleGenerateInvoice}
                        disabled={!hasCheckedItems || invoiceLoading}
                        style={{
                          opacity: hasCheckedItems && !invoiceLoading ? 1 : 0.6,
                          cursor:
                            hasCheckedItems && !invoiceLoading
                              ? "pointer"
                              : "not-allowed",
                        }}
                      >
                        {invoiceLoading ? (
                          <>
                            <FaSpinner className="me-2 spinning" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <FaDownload className="me-2" />
                            Download Invoice
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Information Alert Section */}
              <div className="card-body border-bottom">
                <div className="alert alert-info mb-0">
                  <div className="d-flex align-items-center">
                    <FaInfoCircle className="me-2 fs-5" />
                    <div>
                      <h6 className="alert-heading mb-1">
                        Invoice Generation Instructions
                      </h6>
                      <p className="mb-0">
                        • Only items with{" "}
                        <span className="badge bg-warning">Ready to Ship</span>{" "}
                        status can be selected for invoice generation
                        <br />• Items with{" "}
                        <span className="badge bg-success">
                          <FaCheck className="me-1" />
                          Green Checkmark
                        </span>{" "}
                        already have invoices generated and cannot be selected
                        <br />
                        • Check the checkbox next to "Ready to Ship" items you
                        want to include in the invoice
                        <br />• Click "Generate Invoice" button to create
                        invoice for selected items (status will be updated by
                        the server; frontend will not change status)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-body table-responsive">
                {/* Stats Summary */}
                <div className="row mb-3">
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body py-2">
                        <small className="text-muted">Total Items</small>
                        <h6 className="mb-0">{totalItems.length}</h6>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body py-2">
                        <small className="text-muted">
                          Ready to Ship Items
                        </small>
                        <h6 className="mb-0">
                          {
                            totalItems.filter(
                              (item) => item.status === "Ready to Ship"
                            ).length
                          }
                        </h6>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body py-2">
                        <small className="text-muted">
                          Items with Invoices
                        </small>
                        <h6 className="mb-0">
                          {totalItems.filter((item) => item.isPdf).length}
                        </h6>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body py-2">
                        <small className="text-muted">Invoice ID</small>
                        <h6 className="mb-0">{invoiceId || id}</h6>
                      </div>
                    </div>
                  </div>
                </div>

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
                    filterDataLength={filtertotalItems.length || 0}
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

      {/* Modal for Additional Details */}
      <Modal
        show={showModal}
        onHide={closeModal}
        centered
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>Update Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Additional Details (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={processingInput}
              onChange={(e) => setProcessingInput(e.target.value)}
              placeholder="Enter any additional details"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="delete-btn"
            onClick={closeModal}
            disabled={modalLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleModalSubmit}
            disabled={modalLoading}
            className={`close-btn ${modalLoading ? "btn-loading" : ""}`}
          >
            {modalLoading ? (
              <>
                <FaSpinner className="me-2 spinning" />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </button>
        </Modal.Footer>
      </Modal>

      <style jsx>{`
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </>
  );
};

export default TotalItems;
