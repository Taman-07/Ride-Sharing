import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const UploadVideo = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
  });

  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleThumbnailFile = (file) => {
    setThumbnailFile(file);
    if (file) setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    setDragOver(null);

    const file = e.dataTransfer.files[0];
    if (!file) return;

    if (type === "video") setVideoFile(file);
    else handleThumbnailFile(file);
  };

  const getUploadUrl = async (file, folder) => {
    const response = await axios.post(
      "http://localhost:7777/api/videos/get-upload-url",
      {
        fileName: file.name,
        fileType: file.type,
        folder,
      },
      { withCredentials: true }
    );

    return response.data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!videoFile) {
      showToast("error", "Please select a video file");
      return;
    }

    setIsUploading(true);

    try {
      const videoUpload = await getUploadUrl(videoFile, "videos");

      await axios.put(videoUpload.uploadUrl, videoFile, {
        headers: { "Content-Type": videoFile.type },
      });

      let thumbnailFileUrl = "";

      if (thumbnailFile) {
        const thumbUpload = await getUploadUrl(thumbnailFile, "thumbnails");

        await axios.put(thumbUpload.uploadUrl, thumbnailFile, {
          headers: { "Content-Type": thumbnailFile.type },
        });

        thumbnailFileUrl = thumbUpload.fileUrl;
      }

      await axios.post(
        "http://localhost:7777/api/videos",
        {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          tags: formData.tags.split(",").map((tag) => tag.trim()),
          videoUrl: videoUpload.fileUrl,
          thumbnailUrl: thumbnailFileUrl,
        },
        { withCredentials: true }
      );

      showToast("success", "Video uploaded successfully!");

      // Reset form
      setFormData({
        title: "",
        description: "",
        category: "",
        tags: "",
      });

      setVideoFile(null);
      setThumbnailFile(null);
      setThumbnailPreview(null);

      // Redirect to profile after a short delay so the user sees the toast
      setTimeout(() => {
        navigate("/profile");
      }, 1000);
    } catch (error) {
      console.error(error);
      showToast("error", "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const inputClasses =
    "w-full rounded-xl bg-[#15151D] border border-[#2A2A35] px-4 py-3.5 text-white placeholder-[#6B6B78] focus:outline-none focus:border-[#FF1F3D] transition-colors";

  const labelClasses = "text-sm text-[#B0B0BC] mb-2 block";

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center px-4 py-12 relative">
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl border shadow-lg animate-[slideIn_0.3s_ease-out] ${
            toast.type === "success"
              ? "bg-[#0F1A14] border-[#1F4D33] text-[#4ADE80]"
              : "bg-[#1A0F10] border-[#4D1F26] text-[#FF1F3D]"
          }`}
        >
          {toast.type === "success" ? (
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          )}

          <span className="text-sm font-medium text-white">
            {toast.message}
          </span>
        </div>
      )}

      <div className="w-full max-w-xl bg-[#0F0F14] border border-[#1E1E28] rounded-3xl p-10">
        <p className="text-xs font-bold tracking-wider text-[#FF1F3D] mb-2">
          SHARE YOUR STORY
        </p>

        <h1 className="text-3xl font-bold text-white mb-2">
          Upload a video.
        </h1>

        <p className="text-[#8A8A96] mb-8">
          Add the details and files, and it's live for the world to watch.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={labelClasses}>Title</label>

            <input
              type="text"
              name="title"
              placeholder="Give your video a title"
              value={formData.title}
              onChange={handleChange}
              required
              className={inputClasses}
            />
          </div>

          <div>
            <label className={labelClasses}>Description</label>

            <textarea
              name="description"
              placeholder="What's this video about?"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              className={`${inputClasses} resize-none`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className={inputClasses}
              >
                <option value="">Select category</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Education">Education</option>
                <option value="Technology">Technology</option>
                <option value="Sports">Sports</option>
                <option value="Gaming">Gaming</option>
                <option value="Music">Music</option>
                <option value="Travel">Travel</option>
              </select>
            </div>

            <div>
              <label className={labelClasses}>Tags</label>

              <input
                type="text"
                name="tags"
                placeholder="travel, india, mountains"
                value={formData.tags}
                onChange={handleChange}
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Video file</label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver("video");
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => handleDrop(e, "video")}
              className={`rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                dragOver === "video"
                  ? "border-[#FF1F3D] bg-[#FF1F3D0D]"
                  : "border-[#2A2A35] bg-[#15151D]"
              }`}
            >
              {videoFile ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white truncate">
                    {videoFile.name}
                  </span>

                  <button
                    type="button"
                    onClick={() => setVideoFile(null)}
                    className="text-xs text-[#FF1F3D] font-semibold ml-3 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <span className="text-sm text-[#8A8A96]">
                    Drag & drop, or{" "}
                    <span className="text-[#FF1F3D] font-semibold">
                      browse
                    </span>
                  </span>

                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className={labelClasses}>Thumbnail</label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver("thumbnail");
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => handleDrop(e, "thumbnail")}
              className={`rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                dragOver === "thumbnail"
                  ? "border-[#FF1F3D] bg-[#FF1F3D0D]"
                  : "border-[#2A2A35] bg-[#15151D]"
              }`}
            >
              {thumbnailPreview ? (
                <div className="flex items-center gap-3">
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                    className="w-16 h-10 object-cover rounded-md border border-[#2A2A35]"
                  />

                  <span className="text-sm text-white truncate flex-1 text-left">
                    {thumbnailFile.name}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setThumbnailFile(null);
                      setThumbnailPreview(null);
                    }}
                    className="text-xs text-[#FF1F3D] font-semibold shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <span className="text-sm text-[#8A8A96]">
                    Drag & drop, or{" "}
                    <span className="text-[#FF1F3D] font-semibold">
                      browse
                    </span>{" "}
                    (optional)
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleThumbnailFile(e.target.files[0])
                    }
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex gap-4 mt-2">
            <button
              type="submit"
              disabled={isUploading}
              className="flex-1 bg-[#FF1F3D] hover:bg-[#E0102C] disabled:bg-[#7A1420] disabled:cursor-not-allowed text-white font-bold rounded-xl py-3.5 transition-colors flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Video"
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="flex-1 bg-[#FF1F3D] hover:bg-[#E0102C] text-white font-bold rounded-xl py-3.5 transition-colors"
            >
              Go to Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadVideo;
