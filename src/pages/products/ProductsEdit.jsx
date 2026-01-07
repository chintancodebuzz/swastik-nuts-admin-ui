import { Editor } from "primereact/editor";
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import left from "../../assets/Images/lefticon.png";
import { loaders } from "../../componet/loader/Loader";
import { apiendpoints } from "../../componet/constants/apiroutes";
import {
  authorizationHeaders,
  authorizationHeadersImage,
  Axios,
} from "../../componet/helper/Axios";
import { toast } from "react-toastify";

const initialState = {
  title: "",
  images: [],
  metalsData: {},
  description: "",
  stockNumber: "",
  shortDescription: "",
  estimatedTime: "",
  price: [],
  original_price: {},
  selling_price: {},
  gold_gram: {},
  profit: {},
  gst: {},
  productMaterials: [],
  categoryId: "",
  subCategoryId: "",
  metalId: [],
  // stoneShapeId: "",
  // diamondCut: "",
  goldPurityId: [],
  discounted: 0,
  readyToShip: 0,
  topSelling: 0,
  newArrival: 0,
};

const ProductsEdit = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [editProducts, setEditProducts] = useState(
    location.state?.products || {}
  );
  const [formData, setFormData] = useState(initialState);
  const [loader, setLoader] = useState(false);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState([]);
  const [subcategory, setSubcategory] = useState([]);
  const [metals, setmetals] = useState([]);
  const [stoneShape, setStoneShape] = useState([]);
  const [goldPurity, setGoldPurity] = useState([]);
  const [previewsByMetal, setPreviewsByMetal] = useState({});
  const [activeGoldPurityId, setActiveGoldPurityId] = useState(null);
  const [activemetalId, setActivemetalId] = useState(null);
  const fileInputRef = useRef(null);
  const [priceLoading, setPriceLoading] = useState({});
  const [diamondPriceData, setDiamondPriceData] = useState([]);
  const [diamondArrays, setDiamondArrays] = useState({});
  const [diamondProfitPercentage, setDiamondProfitPercentage] = useState(0);

  // ------------------- FETCH DIAMOND PRICE SETTINGS -------------------
  const fetchDiamondPriceSettings = async () => {
    try {
      const res = await Axios.get(
        apiendpoints.getSettings,
        authorizationHeaders()
      );
      if (res.data?.status) {
        setDiamondPriceData(res.data?.data?.diamondPrices || []);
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

  // ------------------- CHECK IF DIAMOND IS FANCY -------------------
  const isFancyDiamond = (weightRange) => {
    const fancyRanges = ["0.05 to 0.90", "1.00 to 5.00"];
    return fancyRanges.includes(weightRange);
  };

  // ------------------- ADD NEW DIAMOND -------------------
  const handleAddDiamond = (purityId) => {
    setDiamondArrays((prev) => ({
      ...prev,
      [purityId]: [
        ...(prev[purityId] || []),
        {
          id: Date.now() + Math.random(),
          shape: "Round",
          color: "",
          clarity: "",
          cut: "",
          weightRange: "",
          totalWeight: "",
        },
      ],
    }));
  };

  // ------------------- REMOVE DIAMOND -------------------
  const handleRemoveDiamond = (purityId, diamondIndex) => {
    setDiamondArrays((prev) => ({
      ...prev,
      [purityId]: prev[purityId].filter((_, index) => index !== diamondIndex),
    }));
  };

  // ------------------- HANDLE DIAMOND FIELD CHANGE -------------------
  const handleDiamondFieldChange = (purityId, diamondIndex, field, value) => {
    setDiamondArrays((prev) => {
      const updatedDiamonds = [...(prev[purityId] || [])];
      if (!updatedDiamonds[diamondIndex]) return prev;

      const newDiamondData = {
        ...updatedDiamonds[diamondIndex],
        [field]: value,
      };

      // Auto-set shape based on weight range
      if (field === "weightRange") {
        const fancyRanges = ["0.05 to 0.90", "1.00 to 5.00"];
        const regularRanges = ["+2 to -6.5", "+2 to -14", "+0001 to 1.20"];

        if (fancyRanges.includes(value)) {
          // Fancy diamond - keep whatever shape is selected
          // Don't auto-change shape for fancy diamonds
        } else if (regularRanges.includes(value)) {
          // Regular diamond - auto-set to Round
          newDiamondData.shape = "Round";
        } else {
          // Default to Round for any other selection
          newDiamondData.shape = "Round";
        }
      }

      updatedDiamonds[diamondIndex] = newDiamondData;

      return {
        ...prev,
        [purityId]: updatedDiamonds,
      };
    });
  };

  // Load product details
  useEffect(() => {
    if (!editProducts?.id) return;

    // Parse metals from string to array
    let metalsArray = [];
    try {
      if (editProducts.metals) {
        metalsArray =
          typeof editProducts.metals === "string"
            ? JSON.parse(editProducts.metals)
            : editProducts.metals;
      }
    } catch (err) {
      metalsArray = [];
    }

    // ALSO ADD METALS FROM MEDIA IF NOT ALREADY IN ARRAY
    if (editProducts.media && Array.isArray(editProducts.media)) {
      editProducts.media.forEach((mediaItem) => {
        if (mediaItem.id && !metalsArray.includes(mediaItem.id.toString())) {
          metalsArray.push(mediaItem.id.toString());
        }
      });
    }

    // Parse product materials
    let materials = [];
    if (editProducts?.productMaterials) {
      try {
        const parsed =
          typeof editProducts.productMaterials === "string"
            ? JSON.parse(editProducts.productMaterials)
            : editProducts.productMaterials;

        if (Array.isArray(parsed)) {
          materials = parsed.map((item) => ({
            name: item.name || item.key || "",
            value: item.value || "",
          }));
        } else if (typeof parsed === "object" && parsed !== null) {
          materials = Object.entries(parsed).map(([k, v]) => ({
            name: k,
            value: v,
          }));
        }
      } catch (err) {
        materials = [];
      }
    }

    // Parse purity data and diamonds array
    const purityData = editProducts.purity || [];
    const selling_price = {};
    const gold_gram = {};
    const profit = {};
    const gst = {};
    const diamondsByPurity = {};

    purityData.forEach((item) => {
      if (item.value) {
        const id = item.value.toString();
        selling_price[id] = item.gold_price || "";
        gold_gram[id] = item.gram || "1";
        profit[id] = item.gold_profit_percentage
          ? parseFloat(item.gold_profit_percentage.replace("%", ""))
          : "";
        gst[id] = item.gst ? parseFloat(item.gst) : "";

        // Parse diamonds array for this purity
        if (item.diamonds && Array.isArray(item.diamonds)) {
          diamondsByPurity[id] = item.diamonds.map((diamond) => ({
            id: Date.now() + Math.random(),
            shape: diamond.shape || "Round",
            color: diamond.color || "",
            clarity: diamond.clarity || "",
            cut: diamond.cut || "",
            weightRange: diamond.weight_range || "",
            totalWeight: diamond.total_weight || "",
          }));
        }
      }
    });

    // Set diamond arrays
    setDiamondArrays(diamondsByPurity);

    // Parse media data for ALL metals
    const metalsData = {};
    const previewsData = {};

    if (editProducts.media && Array.isArray(editProducts.media)) {
      editProducts.media.forEach((mediaItem) => {
        if (mediaItem.id) {
          const metalId = mediaItem.id.toString();

          // Set images - mark them as existing (not new files)
          if (mediaItem.images && Array.isArray(mediaItem.images)) {
            metalsData[metalId] = {
              ...metalsData[metalId],
              images: mediaItem.images.map((img) => ({
                url: img,
                isExisting: true,
              })),
            };

            previewsData[metalId] = {
              ...previewsData[metalId],
              images: mediaItem.images,
            };
          }

          // Set videos - mark as existing
          if (
            mediaItem.videos &&
            Array.isArray(mediaItem.videos) &&
            mediaItem.videos.length > 0
          ) {
            metalsData[metalId] = {
              ...metalsData[metalId],
              video: {
                url: mediaItem.videos[0],
                isExisting: true,
              },
            };

            previewsData[metalId] = {
              ...previewsData[metalId],
              videoPreview: mediaItem.videos[0],
            };
          }
        }
      });
    }

    // Initialize empty metalsData for metals without media
    metalsArray.forEach((metalId) => {
      if (!metalsData[metalId]) {
        metalsData[metalId] = {
          images: [],
          video: null,
        };
      }
      if (!previewsData[metalId]) {
        previewsData[metalId] = {
          images: [],
          videoPreview: "",
        };
      }
    });

    setFormData({
      title: editProducts?.title || "",
      description: editProducts?.description || "",
      stockNumber: editProducts?.stockNumber || "",
      shortDescription: editProducts?.shortDescription || "",
      estimatedTime: editProducts?.estimatedTime || "",
      selling_price,
      profit,
      gst,
      gold_gram,
      productMaterials: materials,
      categoryId: editProducts?.categoryId || "",
      subCategoryId: editProducts?.subCategoryId || "",
      metalId: metalsArray,
      // stoneShapeId: editProducts?.stoneShapeId || "",
      diamondCut: editProducts?.diamondCut || "",
      goldPurityId: purityData.map((p) => p.value?.toString()) || [],
      purity: purityData,
      topSelling:
        editProducts?.topSelling === true || editProducts?.topSelling === 1
          ? 1
          : 0,
      discounted:
        editProducts?.discounted === true || editProducts?.discounted === 1
          ? 1
          : 0,
      readyToShip:
        editProducts?.readyToShip === true || editProducts?.readyToShip === 1
          ? 1
          : 0,
      newArrival:
        editProducts?.newArrival === true || editProducts?.newArrival === 1
          ? 1
          : 0,
      metalsData,
    });

    setPreviewsByMetal(previewsData);

    // Set first metal as active if available
    if (metalsArray.length > 0 && !activemetalId) {
      setActivemetalId(metalsArray[0]);
    }

    // Set first purity as active if available
    if (purityData.length > 0 && !activeGoldPurityId) {
      setActiveGoldPurityId(purityData[0].value.toString());
    }
  }, [editProducts]);

  // Handle video change for specific metal
  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (!file || !activemetalId) return;

    setFormData((prev) => ({
      ...prev,
      metalsData: {
        ...prev.metalsData,
        [activemetalId]: {
          ...(prev.metalsData[activemetalId] || {}),
          video: {
            file,
            isNew: true,
          },
        },
      },
    }));

    setPreviewsByMetal((prev) => ({
      ...prev,
      [activemetalId]: {
        ...(prev[activemetalId] || {}),
        videoPreview: URL.createObjectURL(file),
      },
    }));
  };

  // Handle image change for specific metal
  const handleChange = (e) => {
    const { name, files } = e.target;
    if (!activemetalId) return;

    if (files && name === "images") {
      const list = Array.from(files);

      setFormData((prev) => ({
        ...prev,
        metalsData: {
          ...prev.metalsData,
          [activemetalId]: {
            ...(prev.metalsData[activemetalId] || {}),
            images: [
              ...(prev.metalsData[activemetalId]?.images || []),
              ...list.map((file) => ({
                file,
                isNew: true,
              })),
            ],
          },
        },
      }));

      const urls = list.map((f) => URL.createObjectURL(f));
      setPreviewsByMetal((prev) => ({
        ...prev,
        [activemetalId]: {
          ...(prev[activemetalId] || {}),
          images: [...(prev[activemetalId]?.images || []), ...urls],
        },
      }));

      e.target.value = "";
    }
  };

  const fetchGoldPriceByPurity = async (purityId) => {
    const res = await Axios.get(
      `${apiendpoints.goldPriceByPurity}?caret=${purityId}`,
      authorizationHeaders()
    );
    if (res.data?.status) return res.data.price;
    throw new Error(res.data?.message || "Failed to fetch gold price");
  };

  // Remove image for specific metal
  const handleRemoveImage = async (metalId, idx) => {
    if (!metalId) return;

    const imageToRemove = previewsByMetal[metalId]?.images?.[idx];
    const metalData = formData.metalsData[metalId];
    const imageInFormData = metalData?.images?.[idx];

    // If it's an existing image (has URL), call delete API
    if (
      imageToRemove &&
      typeof imageToRemove === "string" &&
      imageToRemove.startsWith("http")
    ) {
      try {
        const imageName = imageToRemove.split("/").pop();
        const deleteRes = await Axios.delete(apiendpoints.deleteProductMedia, {
          data: {
            productId: editProducts.id,
            metalId: metalId,
            fileName: imageName,
            type: "image",
          },
          ...authorizationHeaders(),
        });

        if (deleteRes.data?.status) {
          toast.success("Image deleted successfully");
        } else {
          toast.error("Failed to delete image");
          return;
        }
      } catch (err) {
        toast.error("Error deleting image");
        return;
      }
    }

    // Remove from form data
    setFormData((prev) => ({
      ...prev,
      metalsData: {
        ...prev.metalsData,
        [metalId]: {
          ...prev.metalsData[metalId],
          images: prev.metalsData[metalId].images.filter((_, i) => i !== idx),
        },
      },
    }));

    // Remove from previews
    setPreviewsByMetal((prev) => ({
      ...prev,
      [metalId]: {
        ...prev[metalId],
        images: prev[metalId].images.filter((_, i) => i !== idx),
      },
    }));
  };

  // Remove video for specific metal
  const handleRemoveVideo = async (metalId) => {
    if (!metalId) return;

    const videoToRemove = previewsByMetal[metalId]?.videoPreview;

    // If it's an existing video (has URL), call delete API
    if (
      videoToRemove &&
      typeof videoToRemove === "string" &&
      videoToRemove.startsWith("http")
    ) {
      try {
        const videoName = videoToRemove.split("/").pop();
        const deleteRes = await Axios.delete(apiendpoints.deleteProductMedia, {
          data: {
            productId: editProducts.id,
            metalId: metalId,
            fileName: videoName,
            type: "video",
          },
          ...authorizationHeaders(),
        });

        if (deleteRes.data?.status) {
          toast.success("Video deleted successfully");
        } else {
          toast.error("Failed to delete video");
          return;
        }
      } catch (err) {
        toast.error("Error deleting video");
        return;
      }
    }

    setFormData((prev) => ({
      ...prev,
      metalsData: {
        ...prev.metalsData,
        [metalId]: {
          ...prev.metalsData[metalId],
          video: null,
        },
      },
    }));

    setPreviewsByMetal((prev) => ({
      ...prev,
      [metalId]: {
        ...prev[metalId],
        videoPreview: "",
      },
    }));
  };

  // Update product materials
  const handleMaterialChange = (index, field, value) => {
    setFormData((prev) => {
      const materials = [...prev.productMaterials];
      materials[index][field] = value;
      return { ...prev, productMaterials: materials };
    });
  };

  const removeMaterial = (index) => {
    setFormData((prev) => {
      const materials = [...prev.productMaterials];
      materials.splice(index, 1);
      return { ...prev, productMaterials: materials };
    });
  };

  const addMaterial = () => {
    setFormData((prev) => ({
      ...prev,
      productMaterials: [...prev.productMaterials, { name: "", value: "" }],
    }));
  };

  // Handle input changes
  const handleInput = (e) => {
    const { name, value } = e.target;

    if (name === "metalId") {
      setFormData((prev) => {
        const currentValues = prev[name] || [];
        if (currentValues.includes(value)) {
          return prev;
        }

        // Initialize empty metalsData for new metal
        const newMetalsData = {
          ...prev.metalsData,
          [value]: {
            images: [],
            video: null,
          },
        };

        const newPreviews = {
          ...previewsByMetal,
          [value]: {
            images: [],
            videoPreview: "",
          },
        };

        setPreviewsByMetal(newPreviews);

        return {
          ...prev,
          [name]: [...currentValues, value],
          metalsData: newMetalsData,
        };
      });
    } else if (name === "goldPurityId") {
      // Handle gold purity selection with API call
      if (!value) return;

      const selectedItem = goldPurity.find(
        (p) => p.id.toString() === value.toString()
      );
      if (!selectedItem) return;

      const displayName = selectedItem.name;
      const numericId = selectedItem.id.toString();

      // Avoid duplicate
      if (formData.goldPurityId.includes(numericId)) return;

      // Initialize diamond array for this purity
      setDiamondArrays((prev) => ({
        ...prev,
        [numericId]: [
          {
            id: Date.now() + Math.random(),
            shape: "Round",
            color: "",
            clarity: "",
            cut: "",
            weightRange: "",
            totalWeight: "",
          },
        ],
      }));

      // Immediately add to form data with empty price
      setFormData((prev) => ({
        ...prev,
        goldPurityId: [...prev.goldPurityId, numericId],
        selling_price: { ...prev.selling_price, [numericId]: "" },
        profit: { ...prev.profit, [numericId]: "" },
        gst: { ...prev.gst, [numericId]: "" },
        gold_gram: { ...prev.gold_gram, [numericId]: "1" },
      }));

      // Extract pure number (e.g., "22" from "22K")
      const pureNumber = displayName.replace(/[^0-9]/g, "");

      // Fetch gold price
      setPriceLoading((prev) => ({ ...prev, [numericId]: true }));
      fetchGoldPriceByPurity(pureNumber)
        .then((price) => {
          setFormData((prev) => ({
            ...prev,
            selling_price: {
              ...prev.selling_price,
              [numericId]: price.toString(),
            },
          }));
        })
        .catch((err) => {
          toast.error(err.message || "Could not fetch gold price");
        })
        .finally(() => {
          setPriceLoading((prev) => ({ ...prev, [numericId]: false }));
        });
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // Fetch dropdown data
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
      console.error("Error fetching categories:", err);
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
      console.error("Error fetching subcategories:", err);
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
      console.error("Error fetching stone shapes:", err);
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
    fetchDiamondPriceSettings();
  }, []);

  // Update the useEffect that calculates purity
  useEffect(() => {
    if (!formData.goldPurityId?.length) return;

    const purityArray = formData.goldPurityId.map((id) => {
      const purityItem = goldPurity.find((p) => p.id.toString() === id);
      const name = purityItem?.name || id;

      const safeParse = (val) => parseFloat(val) || 0;

      const selling = safeParse(formData.selling_price?.[id]) || 0;
      const gram = safeParse(formData.gold_gram?.[id]) || 1;

      // Calculate total diamond amount from all diamonds in the array
      const diamonds = diamondArrays[id] || [];
      let totalDiamondAmount = 0;
      let totalDiamondWeight = 0;
      let diamondsData = [];

      diamonds.forEach((diamond) => {
        const diamondWeightRange = diamond.weightRange || "";
        const totalWeight = safeParse(diamond.totalWeight) || 0;
        totalDiamondWeight += totalWeight;

        // Find the selected weight range from diamondPriceData
        const weightRangeData = diamondPriceData.find(
          (item) => item.weight === diamondWeightRange
        );

        if (weightRangeData) {
          const amountPerCarat = safeParse(weightRangeData.amount) || 0;
          const diamondAmount = amountPerCarat * totalWeight;
          totalDiamondAmount += diamondAmount;

          diamondsData.push({
            shape: diamond.shape || "Round",
            color: diamond.color || "",
            clarity: diamond.clarity || "",
            cut: diamond.cut || "",
            weight_range: diamondWeightRange,
            price_per_carat: amountPerCarat.toFixed(2),
            total_weight: totalWeight.toFixed(2),
            amount: diamondAmount.toFixed(2),
          });
        }
      });

      // Calculate profits separately
      const profitPct = safeParse(formData.profit?.[id]) || 0;
      const goldAmount = selling * gram;
      const goldProfit = (goldAmount * profitPct) / 100;

      // Diamond profit from API percentage
      const diamondProfit =
        (totalDiamondAmount * diamondProfitPercentage) / 100;

      const totalProfit = goldProfit + diamondProfit;
      // const finalTotal = goldAmount + totalDiamondAmount + totalProfit;

      // const diamondProfit =
      //   (totalDiamondAmount * diamondProfitPercentage) / 100;
      const diamondAmountWithProfit = totalDiamondAmount + diamondProfit;

      const netProductAmount = goldAmount + diamondAmountWithProfit;
      const profitAmount = (netProductAmount * profitPct) / 100;
      const finalTotal = netProductAmount + profitAmount;

      return {
        value: Number(id),
        name,
        gold_price: selling,
        gram: gram,
        selling_price: goldAmount.toFixed(2),
        diamond_price: totalDiamondAmount.toFixed(2),
        diamonds: diamondsData,
        total_diamond_weight: totalDiamondWeight.toFixed(2),
        gold_profit_percentage: profitPct + "%",
        // gold_profit_amount: goldProfit.toFixed(2),
        diamond_profit_percentage: diamondProfitPercentage + "%",
        diamond_profit_amount: diamondProfit.toFixed(2),
        total_profit_amount: totalProfit.toFixed(2),
        profitsellingprice: finalTotal.toFixed(2),
      };
    });

    setFormData((prev) => ({ ...prev, purity: purityArray }));
  }, [
    formData.goldPurityId,
    formData.selling_price,
    formData.gold_gram,
    formData.profit,
    goldPurity,
    diamondPriceData,
    diamondArrays,
    diamondProfitPercentage,
  ]);

  const filteredSubcategories = subcategory.filter(
    (itm) => itm.categoryId === Number(formData?.categoryId)
  );

  const sortedGoldPurity = goldPurity?.slice().sort((a, b) => {
    const numA = parseInt(a.name.replace(/[^0-9]/g, ""), 10);
    const numB = parseInt(b.name.replace(/[^0-9]/g, ""), 10);
    return numA - numB;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      "stockNumber",
      "estimatedTime",
      "categoryId",
      "subCategoryId",
      "metalId",
      "goldPurityId",
    ];

    // Validation
    for (const field of requiredFields) {
      if (
        !formData[field] ||
        (Array.isArray(formData[field]) && formData[field].length === 0) ||
        (typeof formData[field] === "string" && formData[field].trim() === "")
      ) {
        toast.error(`${field.replace(/([A-Z])/g, " $1").trim()} is required!`);
        return;
      }
    }

    // Validate diamonds for each purity
    for (const purityId of formData.goldPurityId) {
      const diamonds = diamondArrays[purityId] || [];
      if (diamonds.length === 0) {
        toast.error(
          `Please add at least one diamond for gold purity ${purityId}`
        );
        return;
      }

      // Validate each diamond field
      for (const [index, diamond] of diamonds.entries()) {
        const diamondNumber = index + 1;

        if (!diamond.weightRange || diamond.weightRange.trim() === "") {
          toast.error(
            `Diamond #${diamondNumber} - Diamond Weight/Carat is required for gold purity ${purityId}`
          );
          return;
        }

        if (!diamond.shape || diamond.shape.trim() === "") {
          toast.error(
            `Diamond #${diamondNumber} - Diamond Shape is required for gold purity ${purityId}`
          );
          return;
        }

        if (!diamond.color || diamond.color.trim() === "") {
          toast.error(
            `Diamond #${diamondNumber} - Diamond Color is required for gold purity ${purityId}`
          );
          return;
        }

        if (!diamond.clarity || diamond.clarity.trim() === "") {
          toast.error(
            `Diamond #${diamondNumber} - Diamond Clarity is required for gold purity ${purityId}`
          );
          return;
        }

        if (!diamond.cut || diamond.cut.trim() === "") {
          toast.error(
            `Diamond #${diamondNumber} - Diamond Cut is required for gold purity ${purityId}`
          );
          return;
        }

        if (
          !diamond.totalWeight ||
          diamond.totalWeight.trim() === "" ||
          parseFloat(diamond.totalWeight) <= 0
        ) {
          toast.error(
            `Diamond #${diamondNumber} - Total Diamond Weight is required and must be greater than 0 for gold purity ${purityId}`
          );
          return;
        }
      }
    }

    // Validate price fields
    for (const id of formData.goldPurityId) {
      const sellingPrice = formData.selling_price[id];
      const profitValue = formData.profit[id];

      if (
        sellingPrice === undefined ||
        sellingPrice === null ||
        sellingPrice === "" ||
        isNaN(parseFloat(sellingPrice)) ||
        parseFloat(sellingPrice) <= 0
      ) {
        toast.error(
          `Gold Price is required and must be a valid number for gold purity ID: ${id}`
        );
        return;
      }

      if (
        profitValue === undefined ||
        profitValue === null ||
        profitValue === "" ||
        isNaN(parseFloat(profitValue)) ||
        parseFloat(profitValue) < 0
      ) {
        toast.error(
          `Profit percentage is required and must be a valid number for gold purity ID: ${id}`
        );
        return;
      }
    }

    // Metal-wise image validation
    for (const metalId of formData.metalId) {
      const metalData = formData.metalsData?.[metalId];
      const metalName =
        metals.find((m) => m.id.toString() === metalId.toString())?.name ||
        `Metal ID ${metalId}`;

      if (!metalData || !metalData.images || metalData.images.length === 0) {
        toast.error(`At least one image is required for ${metalName}`);
        return;
      }

      if (metalData.images.length > 5) {
        toast.error(`You can max 5 images add for ${metalName}`);
        return;
      }
    }

    setLoading(true);
    try {
      const form = new FormData();

      // Append simple fields
      form.append("title", formData.title);
      form.append("estimatedTime", formData.estimatedTime);
      form.append("description", formData.description);
      form.append("stockNumber", formData.stockNumber);
      form.append("categoryId", formData.categoryId);
      form.append("subCategoryId", formData.subCategoryId);
      form.append("metals", JSON.stringify(formData.metalId));
      form.append("shortDescription", formData.shortDescription);
      form.append("discounted", formData.discounted === 1 ? "true" : "false");
      form.append("readyToShip", formData.readyToShip === 1 ? "true" : "false");
      form.append("topSelling", formData.topSelling === 1 ? "true" : "false");
      form.append("newArrival", formData.newArrival === 1 ? "true" : "false");

      // Append product materials
      const materialsObj = formData.productMaterials
        .filter((m) => m.name?.trim() && m.value?.trim())
        .reduce((acc, m) => {
          acc[m.name.trim()] = m.value.trim();
          return acc;
        }, {});
      form.append("productMaterials", JSON.stringify(materialsObj));

      // Prepare diamonds data for each purity
      const diamondsDataForApi = {};
      Object.keys(diamondArrays).forEach((purityId) => {
        diamondsDataForApi[purityId] = diamondArrays[purityId].map(
          (diamond) => ({
            shape: diamond.shape,
            color: diamond.color,
            clarity: diamond.clarity,
            cut: diamond.cut,
            weight_range: diamond.weightRange,
            total_weight: diamond.totalWeight,
          })
        );
      });

      // IMPORTANT: Add diamonds data to the form
      form.append("diamondsData", JSON.stringify(diamondsDataForApi));

      // Recalculate purity with updated diamond data
      if (formData.goldPurityId?.length > 0) {
        const purityArray = formData.goldPurityId.map((id) => {
          const purityItem = goldPurity.find((p) => p.id.toString() === id);
          const name = purityItem?.name || id;

          const safeParse = (val) => parseFloat(val) || 0;

          const selling = safeParse(formData.selling_price?.[id]) || 0;
          const gram = safeParse(formData.gold_gram?.[id]) || 1;

          // Get diamonds for this purity
          const diamonds = diamondArrays[id] || [];
          let totalDiamondAmount = 0;
          let totalDiamondWeight = 0;
          let diamondsData = [];

          diamonds.forEach((diamond) => {
            const diamondWeightRange = diamond.weightRange || "";
            const totalWeight = safeParse(diamond.totalWeight) || 0;
            totalDiamondWeight += totalWeight;

            // Find the selected weight range from diamondPriceData
            const weightRangeData = diamondPriceData.find(
              (item) => item.weight === diamondWeightRange
            );

            if (weightRangeData) {
              const amountPerCarat = safeParse(weightRangeData.amount) || 0;
              const diamondAmount = amountPerCarat * totalWeight;
              totalDiamondAmount += diamondAmount;

              diamondsData.push({
                shape: diamond.shape || "Round",
                color: diamond.color || "",
                clarity: diamond.clarity || "",
                cut: diamond.cut || "",
                weight_range: diamondWeightRange,
                price_per_carat: amountPerCarat.toFixed(2),
                total_weight: totalWeight.toFixed(2),
                amount: diamondAmount.toFixed(2),
              });
            }
          });

          // Calculate profits separately
          const profitPct = safeParse(formData.profit?.[id]) || 0;
          const goldAmount = selling * gram;

          const diamondProfit =
            (totalDiamondAmount * diamondProfitPercentage) / 100;
          const diamondAmountWithProfit = totalDiamondAmount + diamondProfit;

          const netProductAmount = goldAmount + diamondAmountWithProfit;
          const profitAmount = (netProductAmount * profitPct) / 100;
          const finalTotal = netProductAmount + profitAmount;

          return {
            value: Number(id),
            name,
            gold_price: selling,
            gram: gram,
            selling_price: goldAmount.toFixed(2),
            diamond_price: totalDiamondAmount.toFixed(2),
            diamonds: diamondsData, 
            total_diamond_weight: totalDiamondWeight.toFixed(2),
            gold_profit_percentage: profitPct + "%",
            diamond_profit_percentage: diamondProfitPercentage + "%",
            diamond_profit_amount: diamondProfit.toFixed(2),
            total_profit_amount: profitAmount.toFixed(2),
            profitsellingprice: finalTotal.toFixed(2),
          };
        });

        // Append the updated purity array with diamond data
        form.append("purity", JSON.stringify(purityArray));
      }

      const res = await Axios.post(
        apiendpoints.editProducts.replace(":id", editProducts.id),
        form,
        authorizationHeadersImage()
      );

      if (res.data?.status) {
        toast.success(res.data?.message);

        // Update media for each metal ONLY if there are new files
        for (const metalId of Object.keys(formData.metalsData)) {
          const metalData = formData.metalsData[metalId];

          // Check if there are any new files (images or video)
          const hasNewImages = metalData?.images?.some(
            (img) => img.isNew || img.file
          );
          const hasNewVideo = metalData?.video?.isNew || metalData?.video?.file;

          if (hasNewImages || hasNewVideo) {
            const mediaForm = new FormData();
            mediaForm.append("stockNumber", formData.stockNumber);
            mediaForm.append("metalId", metalId);

            // Append only NEW images (File objects)
            if (metalData.images?.length > 0) {
              metalData.images.forEach((image) => {
                if ((image.isNew || !image.url) && image.file) {
                  mediaForm.append("images", image.file);
                }
              });
            }

            // Append only NEW video (File object)
            if (
              (metalData.video?.isNew || !metalData.video?.url) &&
              metalData.video?.file
            ) {
              mediaForm.append("video", metalData.video.file);
            }

            // Only call API if there are actual files to upload
            if (mediaForm.has("images") || mediaForm.has("video")) {
              try {
                const mediaRes = await Axios.post(
                  apiendpoints.addProductMedia,
                  mediaForm,
                  {
                    ...authorizationHeadersImage(),
                    headers: { "Content-Type": "multipart/form-data" },
                  }
                );

                if (mediaRes.data?.status) {
                  toast.success(mediaRes.data?.message);
                } else {
                  toast.error(mediaRes.data?.message);
                }
              } catch (mediaErr) {
                console.error("Media upload error:", mediaErr);
                toast.error("Failed to upload media");
              }
            }
          }
        }

        navigate("/admin/products");
      } else {
        toast.error(res.data?.message);
      }
    } catch (err) {
      if (err.response?.status === 400) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Something went wrong!");
      }
    } finally {
      setLoading(false);
    }
  };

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
                <div>Product Edit</div>
              </h2>
            </div>

            {loader ? (
              <div className="d-flex justify-content-center align-items-center py-5 w-100">
                <div className="spinner-border text-black" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <form className="row g-3 gx-4" onSubmit={handleSubmit}>
                <p>1. Basic Product Information</p>

                {/* Stock Number */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="stockNumber " className="form-label">
                    Stock Number :
                  </label>
                  <input
                    type="text"
                    name="stockNumber"
                    id="stockNumber"
                    className="form-control"
                    placeholder="Enter Stock Number"
                    autoComplete="off"
                    value={formData.stockNumber}
                    onChange={handleInput}
                    required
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
                    placeholder="Enter Name"
                    autoComplete="off"
                    value={formData.title}
                    onChange={handleInput}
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
                    onChange={handleInput}
                    disabled
                  >
                    <option value="">-- Select Category --</option>
                    {category?.map((item) => (
                      <option key={item._id} value={item.id}>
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
                    onChange={handleInput}
                    disabled
                  >
                    <option value="">-- Select Sub Category --</option>
                    {filteredSubcategories?.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-5">2. Jewellery Specifications</p>

                {/* metal select */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="metalId" className="form-label">
                    Select Metals :
                  </label>
                  <select
                    name="metalId"
                    id="metalId"
                    className="form-select"
                    onChange={handleInput}
                  >
                    <option value="">-- Select Metals --</option>
                    {metals?.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                      </option>
                    ))}
                  </select>

                  {/* Show selected metals */}
                  {formData.metalId?.length > 0 && (
                    <div className="mt-2">
                      {formData.metalId.map((id) => {
                        const metalName = metals.find(
                          (m) => m.id.toString() === id
                        )?.name;
                        return (
                          <span
                            key={id}
                            className="badge bg-primary p-2 fs-6 me-2"
                          >
                            {metalName}
                            <button
                              type="button"
                              className="btn-close btn-close-white ms-2"
                              style={{ fontSize: "10px" }}
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  metalId: prev.metalId.filter(
                                    (mid) => mid !== id
                                  ),
                                  metalsData: Object.fromEntries(
                                    Object.entries(prev.metalsData).filter(
                                      ([key]) => key !== id
                                    )
                                  ),
                                }))
                              }
                            ></button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Gold Purity Select */}
                <div className="col-lg-6 col-md-6 col-12 mb-2">
                  <label htmlFor="goldPurityId" className="form-label">
                    Select Purity :
                  </label>
                  <select
                    name="goldPurityId"
                    id="goldPurityId"
                    className="form-select"
                    onChange={handleInput}
                  >
                    <option value="">-- Select Purity --</option>
                    {sortedGoldPurity?.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                      </option>
                    ))}
                  </select>

                  {/* Show selected goldPurity */}
                  {formData.goldPurityId?.length > 0 && (
                    <div className="mt-2">
                      {formData.goldPurityId.map((id) => {
                        const goldPurityName =
                          goldPurity.find((m) => m.id.toString() === id)
                            ?.name || id;
                        return (
                          <span
                            key={id}
                            className="badge bg-primary p-2 fs-6 me-2"
                          >
                            {goldPurityName}
                            {priceLoading[id] && (
                              <span className="ms-1 spinner-border spinner-border-sm" />
                            )}
                            <button
                              type="button"
                              className="btn-close btn-close-white ms-2"
                              style={{ fontSize: "10px" }}
                              onClick={() => {
                                setFormData((prev) => {
                                  const newPurityIds = prev.goldPurityId.filter(
                                    (n) => n !== id
                                  );
                                  const { [id]: _, ...restSelling } =
                                    prev.selling_price;
                                  const { [id]: __, ...restProfit } =
                                    prev.profit;
                                  const { [id]: ___, ...restGst } = prev.gst;
                                  const { [id]: ____, ...restGram } =
                                    prev.gold_gram;

                                  return {
                                    ...prev,
                                    goldPurityId: newPurityIds,
                                    selling_price: restSelling,
                                    profit: restProfit,
                                    gst: restGst,
                                    gold_gram: restGram,
                                  };
                                });
                                // Remove diamond array for this purity
                                setDiamondArrays((prev) => {
                                  const { [id]: _, ...rest } = prev;
                                  return rest;
                                });
                              }}
                            ></button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="mt-5">3. Pricing & Stock</p>
                <div className="col-12 mb-2">
                  <label htmlFor="price" className="form-label">
                    Enter Price According to Purity:
                  </label>

                  {/* Show selected goldPurity with price input */}
                  {formData.goldPurityId?.length > 0 && (
                    <div className="mt-2">
                      <div className="d-flex flex-wrap gap-2 mb-2">
                        {formData.goldPurityId.map((id) => {
                          const goldPurityName =
                            goldPurity.find(
                              (m) => m.id.toString() === id.toString()
                            )?.name || id;

                          const isActive = activeGoldPurityId === id;

                          return (
                            <span
                              key={id}
                              className={`badge p-2 fs-6 ${
                                isActive ? "bg-success" : "bg-primary"
                              }`}
                              style={{
                                cursor: "pointer",
                                minWidth: "50px",
                                textAlign: "center",
                              }}
                              onClick={() =>
                                setActiveGoldPurityId(isActive ? null : id)
                              }
                            >
                              {goldPurityName}
                            </span>
                          );
                        })}
                      </div>

                      {/* Inputs for active tab, full screen width */}
                      {activeGoldPurityId && (
                        <div className="row">
                          {/* Gold Price */}
                          <div className="col-lg-6 col-12">
                            <label className="form-label">Gold Price :</label>
                            <div className="input-group">
                              <input
                                type="text"
                                className="form-control mb-2"
                                placeholder="Enter gold price"
                                value={
                                  formData.selling_price?.[
                                    activeGoldPurityId
                                  ] || ""
                                }
                                readOnly={priceLoading[activeGoldPurityId]}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (/^\d*\.?\d*$/.test(value)) {
                                    setFormData((prev) => ({
                                      ...prev,
                                      selling_price: {
                                        ...prev.selling_price,
                                        [activeGoldPurityId]: value,
                                      },
                                    }));
                                  }
                                }}
                              />
                              {priceLoading[activeGoldPurityId] && (
                                <span className="input-group-text">
                                  <span className="spinner-border spinner-border-sm" />
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Gram */}
                          <div className="col-lg-6 col-12">
                            <label className="form-label">
                              Gram (Optional) :
                            </label>
                            <input
                              type="text"
                              className="form-control mb-3"
                              placeholder="Enter gram (e.g. 10.5)"
                              value={
                                formData.gold_gram?.[activeGoldPurityId] || "1"
                              }
                              onChange={(e) => {
                                const v = e.target.value;
                                if (/^\d*\.?\d*$/.test(v)) {
                                  setFormData((p) => {
                                    const updatedGram = {
                                      ...p.gold_gram,
                                      [activeGoldPurityId]: v,
                                    };
                                    return {
                                      ...p,
                                      gold_gram: updatedGram,
                                    };
                                  });
                                }
                              }}
                            />
                          </div>

                          {/* ---------- DIAMONDS SECTION ---------- */}
                          <div className="col-12 mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <label className="form-label mb-0">
                                Diamonds (Diamond Profit:{" "}
                                {diamondProfitPercentage}%):
                              </label>
                            </div>

                            {(diamondArrays[activeGoldPurityId] || []).map(
                              (diamond, diamondIndex) => {
                                const currentDiamonds =
                                  diamondArrays[activeGoldPurityId] || [];
                                const isFancy = isFancyDiamond(
                                  diamond.weightRange
                                );
                                const weightRangeData = diamondPriceData.find(
                                  (item) => item.weight === diamond.weightRange
                                );
                                const diamondAmount = weightRangeData
                                  ? (parseFloat(weightRangeData.amount) || 0) *
                                    (parseFloat(diamond.totalWeight) || 0)
                                  : 0;

                                return (
                                  <div
                                    key={diamond.id}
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
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-danger"
                                        onClick={() =>
                                          handleRemoveDiamond(
                                            activeGoldPurityId,
                                            diamondIndex
                                          )
                                        }
                                        disabled={currentDiamonds.length <= 1}
                                      >
                                        Remove Diamond
                                      </button>
                                    </div>

                                    <div className="row">
                                      {/* Diamond Weight/Carat - REQUIRED */}
                                      <div className="col-lg-2 col-md-6 col-12 mb-2">
                                        <label className="form-label required-field">
                                          Diamond Weight/Carat:
                                        </label>
                                        <select
                                          className={`form-select ${
                                            !diamond.weightRange
                                              ? "invalid-field"
                                              : ""
                                          }`}
                                          value={diamond.weightRange || ""}
                                          onChange={(e) =>
                                            handleDiamondFieldChange(
                                              activeGoldPurityId,
                                              diamondIndex,
                                              "weightRange",
                                              e.target.value
                                            )
                                          }
                                          required
                                        >
                                          <option value="">
                                            -- Select Weight --
                                          </option>
                                          {diamondPriceData.map((item, idx) => {
                                            const isThisFancy = isFancyDiamond(
                                              item.weight
                                            );
                                            return (
                                              <option
                                                key={idx}
                                                value={item.weight}
                                              >
                                                {item.weight}
                                                {isThisFancy ? " (Fancy)" : ""}
                                              </option>
                                            );
                                          })}
                                        </select>
                                        {!diamond.weightRange && (
                                          <div className="error-message">
                                            Diamond weight is required
                                          </div>
                                        )}
                                        {diamond.weightRange && (
                                          <small className="text-muted">
                                            Price: ₹
                                            {weightRangeData?.amount || 0} per
                                            carat
                                          </small>
                                        )}
                                      </div>

                                      {/* Diamond Shape - REQUIRED */}
                                      <div className="col-lg-2 col-md-6 col-12 mb-2">
                                        <label className="form-label required-field">
                                          Diamond Shape:
                                        </label>
                                        <select
                                          className={`form-select ${
                                            !diamond.shape
                                              ? "invalid-field"
                                              : ""
                                          }`}
                                          value={diamond.shape || ""}
                                          onChange={(e) =>
                                            handleDiamondFieldChange(
                                              activeGoldPurityId,
                                              diamondIndex,
                                              "shape",
                                              e.target.value
                                            )
                                          }
                                          disabled={
                                            !isFancy &&
                                            diamond.weightRange &&
                                            !isFancyDiamond(diamond.weightRange)
                                          }
                                          required
                                        >
                                          <option value="">
                                            -- Select Shape --
                                          </option>
                                          <option value="Round">Round</option>
                                          <option value="Princess">
                                            Princess
                                          </option>
                                          <option value="Emerald">
                                            Emerald
                                          </option>
                                          <option value="Asscher">
                                            Asscher
                                          </option>
                                          <option value="Cushion">
                                            Cushion
                                          </option>
                                          <option value="Radiant">
                                            Radiant
                                          </option>
                                          <option value="Oval">Oval</option>
                                          <option value="Pear">Pear</option>
                                          <option value="Marquise">
                                            Marquise
                                          </option>
                                          <option value="Heart">Heart</option>
                                        </select>
                                        {!diamond.shape && (
                                          <div className="error-message">
                                            Diamond shape is required
                                          </div>
                                        )}
                                        {!isFancy &&
                                          diamond.weightRange &&
                                          !isFancyDiamond(
                                            diamond.weightRange
                                          ) && (
                                            <small className="text-muted">
                                              Regular diamond - Round only
                                            </small>
                                          )}
                                        {isFancy && (
                                          <small className="text-muted">
                                            Fancy diamond - Select shape
                                          </small>
                                        )}
                                      </div>

                                      {/* Diamond Color - REQUIRED */}
                                      <div className="col-lg-2 col-md-6 col-12 mb-2">
                                        <label className="form-label required-field">
                                          Diamond Color:
                                        </label>

                                        {/* Dropdown */}
                                        <select
                                          className={`form-select ${
                                            !diamond.color
                                              ? "invalid-field"
                                              : ""
                                          }`}
                                          value=""
                                          onChange={(e) => {
                                            const selectedColor =
                                              e.target.value;
                                            if (!selectedColor) return;

                                            const currentColors =
                                              (diamond.color &&
                                                diamond.color.split(",")) ||
                                              [];

                                            if (
                                              !currentColors.includes(
                                                selectedColor
                                              )
                                            ) {
                                              const updatedColors = [
                                                ...currentColors,
                                                selectedColor,
                                              ];
                                              handleDiamondFieldChange(
                                                activeGoldPurityId,
                                                diamondIndex,
                                                "color",
                                                updatedColors.join(",")
                                              );
                                            }
                                          }}
                                        >
                                          <option value="">
                                            -- Select Color --
                                          </option>
                                          {[
                                            "D",
                                            "E",
                                            "F",
                                            "G",
                                            "H",
                                            "I",
                                            "J",
                                            "K",
                                            "L",
                                            "M",
                                          ].map((color) => (
                                            <option
                                              key={color}
                                              value={color}
                                              disabled={diamond.color
                                                ?.split(",")
                                                .includes(color)}
                                            >
                                              {color}
                                            </option>
                                          ))}
                                        </select>

                                        {/* Validation message */}
                                        {!diamond.color && (
                                          <div className="error-message">
                                            At least one color is required
                                          </div>
                                        )}

                                        {/* Chips */}
                                        <div className="d-flex flex-wrap gap-2 mt-2">
                                          {diamond.color
                                            ?.split(",")
                                            .filter(Boolean)
                                            .map((color) => (
                                              <span
                                                key={color}
                                                className="diamond-chip"
                                              >
                                                {color}
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const updatedColors =
                                                      diamond.color
                                                        .split(",")
                                                        .filter(
                                                          (c) => c !== color
                                                        )
                                                        .join(",");

                                                    handleDiamondFieldChange(
                                                      activeGoldPurityId,
                                                      diamondIndex,
                                                      "color",
                                                      updatedColors
                                                    );
                                                  }}
                                                >
                                                  ×
                                                </button>
                                              </span>
                                            ))}
                                        </div>
                                      </div>

                                      {/* Diamond Clarity - REQUIRED */}
                                      <div className="col-lg-2 col-md-6 col-12 mb-2">
                                        <label className="form-label required-field">
                                          Diamond Clarity:
                                        </label>

                                        {/* Dropdown */}
                                        <select
                                          className={`form-select ${
                                            !diamond.clarity
                                              ? "invalid-field"
                                              : ""
                                          }`}
                                          value=""
                                          onChange={(e) => {
                                            const selectedClarity =
                                              e.target.value;
                                            if (!selectedClarity) return;

                                            const currentClarities =
                                              (diamond.clarity &&
                                                diamond.clarity.split(",")) ||
                                              [];

                                            if (
                                              !currentClarities.includes(
                                                selectedClarity
                                              )
                                            ) {
                                              const updatedClarities = [
                                                ...currentClarities,
                                                selectedClarity,
                                              ];

                                              handleDiamondFieldChange(
                                                activeGoldPurityId,
                                                diamondIndex,
                                                "clarity",
                                                updatedClarities.join(",")
                                              );
                                            }
                                          }}
                                        >
                                          <option value="">
                                            -- Select Clarity --
                                          </option>
                                          {[
                                            "FL",
                                            "IF",
                                            "VVS1",
                                            "VVS2",
                                            "VS1",
                                            "VS2",
                                            "SI1",
                                            "SI2",
                                            "SI3",
                                          ].map((clarity) => (
                                            <option
                                              key={clarity}
                                              value={clarity}
                                              disabled={diamond.clarity
                                                ?.split(",")
                                                .includes(clarity)}
                                            >
                                              {clarity}
                                            </option>
                                          ))}
                                        </select>

                                        {/* Validation message */}
                                        {!diamond.clarity && (
                                          <div className="error-message">
                                            At least one clarity is required
                                          </div>
                                        )}

                                        {/* Chips */}
                                        <div className="d-flex flex-wrap gap-2 mt-2">
                                          {diamond.clarity
                                            ?.split(",")
                                            .filter(Boolean)
                                            .map((clarity) => (
                                              <span
                                                key={clarity}
                                                className="diamond-chip"
                                              >
                                                {clarity}
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const updatedClarities =
                                                      diamond.clarity
                                                        .split(",")
                                                        .filter(
                                                          (c) => c !== clarity
                                                        )
                                                        .join(",");

                                                    handleDiamondFieldChange(
                                                      activeGoldPurityId,
                                                      diamondIndex,
                                                      "clarity",
                                                      updatedClarities
                                                    );
                                                  }}
                                                >
                                                  ×
                                                </button>
                                              </span>
                                            ))}
                                        </div>
                                      </div>

                                      {/* Diamond Cut - REQUIRED */}
                                      <div className="col-lg-2 col-md-6 col-12 mb-2">
                                        <label className="form-label required-field">
                                          Diamond Cut:
                                        </label>
                                        <select
                                          className={`form-select ${
                                            !diamond.cut ? "invalid-field" : ""
                                          }`}
                                          value={diamond.cut || ""}
                                          onChange={(e) =>
                                            handleDiamondFieldChange(
                                              activeGoldPurityId,
                                              diamondIndex,
                                              "cut",
                                              e.target.value
                                            )
                                          }
                                          required
                                        >
                                          <option value="">
                                            -- Select Cut --
                                          </option>
                                          <option value="excellent">
                                            Excellent
                                          </option>
                                          <option value="verygood">
                                            Very Good
                                          </option>
                                          <option value="good">Good</option>
                                          <option value="fair">Fair</option>
                                          <option value="poor">Poor</option>
                                        </select>
                                        {!diamond.cut && (
                                          <div className="error-message">
                                            Diamond cut is required
                                          </div>
                                        )}
                                      </div>

                                      {/* Total Diamond Weight - REQUIRED */}
                                      <div className="col-lg-2 col-md-6 col-12 mb-2">
                                        <label className="form-label required-field">
                                          Total Diamond Weight:
                                        </label>
                                        <input
                                          type="number"
                                          className={`form-control ${
                                            !diamond.totalWeight ||
                                            parseFloat(diamond.totalWeight) <= 0
                                              ? "invalid-field"
                                              : ""
                                          }`}
                                          placeholder="Enter weight"
                                          step="0.01"
                                          min="0.01"
                                          value={diamond.totalWeight || ""}
                                          onChange={(e) =>
                                            handleDiamondFieldChange(
                                              activeGoldPurityId,
                                              diamondIndex,
                                              "totalWeight",
                                              e.target.value
                                            )
                                          }
                                          required
                                        />
                                        {(!diamond.totalWeight ||
                                          parseFloat(diamond.totalWeight) <=
                                            0) && (
                                          <div className="error-message">
                                            Valid diamond weight is required
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    {/* Summary of selected values */}
                                  </div>
                                );
                              }
                            )}

                            <button
                              type="button"
                              className="btn btn-primary mt-2"
                              onClick={() =>
                                handleAddDiamond(activeGoldPurityId)
                              }
                            >
                              + Add Diamond
                            </button>
                          </div>

                          <div className="col-12">
                            <label className="form-label">
                              Profit Percentage :
                            </label>
                            <input
                              type="text"
                              className="form-control mb-3"
                              placeholder="Enter profit percentage"
                              value={
                                formData.profit?.[activeGoldPurityId] || ""
                              }
                              onChange={(e) => {
                                const v = e.target.value;
                                if (/^\d*\.?\d*$/.test(v)) {
                                  setFormData((p) => ({
                                    ...p,
                                    profit: {
                                      ...p.profit,
                                      [activeGoldPurityId]: v,
                                    },
                                  }));
                                }
                              }}
                            />
                          </div>

                          {/* ---------- CALCULATIONS ---------- */}
                          <div className="col-12 mt-3">
                            {(() => {
                              const selling = parseFloat(
                                formData.selling_price?.[activeGoldPurityId] ||
                                  0
                              );
                              const gram = parseFloat(
                                formData.gold_gram?.[activeGoldPurityId] || 1
                              );
                              const profitPct = parseFloat(
                                formData.profit?.[activeGoldPurityId] || 0
                              );

                              // Calculate total diamond amount from all diamonds
                              const diamonds =
                                diamondArrays[activeGoldPurityId] || [];
                              let totalDiamondAmount = 0;
                              let totalDiamondWeight = 0;

                              diamonds.forEach((diamond) => {
                                const weightRangeData = diamondPriceData.find(
                                  (item) => item.weight === diamond.weightRange
                                );
                                if (weightRangeData && diamond.totalWeight) {
                                  const amountPerCarat =
                                    parseFloat(weightRangeData.amount) || 0;
                                  const diamondWeight =
                                    parseFloat(diamond.totalWeight) || 0;
                                  totalDiamondAmount +=
                                    amountPerCarat * diamondWeight;
                                  totalDiamondWeight += diamondWeight;
                                }
                              });

                              const goldAmount = selling * gram;

                              // Apply diamond profit percentage to diamond amount
                              const diamondProfit =
                                (totalDiamondAmount * diamondProfitPercentage) /
                                100;
                              const diamondAmountWithProfit =
                                totalDiamondAmount + diamondProfit;

                              const netProductAmount =
                                goldAmount + diamondAmountWithProfit;
                              const profitAmount =
                                (netProductAmount * profitPct) / 100;
                              const finalTotal =
                                netProductAmount + profitAmount;

                              return (
                                <>
                                  <div className="">
                                    <div className="card-body">
                                      {/* Gold Amount */}
                                      <h5 className="d-flex justify-content-between mb-3">
                                        <div>
                                          <strong>
                                            Gold Amount (Gold Price × Gram) :
                                          </strong>
                                        </div>
                                        <strong>
                                          ₹{goldAmount.toFixed(2)}
                                        </strong>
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
                                            Profit Percentage ({profitPct}%) :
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
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <p className="mt-5">4. Product Images & Media</p>

                <div className="col-12 mb-2">
                  <label htmlFor="images" className="form-label">
                    Enter Image and Video According to Metal:
                  </label>

                  {/* Show ALL metals with their media */}
                  {formData.metalId?.length > 0 && (
                    <div className="mt-2">
                      {/* Tabs for all metals */}
                      <div className="d-flex flex-wrap gap-2 mb-4">
                        {formData.metalId.map((id) => {
                          const metalName =
                            metals.find(
                              (m) => m.id.toString() === id.toString()
                            )?.name || id;
                          const isActive = activemetalId === id;

                          return (
                            <button
                              key={id}
                              type="button"
                              className={`btn p-2 fs-6 ${
                                isActive ? "btn-success" : "btn-primary"
                              }`}
                              style={{ minWidth: "60px" }}
                              onClick={() =>
                                setActivemetalId(isActive ? null : id)
                              }
                            >
                              {metalName}
                            </button>
                          );
                        })}
                      </div>

                      {/* Render media inputs for currently active metal */}
                      {activemetalId && (
                        <div className="row">
                          {/* Image Upload */}
                          <div className="col-lg-6 col-md-6 col-12 mb-2">
                            <label htmlFor="image" className="form-label">
                              Images for{" "}
                              {metals.find(
                                (m) => m.id.toString() === activemetalId
                              )?.name || activemetalId}
                              :
                            </label>
                            <input
                              type="file"
                              name="images"
                              id="images"
                              className="form-control"
                              onChange={handleChange}
                              accept="image/jpeg,image/jpg,image/png,image/gif"
                              multiple
                            />

                            {previewsByMetal[activemetalId]?.images?.length >
                              0 && (
                              <div className="d-flex flex-wrap gap-2 mt-2">
                                {previewsByMetal[activemetalId].images.map(
                                  (src, idx) => (
                                    <div
                                      key={idx}
                                      className="position-relative"
                                    >
                                      <img
                                        src={src}
                                        alt={`Preview ${idx + 1}`}
                                        className="img-thumbnail img-fluid"
                                        style={{
                                          width: 80,
                                          height: 80,
                                          objectFit: "cover",
                                        }}
                                      />
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-danger position-absolute top-0 end-0"
                                        onClick={() =>
                                          handleRemoveImage(activemetalId, idx)
                                        }
                                        style={{
                                          borderRadius: "50%",
                                          width: "20px",
                                          height: "20px",
                                          padding: 0,
                                          lineHeight: "15px",
                                          textAlign: "center",
                                        }}
                                      >
                                        ×
                                      </button>
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                          </div>

                          {/* Video Upload */}
                          <div className="col-lg-6 col-md-6 col-12 mb-2">
                            <label htmlFor="video" className="form-label">
                              Upload Video for{" "}
                              {metals.find(
                                (m) => m.id.toString() === activemetalId
                              )?.name || activemetalId}{" "}
                              (Optional):
                            </label>
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/ogg"
                              id="video"
                              className="form-control"
                              onChange={handleVideoChange}
                            />

                            {previewsByMetal[activemetalId]?.videoPreview && (
                              <div
                                className="mt-3 position-relative"
                                style={{ width: "320px" }}
                              >
                                <video
                                  width="320"
                                  height="180"
                                  controls
                                  src={
                                    previewsByMetal[activemetalId].videoPreview
                                  }
                                  className="rounded border"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveVideo(activemetalId)
                                  }
                                  className="btn btn-sm btn-danger position-absolute top-0 end-0"
                                  style={{
                                    borderRadius: "50%",
                                    width: "24px",
                                    height: "24px",
                                    padding: 0,
                                    lineHeight: "20px",
                                    textAlign: "center",
                                  }}
                                >
                                  ×
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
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
                    placeholder="Enter Short Description "
                    autoComplete="off"
                    value={formData.shortDescription}
                    onChange={handleInput}
                  />
                </div>

                {/* Description */}
                <div className="col-12 mb-2">
                  <label htmlFor="description" className="form-label">
                    Description (Optional) :
                  </label>
                  <Editor
                    value={formData.description}
                    onTextChange={(e) =>
                      setFormData({ ...formData, description: e.htmlValue })
                    }
                    style={{ height: "320px" }}
                  />
                </div>

                {/* Product Materials */}
                <div className="col-12 mb-2 d-flex flex-column">
                  <label className="form-label">
                    Product Materials (Optional) :
                  </label>
                  {formData.productMaterials.map((item, index) => (
                    <div
                      key={index}
                      className="d-flex gap-2 mb-2 align-items-center"
                    >
                      <input
                        type="text"
                        placeholder="Name"
                        className="form-control"
                        value={item.name}
                        onChange={(e) =>
                          handleMaterialChange(index, "name", e.target.value)
                        }
                      />
                      <input
                        type="text"
                        placeholder="Value"
                        className="form-control"
                        value={item.value}
                        onChange={(e) =>
                          handleMaterialChange(index, "value", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => removeMaterial(index)}
                      >
                        Clear
                      </button>
                    </div>
                  ))}

                  <div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={addMaterial}
                    >
                      Add New
                    </button>
                  </div>
                </div>

                <p className="mt-5">6. Additional Information</p>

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
                    placeholder="Enter Estimated Time "
                    autoComplete="off"
                    value={formData.estimatedTime}
                    onChange={handleInput}
                    required
                  />
                </div>

                {/* Top Seller Boolean */}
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
                        id="topSellingTrue"
                        value="1"
                        checked={formData.topSelling === 1}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, topSelling: 1 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="topSellingTrue"
                      >
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="topSelling"
                        id="topSellingFalse"
                        value="0"
                        checked={formData.topSelling === 0}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, topSelling: 0 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="topSellingFalse"
                      >
                        No
                      </label>
                    </div>
                  </div>
                </div>

                {/* discounted Boolean */}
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
                        id="discountedTrue"
                        value="1"
                        checked={formData.discounted === 1}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, discounted: 1 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="discountedTrue"
                      >
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="discounted"
                        id="discountedFalse"
                        value="0"
                        checked={formData.discounted === 0}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, discounted: 0 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="discountedFalse"
                      >
                        No
                      </label>
                    </div>
                  </div>
                </div>

                {/* readyToShip Boolean */}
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
                        id="readyToShipTrue"
                        value="1"
                        checked={formData.readyToShip === 1}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, readyToShip: 1 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="readyToShipTrue"
                      >
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="readyToShip"
                        id="readyToShipFalse"
                        value="0"
                        checked={formData.readyToShip === 0}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, readyToShip: 0 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="readyToShipFalse"
                      >
                        No
                      </label>
                    </div>
                  </div>
                </div>

                {/* newArrival Boolean */}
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
                        id="newArrivalTrue"
                        value="1"
                        checked={formData.newArrival === 1}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, newArrival: 1 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="newArrivalTrue"
                      >
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="newArrival"
                        id="newArrivalFalse"
                        value="0"
                        checked={formData.newArrival === 0}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, newArrival: 0 }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor="newArrivalFalse"
                      >
                        No
                      </label>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <div className="text-end mt-3">
                  <button
                    type="submit"
                    className={`submit-btn ${loading ? "btn-loading" : ""}`}
                    disabled={loading}
                  >
                    {loading && loaders.small}
                    {loading ? "Updating..." : "Update"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default ProductsEdit;
