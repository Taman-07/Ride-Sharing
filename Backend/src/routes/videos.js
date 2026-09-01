const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const s3 = require("../config/s3");
const Video = require("../models/video");
const auth = require("../middelware/auth");

// Route 1: Generate a presigned URL for direct S3 upload
router.post("/get-upload-url", auth, async (req, res) => {
  try {
    const { fileName, fileType, folder } = req.body;

    if (!fileName || !fileType || !folder) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const key = `${folder}/${uuidv4()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

    const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    res.status(200).json({ uploadUrl, fileUrl, key });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate upload URL" });
  }
});

// Route 2: Save video metadata after S3 upload succeeds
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

// Route: Get all videos uploaded by the logged-in user
router.get("/my-videos", auth, async (req, res) => {
  try {
    const videos = await Video.find({ uploadedBy: req.user._id }).sort({
      createdAt: -1, // most recent first
    });
    res.status(200).json(videos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch videos" });
  }
});

module.exports = router;