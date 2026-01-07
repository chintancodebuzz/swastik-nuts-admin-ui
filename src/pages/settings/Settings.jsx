import React, { useEffect, useState } from "react";
import { authorizationHeaders, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";
import { loaders } from "../../componet/loader/Loader";
import { toast } from "react-toastify";

const defaultDiamondWeight = [
  "+0001 to 1.20",
  "+2 to -6.5",
  "+2 to -14",
  "0.15 to 0.90",
  "0.05 to 0.90",
  "1.00 to 5.00",
];

const initialState = {
  deliveryCharge: "",
  InsuranceCharge: "",
  returnCharge: "",
  askPrice: "",
  diamondProfit: "", // Single diamondProfit field for all
  diamondPrices: defaultDiamondWeight.map((weight) => ({
    weight: weight,
    amount: "",
  })),
};

const Settings = () => {
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const fetchSettingsData = async () => {
    try {
      const res = await Axios.get(
        `${apiendpoints.getSettings}`,
        authorizationHeaders()
      );

      if (res.data?.status) {
        const settingsData = res.data?.data || {};

        // Initialize diamond prices with default weight
        let diamondPrices = defaultDiamondWeight.map((weight) => ({
          weight: weight,
          amount: "",
        }));

        // If API returns diamondPrices, merge them with default weight
        if (
          settingsData.diamondPrices &&
          Array.isArray(settingsData.diamondPrices)
        ) {
          settingsData.diamondPrices.forEach((apiItem) => {
            // Find if this weight exists in our default weight
            const index = diamondPrices.findIndex(
              (item) => item.weight === apiItem.weight
            );
            if (index !== -1) {
              // Update amount if weight matches
              diamondPrices[index].amount = apiItem.amount || "";
            } else if (apiItem.weight) {
              // Add if it's a new weight not in default weight
              diamondPrices.push({
                weight: apiItem.weight,
                amount: apiItem.amount || "",
              });
            }
          });
        }

        setFormData({
          deliveryCharge: settingsData.deliveryCharge || "",
          InsuranceCharge: settingsData.InsuranceCharge || "",
          returnCharge: settingsData.returnCharge || "",
          askPrice: settingsData.askPrice || "",
          diamondProfit: settingsData.diamondProfit || "", // Set diamondProfit from API
          diamondPrices: diamondPrices,
        });
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      if (err?.message === "Network Error") {
        toast.error(err.message);
      }
      if (err.response?.status === 404) {
        toast.error(err.response.data.message);
      } else if (err.response?.status === 500) {
        toast.error(err.response.data.message);
      }
    }
  };

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        deliveryCharge: formData.deliveryCharge,
        InsuranceCharge: formData.InsuranceCharge,
        returnCharge: formData.returnCharge,
        askPrice: formData.askPrice,
        diamondProfit: formData.diamondProfit,
        diamondPrices: formData.diamondPrices.map((item) => ({
          weight: item.weight,
          amount: item.amount || "", // Ensure empty string if amount is falsy
        })),
      };

      const res = await Axios.post(
        apiendpoints.settings,
        payload,
        authorizationHeaders()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);
        fetchSettingsData(); // Refresh data
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      console.error("Error saving settings:", err);
      toast.error(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (e) => {
    const { name, value } = e.target;

    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleDiamondPriceChange = (index, value) => {
    // Allow only numbers and decimal points
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setFormData((prev) => {
        const updatedDiamondPrices = [...prev.diamondPrices];
        updatedDiamondPrices[index] = {
          ...updatedDiamondPrices[index],
          amount: value,
        };

        return {
          ...prev,
          diamondPrices: updatedDiamondPrices,
        };
      });
    }
  };

  const getDiamondPriceValue = (index) => {
    return formData.diamondPrices[index]?.amount || "";
  };

  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5 product">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <h3 className="mb-0 page-title">Settings</h3>
                </div>
              </div>

              <div className="edit-user px-2">
                <form className="row g-3 gx-4" onSubmit={handleSubmit}>
                  {/* Section 1: Extra Charges */}
                  <p className="mt-3 fw-bold">1. Extra Charges</p>

                  <div className="col-lg-6 col-md-6 col-12">
                    <label htmlFor="deliveryCharge" className="form-label">
                      Delivery Charge :
                    </label>
                    <input
                      type="text"
                      name="deliveryCharge"
                      id="deliveryCharge"
                      className="form-control"
                      placeholder="Enter Delivery Charge"
                      autoComplete="off"
                      value={formData.deliveryCharge}
                      onChange={handleInput}
                    />
                  </div>

                  <div className="col-lg-6 col-md-6 col-12">
                    <label htmlFor="InsuranceCharge" className="form-label">
                      Insurance Charge :
                    </label>
                    <input
                      type="text"
                      name="InsuranceCharge"
                      id="InsuranceCharge"
                      className="form-control"
                      placeholder="Enter Insurance Charge"
                      autoComplete="off"
                      value={formData.InsuranceCharge}
                      onChange={handleInput}
                    />
                  </div>

                  <div className="col-lg-6 col-md-6 col-12">
                    <label htmlFor="returnCharge" className="form-label">
                      Return Charge :
                    </label>
                    <input
                      type="text"
                      name="returnCharge"
                      id="returnCharge"
                      className="form-control"
                      placeholder="Enter Return Charge"
                      autoComplete="off"
                      value={formData.returnCharge}
                      onChange={handleInput}
                    />
                  </div>

                  {/* Section 2: Ask to Price */}
                  <p className="mt-4 fw-bold">2. Ask to Price</p>

                  <div className="col-lg-6 col-md-6 col-12">
                    <label htmlFor="askPrice" className="form-label">
                      Ask Price :
                    </label>
                    <input
                      type="text"
                      name="askPrice"
                      id="askPrice"
                      className="form-control"
                      placeholder="Enter Ask Price"
                      autoComplete="off"
                      value={formData.askPrice}
                      onChange={handleInput}
                    />
                  </div>

                  {/* Section 3: Diamond Prices */}
                  <p className="mt-4 fw-bold">3. Diamond Price</p>
                  {/* Single Diamond Profit Field */}
                  <div className="col-lg-12 col-md-6 col-12">
                    <label htmlFor="diamondProfit" className="form-label">
                      Diamond Profit:
                    </label>
                    <input
                      type="text"
                      name="diamondProfit"
                      id="diamondProfit"
                      className="form-control"
                      placeholder="Enter Diamond Profit"
                      autoComplete="off"
                      value={formData.diamondProfit}
                      onChange={handleInput}
                    />
                  </div>

                  {formData.diamondPrices.map((diamond, index) => (
                    <div className="col-lg-6 col-md-6 col-12" key={index}>
                      <label
                        htmlFor={`diamond-${index}`}
                        className="form-label"
                      >
                        {diamond.weight} Diamond :
                      </label>
                      <input
                        type="text"
                        id={`diamond-${index}`}
                        className="form-control"
                        placeholder={`Enter ${diamond.weight} Diamond Price`}
                        autoComplete="off"
                        value={getDiamondPriceValue(index)}
                        onChange={(e) =>
                          handleDiamondPriceChange(index, e.target.value)
                        }
                      />
                    </div>
                  ))}

                  {/* Submit Button */}
                  <div className="text-end mt-3">
                    <button
                      type="submit"
                      className={`submit-btn ${loading ? "btn-loading" : ""}`}
                      disabled={loading}
                    >
                      {loading && loaders.small}
                      {loading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Settings;
