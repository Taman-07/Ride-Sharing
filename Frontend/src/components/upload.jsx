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
  const response = await axios.post("http://localhost:7777/api/videos/get-upload-url", {
    fileName: file.name,
    fileType: file.type,
    folder,},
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
    await axios.post("http://localhost:7777/api/videos", {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      tags: formData.tags.split(",").map((tag) => tag.trim()),
      videoUrl: videoUpload.fileUrl,
      thumbnailUrl: thumbnailFileUrl,
    },
  { withCredentials: true });

    alert("Video uploaded successfully!");
  } catch (error) {
    console.error(error);
    alert("Upload failed");
  }
};
  return (
  <div>
    <h1>Upload Video</h1>

    <form onSubmit={handleSubmit}>
      <div>
        <label>Title</label>
        <input
          type="text"
          name="title"
          placeholder="Enter video title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label>Description</label>
        <textarea
          name="description"
          placeholder="Enter video description"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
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
        <label>Tags</label>
        <input
          type="text"
          name="tags"
          placeholder="travel, india, mountains"
          value={formData.tags}
          onChange={handleChange}
        />
      </div>
      <div>
  <label>Video</label>
  <input
    type="file"
    accept="video/*"
    onChange={(e) => setVideoFile(e.target.files[0])}
    required
  />
</div>

<div>
  <label>Thumbnail</label>
  <input
    type="file"
    accept="image/*"
    onChange={(e) => setThumbnailFile(e.target.files[0])}
  />
    </div>
    <button type="submit">Upload Video</button>
    </form> 
  </div>
);
};

export default UploadVideo;