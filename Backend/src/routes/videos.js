const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const Video = require("../models/video");
const auth = require("../middelware/auth");

// Route 1: Fake "presigned URL" — no S3 yet, just enough to test the flow
router.post("/get-upload-url", auth, async (req, res) => {
  try {
    const { fileName, fileType, folder } = req.body;
    if (!fileName || !fileType || !folder) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const key = `${folder}/${uuidv4()}-${fileName}`;

    // No AWS call — just sending back fake data shaped like the real response
    res.status(200).json({
      uploadUrl: `http://localhost:7777/fake-upload/${key}`,
      fileUrl: `https://via.placeholder.com/400x225?text=${encodeURIComponent(fileName)}`,
      key,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate upload URL" });
  }
});

// Route 2: Save video metadata after upload
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, category, tags, videoUrl, thumbnailUrl } = req.body;
    if (!title || !description || !category || !videoUrl) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const video = await Video.create({
      title,
      description,
      category,
      tags,
      videoUrl,
      thumbnailUrl,
      uploadedBy: req.user._id,
    });
    res.status(201).json(video);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save video" });
  }
});

module.exports = router;