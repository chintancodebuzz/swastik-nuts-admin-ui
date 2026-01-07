import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import left from "../../assets/Images/lefticon.png";
import { loaders } from "../../componet/loader/Loader";
import { authorizationHeadersImage, Axios } from "../../componet/helper/Axios";
import { apiendpoints } from "../../componet/constants/apiroutes";

const VideoPreview = ({ file }) => {
  const [videoURL, setVideoURL] = useState(null);

  useEffect(() => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    setVideoURL(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!file) return null;

  return (
    <div className="mb-3 mt-3">
      <video
        key={videoURL}
        controls
        className="img-thumbnail img-fluid"
        style={{
          maxWidth: "300px",
          maxHeight: "300px",
          backgroundColor: "#000",
        }}
      >
        <source src={videoURL} type={file.type} />
      </video>

      <div className="mt-2 text-muted small">
        <p className="mb-1">File: {file.name}</p>
        <p className="mb-1">
          Size: {(file.size / (1024 * 1024)).toFixed(2)} MB
        </p>
        <p className="mb-0">Type: {file.type}</p>
      </div>
    </div>
  );
};

const AddG9Reels = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    reels: null,
    redirectUrl: "",
  });

  const handleChange = (e) => {
    const { files } = e.target;

    if (!files || !files[0]) return;

    const file = files[0];

    const validTypes = [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/webm",
      "video/x-matroska",
      "video/3gpp",
    ];

    if (!validTypes.includes(file.type)) {
      toast.error(
        "Please upload a valid video file (MP4, MOV, AVI, WEBM, MKV, 3GP)"
      );
      e.target.value = "";
      return;
    }

    setFormData((p) => ({ ...p, reels: file }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const validateInstagramUrl = (url) => {
    if (!url) return true; // optional field

    let candidate = url.trim();
    if (!/^https?:\/\//i.test(candidate)) {
      candidate = `https://${candidate}`;
    }

    try {
      const parsed = new URL(candidate);
      return parsed.hostname.toLowerCase().includes("instagram.com");
    } catch (e) {
      return false;
    }
  };

  const handleRemoveVideo = () => {
    setFormData((p) => ({ ...p, reels: null }));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.reels) {
      toast.error("Please select a video file");
      return;
    }

    if (!validateInstagramUrl(formData.redirectUrl)) {
      toast.error("Please enter a valid Instagram URL (instagram.com)");
      return;
    }

    setLoading(true);

    try {
      const form = new FormData();
      form.append("reels", formData.reels);
      // send redirectUrl as string (empty string if not provided)
      form.append("redirectUrl", formData.redirectUrl ? formData.redirectUrl : "");

      const res = await Axios.post(
        apiendpoints.addReels,
        form,
        authorizationHeadersImage()
      );

      if (res.data?.status) {
        toast.success(res.data?.message || "Uploaded successfully");

        setFormData({ reels: null, redirectUrl: "" });
        if (fileInputRef.current) fileInputRef.current.value = "";

        navigate("/admin/g9-reels");
      } else {
        toast.error(res.data?.message || "Failed to upload reel");
      }
    } catch (err) {
      console.error("Upload error:", err);

      if (err.response) {
        toast.error(err.response?.data?.message || "Upload failed");
      } else if (err.request) {
        toast.error("No response from server. Please check your connection.");
      } else {
        toast.error("Failed to upload reel. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="categorylist-section mt-4 mt-lg-4 mt-xl-5">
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
                <div>Add Reel</div>
              </h2>
            </div>

            <form className="row g-3 gx-4 mt-3" onSubmit={handleSubmit}>
              <div className="col-6 mb-3 position-relative">
                <label htmlFor="reels" className="form-label">
                  Reel Video: *
                </label>

                <div className="position-relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    name="reels"
                    id="reels"
                    className="form-control pe-5"
                    onChange={handleChange}
                    required
                    accept="video/*,.mkv,.3gp"
                  />

                  {formData.reels && (
                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="btn btn-danger btn-sm position-absolute"
                      style={{
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        padding: "2px 8px",
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="form-text">
                  Supported formats: MP4, MOV, AVI, WEBM, MKV, 3GP (Max 10MB)
                </div>

                {formData.reels && <VideoPreview file={formData.reels} />}
              </div>

              <div className="col-6 mb-3">
                <label htmlFor="redirectUrl" className="form-label">
                  Instagram URL
                </label>
                <input
                  type="url"
                  id="redirectUrl"
                  name="redirectUrl"
                  className="form-control"
                  placeholder="https://www.instagram.com/..."
                  value={formData.redirectUrl}
                  onChange={handleInputChange}
                />
                <div className="form-text">
                  Optional — provide the Instagram post or reel URL.
                </div>
              </div>

              <div className="text-end">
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
      </section>
    </>
  );
};

export default AddG9Reels;
