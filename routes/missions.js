// routes/missions.js
const express = require("express");
const router = express.Router();
const multer  = require("multer");
const Mission = require("../models/Mission"); // Your Mongoose model
const path = require("path");
const fs = require("fs");

// Setup Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "./uploads/briefs";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// GET all missions
router.get("/", async (req, res) => {
  const missions = await Mission.find();
  res.json(missions);
});

// POST new mission
router.post("/", upload.single("brief"), async (req, res) => {
  const { name, location, teams, modelURL } = req.body;

  const mission = new Mission({
    name,
    location,
    teams: JSON.parse(teams),
    modelURL,
    briefURL: req.file ? `/uploads/briefs/${req.file.filename}` : null,
  });

  await mission.save();
  res.json(mission);
});

// PUT update mission
router.put("/:id", upload.single("brief"), async (req, res) => {
  const { name, location, teams, modelURL } = req.body;

  const updateData = {
    name,
    location,
    teams: JSON.parse(teams),
    modelURL,
  };

  if (req.file) {
    updateData.briefURL = `/uploads/briefs/${req.file.filename}`;
  }

  const updated = await Mission.findByIdAndUpdate(req.params.id, updateData, { new: true });
  res.json(updated);
});

// DELETE mission
router.delete("/:id", async (req, res) => {
  await Mission.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
