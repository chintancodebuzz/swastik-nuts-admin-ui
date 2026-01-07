import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import left from "../../assets/images/lefticon.png";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import { Editor } from "primereact/editor";

const ProductsDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({});
  const [show, setShow] = useState(false);
  const [loader, setLoader] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [category, setCategory] = useState([]);
  const [subcategory, setSubcategory] = useState([]);
  const [metals, setmetals] = useState([]);
  const [stoneShape, setStoneShape] = useState([]);
  const [goldPurity, setGoldPurity] = useState([]);
  const [activePurityTab, setActivePurityTab] = useState(null);
  const [activeMetalTab, setActiveMetalTab] = useState(null);
  const [diamondProfitPercentage, setDiamondProfitPercentage] = useState(0);

  const handleClose = () => setShow(false);
  const handleOpen = (img) => {
    setSelectedImage(img);
    setShow(true);
  };

  // ------------------- FETCH DIAMOND PRICE SETTINGS -------------------
  const fetchDiamondPriceSettings = async () => {
    try {
      const res = await Axios.get(
        apiendpoints.getSettings,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setDiamondProfitPercentage(
          parseFloat(res.data?.data?.diamondProfit) || 0
        );
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Failed to fetch diamond settings:", err);
    }
  };

  const getProductsDetails = async (id) => {
    setLoader(true);
    try {
      const res = await Axios.get(
        apiendpoints.detailsProducts.replace(":id", id),
        authorizationHeaders()
      );

      if (res.data?.status) {
        let data = res.data.data;

        // Parse product materials
        if (
          data.productMaterials &&
          typeof data.productMaterials === "string"
        ) {
          try {
            const parsed = JSON.parse(data.productMaterials);
            data.productMaterials = Object.entries(parsed).map(
              ([key, value]) => ({
                name: key,
                value,
              })
            );
          } catch (err) {
            data.productMaterials = [];
          }
        }

        // Parse metals from string to array
        data.metalId = data.metals ? JSON.parse(data.metals) : [];

        // Parse gold purity from purity array using value
        data.goldPurityId = data.purity ? data.purity.map((p) => p.value) : [];

        setFormData(data);
        // Set the first purity value as the default active tab
        if (data.purity && data.purity.length > 0) {
          setActivePurityTab(data.purity[0].value);
        }
        // Set the first metal as the default active tab if media exists
        if (data.media && data.media.length > 0) {
          setActiveMetalTab(data.media[0].id);
        }
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      toast.error("Failed to fetch product details");
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    getProductsDetails(id);
    fetchDiamondPriceSettings();
  }, [id]);

  const fetchCategory = async () => {
    try {
      const res = await Axios.get(
        apiendpoints.category,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setCategory(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Error fetching category:", err);
    }
  };

  const fetchSubCategory = async () => {
    try {
      const res = await Axios.get(
        `${apiendpoints.subCategory}`,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setSubcategory(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Error fetching subcategory:", err);
    }
  };

  const fetchMetals = async () => {
    try {
      const res = await Axios.get(
        `${apiendpoints.metal}`,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setmetals(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Error fetching metals:", err);
    }
  };

  const fetchStoneShape = async () => {
    try {
      const res = await Axios.get(
        `${apiendpoints.StoneShape}`,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setStoneShape(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Error fetching stone shape:", err);
    }
  };

  const fetchgoldPurity = async () => {
    try {
      const res = await Axios.get(
        `${apiendpoints.goldPurity}`,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setGoldPurity(res.data?.data || []);
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Error fetching gold purity:", err);
    }
  };

  useEffect(() => {
    fetchCategory();
    fetchSubCategory();
    fetchMetals();
    fetchStoneShape();
    fetchgoldPurity();
  }, []);

  // Check if diamond is fancy
  const isFancyDiamond = (weightRange) => {
    const fancyRanges = ["0.05 to 0.90", "1.00 to 5.00"];
    return fancyRanges.includes(weightRange);
  };

  // Remove duplicates from arrays to prevent key conflicts
  const uniqueMetalIds = [
    ...new Set((formData.metalId || []).filter((id) => id != null)),
  ];
  const uniqueGoldPurityIds = [
    ...new Set((formData.goldPurityId || []).filter((id) => id != null)),
  ];

  return (
    <>
      <section className="categorylist-section product mt-4 mt-lg-4 mt-xl-5">
        <div className="edit-user">
          <div className="row">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <h2 className="d-flex mb-0 title">
                <div
                  className="pe-4"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(-1)}
                >
                  <img src={left} alt="" style={{ height: "30px" }} />
                </div>
                <div>Product Detail</div>
              </h2>
            </div>

            {loader ? (
              <div className="d-flex justify-content-center align-items-center py-5 w-100">
                <div className="spinner-border text-black" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <form className="form row g-3 gx-4">
                <p>1. Basic Product Information</p>

                {/* Stock Number */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="stockNumber" className="form-label">
                    Stock Number :
                  </label>
                  <input
                    type="text"
                    id="stockNumber"
                    className="form-control"
                    value={formData?.stockNumber || "-"}
                    readOnly
                  />
                </div>

                {/* Title */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="title" className="form-label">
                    Name (Optional) :
                  </label>
                  <input
                    type="text"
                    name="title"
                    id="title"
                    className="form-control"
                    value={formData.title || "-"}
                    readOnly
                  />
                </div>

                {/* category Select */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="categoryId" className="form-label">
                    Select Category :
                  </label>
                  <select
                    name="categoryId"
                    id="categoryId"
                    className="form-select"
                    value={formData.categoryId || ""}
                    disabled
                  >
                    <option value="">-- Select Category --</option>
                    {category?.map((item) => (
                      <option key={`category-${item._id}`} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub-category Select */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="subCategoryId" className="form-label">
                    Select Sub Category :
                  </label>
                  <select
                    name="subCategoryId"
                    id="subCategoryId"
                    className="form-select"
                    value={formData.subCategoryId || ""}
                    disabled
                  >
                    <option value="">-- Select Sub Category --</option>
                    {subcategory?.map((item) => (
                      <option key={`subcategory-${item.id}`} value={item.id}>
                        {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-5">2. Jewellery Specifications</p>

                {/* Selected Metals */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label className="form-label">Selected Metals :</label>
                  <div className="mt-2">
                    {uniqueMetalIds.length > 0 ? (
                      uniqueMetalIds.map((id) => {
                        const metalName =
                          metals.find((m) => m.id.toString() === id.toString())
                            ?.name || id;
                        return (
                          <span
                            key={`metal-${id}`}
                            className="badge bg-primary p-2 fs-6 me-2 mb-2"
                          >
                            {metalName}
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-muted">No metals selected</span>
                    )}
                  </div>
                </div>

                {/* Selected Gold Purity */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label className="form-label">Selected Purity :</label>
                  <div className="mt-2">
                    {formData?.purity && formData.purity.length > 0 ? (
                      formData.purity.map((item, index) => (
                        <span
                          key={`purity-${item.value || index}`}
                          className="badge bg-primary p-2 fs-6 me-2 mb-2"
                        >
                          {item.name || `Purity ${item.value}`}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">No purity selected</span>
                    )}
                  </div>
                </div>

                <p className="mt-5">3. Pricing & Stock</p>
                <div className="col-12 mb-2">
                  <label htmlFor="price" className="form-label">
                    Pricing Details:
                  </label>

                  {/* Show selected goldPurity with price details */}
                  {formData.purity?.length > 0 ? (
                    <div className="mt-2">
                      <div className="d-flex flex-wrap gap-2 mb-2">
                        {formData.purity.map((item) => (
                          <span
                            key={`purity-${item.value}`}
                            className={`badge p-2 fs-6 ${
                              activePurityTab === item.value
                                ? "bg-success"
                                : "bg-primary"
                            }`}
                            style={{
                              cursor: "pointer",
                              minWidth: "50px",
                              textAlign: "center",
                            }}
                            onClick={() =>
                              setActivePurityTab(
                                activePurityTab === item.value
                                  ? null
                                  : item.value
                              )
                            }
                          >
                            {item.name || `Purity ${item.value}`}
                          </span>
                        ))}
                      </div>

                      {/* Display details for active purity tab */}
                      {activePurityTab &&
                        formData.purity.find(
                          (p) => p.value === activePurityTab
                        ) &&
                        (() => {
                          const purityItem = formData.purity.find(
                            (p) => p.value === activePurityTab
                          );

                          // Calculate values
                          const goldAmount = parseFloat(
                            purityItem?.selling_price || 0
                          );
                          const diamondBaseAmount = parseFloat(
                            purityItem?.diamond_price || 0
                          );
                          const diamondProfit = parseFloat(
                            purityItem?.diamond_profit_amount || 0
                          );
                          const diamondAmountWithProfit =
                            diamondBaseAmount + diamondProfit;
                          const netProductAmount =
                            goldAmount + diamondAmountWithProfit;

                          // Parse profit percentage
                          const goldProfitPct =
                            purityItem?.gold_profit_percentage
                              ? parseFloat(
                                  purityItem.gold_profit_percentage.replace(
                                    "%",
                                    ""
                                  )
                                )
                              : 0;
                          const profitAmount =
                            (netProductAmount * goldProfitPct) / 100;
                          const finalTotal = netProductAmount + profitAmount;

                          return (
                            <div className="row">
                              <div className="col-lg-6 col-12">
                                <label className="form-label">
                                  Gold Price :
                                </label>
                                <input
                                  type="text"
                                  className="form-control mb-3"
                                  value={purityItem?.gold_price || "-"}
                                  readOnly
                                />
                              </div>
                              <div className="col-lg-6 col-12">
                                <label className="form-label">Gram :</label>
                                <input
                                  type="text"
                                  className="form-control mb-3"
                                  value={purityItem?.gram || "1"}
                                  readOnly
                                />
                              </div>

                              {/* Diamonds Section */}
                              <div className="col-12 mb-3">
                                <label className="form-label mb-2">
                                  Diamonds:
                                </label>

                                {purityItem?.diamonds?.length > 0 ? (
                                  purityItem.diamonds.map(
                                    (diamond, diamondIndex) => {
                                      const isFancy = isFancyDiamond(
                                        diamond.weight_range
                                      );
                                      return (
                                        <div
                                          key={diamondIndex}
                                          className="border p-3 mb-3 rounded"
                                        >
                                          <div className="d-flex justify-content-between align-items-center mb-2">
                                            <h6 className="mb-0">
                                              Diamond #{diamondIndex + 1}
                                              {isFancy && (
                                                <span className="badge bg-warning ms-2">
                                                  Fancy
                                                </span>
                                              )}
                                            </h6>
                                          </div>

                                          <div className="row">
                                            <div className="col-lg-2 col-md-6 col-12 mb-2">
                                              <label className="form-label">
                                                Diamond Weight/Carat:
                                              </label>
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={
                                                  diamond.weight_range || "-"
                                                }
                                                readOnly
                                              />
                                            </div>

                                            <div className="col-lg-2 col-md-6 col-12 mb-2">
                                              <label className="form-label">
                                                Diamond Shape:
                                              </label>
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={diamond.shape || "Round"}
                                                readOnly
                                              />
                                            </div>

                                            <div className="col-lg-2 col-md-6 col-12 mb-2">
                                              <label className="form-label">
                                                Diamond Color:
                                              </label>
                                              {diamond.color ? (
                                                <div className="d-flex flex-wrap gap-1 mt-2">
                                                  {diamond.color
                                                    .split(",")
                                                    .filter(Boolean)
                                                    .map((color, idx) => (
                                                      <span
                                                        key={`color-${idx}`}
                                                        className="diamond-chip"
                                                        style={{
                                                          backgroundColor:
                                                            "#e9ecef",
                                                          borderRadius: "20px",
                                                          padding: "4px 12px",
                                                          fontSize: "14px",
                                                        }}
                                                      >
                                                        {color.trim()}
                                                      </span>
                                                    ))}
                                                </div>
                                              ) : (
                                                <input
                                                  type="text"
                                                  className="form-control"
                                                  value="-"
                                                  readOnly
                                                />
                                              )}
                                            </div>

                                            <div className="col-lg-2 col-md-6 col-12 mb-2">
                                              <label className="form-label">
                                                Diamond Clarity:
                                              </label>
                                              {diamond.clarity ? (
                                                <div className="d-flex flex-wrap gap-1 mt-2">
                                                  {diamond.clarity
                                                    .split(",")
                                                    .filter(Boolean)
                                                    .map((clarity, idx) => (
                                                      <span
                                                        key={`clarity-${idx}`}
                                                        className="diamond-chip"
                                                        style={{
                                                          backgroundColor:
                                                            "#e9ecef",
                                                          borderRadius: "20px",
                                                          padding: "4px 12px",
                                                          fontSize: "14px",
                                                        }}
                                                      >
                                                        {clarity.trim()}
                                                      </span>
                                                    ))}
                                                </div>
                                              ) : (
                                                <input
                                                  type="text"
                                                  className="form-control"
                                                  value="-"
                                                  readOnly
                                                />
                                              )}
                                            </div>

                                            <div className="col-lg-2 col-md-6 col-12 mb-2">
                                              <label className="form-label">
                                                Diamond Cut:
                                              </label>
                                              <input
                                                required
                                                type="text"
                                                className="form-control"
                                                value={diamond.cut || "-"}
                                                readOnly
                                              />
                                            </div>

                                            <div className="col-lg-2 col-md-6 col-12 mb-2">
                                              <label className="form-label">
                                                Total Diamond Weight:
                                              </label>
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={
                                                  diamond.total_weight || "-"
                                                }
                                                readOnly
                                              />
                                            </div>
                                          </div>

                                          {/* {diamond.weight_range &&
                                            diamond.total_weight && (
                                              <div className="alert alert-info mt-2 p-2">
                                                <div className="row">
                                                  <div className="col-md-6">
                                                    <strong>
                                                      Selected Weight Range:
                                                    </strong>{" "}
                                                    {diamond.weight_range}
                                                  </div>
                                                  <div className="col-md-6">
                                                    <strong>
                                                      Price per Carat:
                                                    </strong>{" "}
                                                    ₹
                                                    {diamond.price_per_carat ||
                                                      0}
                                                  </div>
                                                  <div className="col-12 mt-1">
                                                    <strong>
                                                      Diamond Amount:
                                                    </strong>{" "}
                                                    ₹
                                                    {diamond.price_per_carat ||
                                                      0}{" "}
                                                    × {diamond.total_weight} =
                                                    <strong className="ms-1">
                                                      ₹{diamond.amount || 0}
                                                    </strong>
                                                  </div>
                                                </div>
                                              </div>
                                            )} */}
                                        </div>
                                      );
                                    }
                                  )
                                ) : (
                                  <div className="text-muted">
                                    No diamonds added
                                  </div>
                                )}
                              </div>

                              <div className="col-12">
                                <label className="form-label">
                                  Profit Percentage :
                                </label>
                                <input
                                  type="text"
                                  className="form-control mb-3"
                                  value={
                                    purityItem?.gold_profit_percentage || "-"
                                  }
                                  readOnly
                                />
                              </div>

                              {/* ---------- CALCULATIONS ---------- */}
                              <div className="col-12 mt-3">
                                <div className="">
                                  <div className="card-body">
                                    {/* Gold Amount */}
                                    <h5 className="d-flex justify-content-between mb-3">
                                      <div>
                                        <strong>
                                          Gold Amount (Gold Price × Gram) :
                                        </strong>
                                      </div>
                                      <strong>₹{goldAmount.toFixed(2)}</strong>
                                    </h5>

                                    {/* Diamond Amount with profit */}
                                    <h5 className="d-flex justify-content-between mb-3">
                                      <div>
                                        <strong>
                                          Diamond Amount (Diamond Prices +
                                          Diamond Profit) :
                                        </strong>
                                      </div>
                                      <strong>
                                        ₹{diamondAmountWithProfit.toFixed(2)}
                                      </strong>
                                    </h5>

                                    {/* Net Product Amount */}
                                    <h5 className="d-flex justify-content-between mb-3">
                                      <div>
                                        <strong>
                                          Net Product Amount (Gold Amount +
                                          Diamond Amount) :
                                        </strong>
                                      </div>
                                      <strong>
                                        ₹{netProductAmount.toFixed(2)}
                                      </strong>
                                    </h5>

                                    {/* Profit Section */}
                                    {/* <h5 className="d-flex justify-content-between mb-3">
                                      <div>
                                        <strong>
                                          Profit Percentage ({goldProfitPct}%) :
                                        </strong>
                                      </div>
                                      <strong>
                                        ₹{profitAmount.toFixed(2)}
                                      </strong>
                                    </h5> */}

                                    {/* Final Total */}
                                    <h5 className="d-flex justify-content-between mb-0">
                                      <div>
                                        <strong className="fs-5">
                                          Final Product Amount (Net Amount +
                                          Profit) :
                                        </strong>
                                      </div>
                                      <strong className="fs-5 text-gray">
                                        ₹{finalTotal.toFixed(2)}
                                      </strong>
                                    </h5>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                    </div>
                  ) : (
                    <span className="text-muted">
                      No pricing details available
                    </span>
                  )}
                </div>

                <p className="mt-5">4. Product Images & Media</p>

                {/* Metal-wise Images and Videos */}
                <div className="col-12 mb-2">
                  <label className="form-label">Media by Metal:</label>
                  {formData.media?.length > 0 ? (
                    <div className="mt-2">
                      <div className="d-flex flex-wrap gap-2 mb-2">
                        {formData.media.map((mediaItem) => (
                          <span
                            key={`metal-tab-${mediaItem.id}`}
                            className={`badge p-2 fs-6 ${
                              activeMetalTab === mediaItem.id
                                ? "bg-success"
                                : "bg-primary"
                            }`}
                            style={{
                              cursor: "pointer",
                              minWidth: "60px",
                              textAlign: "center",
                            }}
                            onClick={() =>
                              setActiveMetalTab(
                                activeMetalTab === mediaItem.id
                                  ? null
                                  : mediaItem.id
                              )
                            }
                          >
                            {mediaItem.name}
                          </span>
                        ))}
                      </div>

                      {/* Display media for active metal tab */}
                      {activeMetalTab &&
                        formData.media.find((m) => m.id === activeMetalTab) && (
                          <div className="row">
                            {/* Images */}
                            <div className="col-lg-6 col-md-6 col-12 mb-2">
                              <label className="form-label">Images :</label>
                              {formData.media.find(
                                (m) => m.id === activeMetalTab
                              )?.images?.length > 0 ? (
                                <div className="d-flex flex-wrap gap-2 mt-2">
                                  {formData.media
                                    .find((m) => m.id === activeMetalTab)
                                    ?.images.map((img, i) => (
                                      <img
                                        key={`image-${activeMetalTab}-${i}`}
                                        src={img}
                                        alt={`${
                                          formData.media.find(
                                            (m) => m.id === activeMetalTab
                                          )?.name
                                        } ${i + 1}`}
                                        onClick={() => handleOpen(img)}
                                        className="img-thumbnail"
                                        style={{
                                          width: "80px",
                                          height: "80px",
                                          objectFit: "cover",
                                          cursor: "pointer",
                                        }}
                                      />
                                    ))}
                                </div>
                              ) : (
                                <span className="text-muted">
                                  No images available
                                </span>
                              )}
                            </div>

                            {/* Video */}
                            <div className="col-lg-6 col-md-6 col-12 mb-2">
                              <label className="form-label">
                                Video (Optional) :
                              </label>
                              {formData.media.find(
                                (m) => m.id === activeMetalTab
                              )?.videos?.length > 0 ? (
                                <div
                                  className="mt-2 position-relative"
                                  style={{ width: "320px" }}
                                >
                                  <video
                                    width="320"
                                    height="180"
                                    controls
                                    src={
                                      formData.media.find(
                                        (m) => m.id === activeMetalTab
                                      )?.videos[0]
                                    }
                                    className="rounded border"
                                  />
                                </div>
                              ) : (
                                <div className="text-muted">
                                  No video available
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                  ) : (
                    <span className="text-muted">No media available</span>
                  )}
                </div>

                <p className="mt-5">5. Product Description & Details</p>

                {/* Short Description */}
                <div className="col-12 mb-2">
                  <label htmlFor="shortDescription" className="form-label">
                    Short Description (Optional) :
                  </label>
                  <input
                    type="text"
                    name="shortDescription"
                    id="shortDescription"
                    className="form-control"
                    value={formData.shortDescription || "-"}
                    readOnly
                  />
                </div>

                {/* Description */}
                <div className="col-12 mb-2">
                  <label htmlFor="description" className="form-label">
                    Description (Optional) :
                  </label>
                  <Editor
                    value={formData.description || ""}
                    readOnly
                    style={{ height: "320px" }}
                  />
                </div>

                {/* Product Materials */}
                <div className="col-12 mb-2">
                  <label className="form-label">
                    Product Materials (Optional) :
                  </label>
                  {formData?.productMaterials &&
                  Object.keys(formData.productMaterials).length > 0 ? (
                    Object.entries(formData.productMaterials).map(
                      ([name, value], index) => (
                        <div
                          key={`material-${index}`}
                          className="d-flex gap-2 mb-2 align-items-center"
                        >
                          <input
                            type="text"
                            placeholder="Name"
                            className="form-control"
                            value={name || "-"}
                            readOnly
                          />
                          <input
                            type="text"
                            placeholder="Value"
                            className="form-control"
                            value={value || "-"}
                            readOnly
                          />
                        </div>
                      )
                    )
                  ) : (
                    <div className="text-muted">
                      No product materials available
                    </div>
                  )}
                </div>

                <p className="mt-5">6. Product Status & Flags</p>

                {/* Estimated Time */}
                <div className="col-12 mb-2">
                  <label htmlFor="estimatedTime" className="form-label">
                    Estimated Time :
                  </label>
                  <input
                    type="text"
                    name="estimatedTime"
                    id="estimatedTime"
                    className="form-control"
                    value={formData.estimatedTime || "-"}
                    readOnly
                  />
                </div>

                {/* Boolean Fields */}
                <div className="col-lg-6 col-md-6 col-12 mb-2 radio d-flex justify-content-between align-items-center">
                  <label className="form-label">
                    Is this product a top seller?
                  </label>
                  <div className="d-flex gap-5">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="topSelling"
                        value="1"
                        checked={formData.topSelling === 1}
                        disabled
                      />
                      <label className="form-check-label">Yes</label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="topSelling"
                        value="0"
                        checked={formData.topSelling === 0}
                        disabled
                      />
                      <label className="form-check-label">No</label>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6 col-md-6 col-12 mb-2 radio d-flex justify-content-between align-items-center">
                  <label className="form-label ms-3">
                    Is this product currently discounted?
                  </label>
                  <div className="d-flex gap-5">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="discounted"
                        value="1"
                        checked={formData.discounted === 1}
                        disabled
                      />
                      <label className="form-check-label">Yes</label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="discounted"
                        value="0"
                        checked={formData.discounted === 0}
                        disabled
                      />
                      <label className="form-check-label">No</label>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6 col-md-6 col-12 mb-2 radio d-flex justify-content-between align-items-center">
                  <label className="form-label">
                    Is this product ready to ship immediately?
                  </label>
                  <div className="d-flex gap-5">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="readyToShip"
                        value="1"
                        checked={formData.readyToShip === 1}
                        disabled
                      />
                      <label className="form-check-label">Yes</label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="readyToShip"
                        value="0"
                        checked={formData.readyToShip === 0}
                        disabled
                      />
                      <label className="form-check-label">No</label>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6 col-md-6 col-12 mb-2 radio d-flex justify-content-between align-items-center">
                  <label className="form-label ms-3">
                    Is this product newArrival?
                  </label>
                  <div className="d-flex gap-5">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="newArrival"
                        value="1"
                        checked={formData.newArrival === 1}
                        disabled
                      />
                      <label className="form-check-label">Yes</label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="newArrival"
                        value="0"
                        checked={formData.newArrival === 0}
                        disabled
                      />
                      <label className="form-check-label">No</label>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <Modal show={show} onHide={handleClose} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Image Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          {selectedImage ? (
            <img
              src={selectedImage}
              alt="Preview"
              className="img-fluid rounded"
              style={{ maxHeight: "500px", objectFit: "contain" }}
            />
          ) : (
            <span className="text-muted">No image selected</span>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ProductsDetails;
