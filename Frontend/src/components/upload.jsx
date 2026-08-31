import { useState } from "react";
import axios from "axios";

const UploadVideo = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
  });

  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

    return response.data; // { uploadUrl, fileUrl, key }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!videoFile) {
      alert("Please select a video file");
      return;
    }

    try {
      // 1. Get presigned URL for the video
      const videoUpload = await getUploadUrl(videoFile, "videos");

      // 2. Upload the video directly to S3
      await axios.put(videoUpload.uploadUrl, videoFile, {
        headers: { "Content-Type": videoFile.type },
      });

      // 3. Same for thumbnail, only if one was selected
      let thumbnailFileUrl = "";
      if (thumbnailFile) {
        const thumbUpload = await getUploadUrl(thumbnailFile, "thumbnails");
        await axios.put(thumbUpload.uploadUrl, thumbnailFile, {
          headers: { "Content-Type": thumbnailFile.type },
        });
        thumbnailFileUrl = thumbUpload.fileUrl;
      }

      // 4. Save metadata to MongoDB via Express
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

      alert("Video uploaded successfully!");
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    }
  };

  const inputClasses =
    "w-full rounded-xl bg-[#15151D] border border-[#2A2A35] px-4 py-3 text-white placeholder-[#6B6B78] focus:outline-none focus:border-[#FF1F3D] transition-colors";

  const labelClasses = "block text-sm text-[#B0B0BC] mb-2";

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl bg-[#0F0F14] border border-[#1E1E28] rounded-3xl p-10">
        <p className="text-xs font-bold tracking-wider text-[#FF1F3D] mb-2">
          SHARE YOUR STORY
        </p>
        <h1 className="text-3xl font-bold text-white mb-2">Upload a video.</h1>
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
              rows={4}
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

          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <label className={labelClasses}>Video file</label>
              <div className="rounded-xl bg-[#15151D] border border-[#2A2A35] px-4 py-3">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files[0])}
                  required
                  className="w-full text-sm text-[#8A8A96] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#FF1F3D] file:text-white file:text-sm file:font-semibold file:cursor-pointer hover:file:bg-[#E0102C]"
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Thumbnail</label>
              <div className="rounded-xl bg-[#15151D] border border-[#2A2A35] px-4 py-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setThumbnailFile(e.target.files[0])}
                  className="w-full text-sm text-[#8A8A96] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#2A2A35] file:text-white file:text-sm file:font-semibold file:cursor-pointer hover:file:bg-[#33333F]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#FF1F3D] hover:bg-[#E0102C] text-white font-bold rounded-xl py-3.5 mt-2 transition-colors"
          >
            Upload Video
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadVideo;
