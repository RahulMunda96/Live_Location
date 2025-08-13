const express = require("express");
const router = express.Router();
const Team = require("../models/Teams");

// @desc Get all teams
// @route GET /api/teams
router.get("/", async (req, res) => {
  try {
    const teams = await Team.find();
    res.json(teams);
  } catch (err) {
    console.error("❌ Error fetching teams:", err);
    res.status(500).json({ error: "Failed to fetch teams" });
  }
});

// @desc Create a new team
// @route POST /api/teams
router.post("/", async (req, res) => {
  try {
    console.log("📦 Incoming request body:", req.body);

    // Handle missing body or wrong content-type
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "Invalid or missing request body" });
    }

    const { name, status, members } = req.body;

    if (!name || !status || !Array.isArray(members)) {
      return res.status(400).json({
        error: "Team 'name', 'status', and 'members' array are required"
      });
    }

    const newTeam = new Team({ name, status, members });
    const savedTeam = await newTeam.save();

    res.status(201).json(savedTeam);
  } catch (err) {
    console.error("❌ Error creating team:", err);
    res.status(500).json({ error: "Failed to create team" });
  }
});

// @desc Update a team
// @route PUT /api/teams/:id
router.put("/:id", async (req, res) => {
  try {
    const { name, status, members } = req.body;

    if (!name || !status || !Array.isArray(members)) {
      return res.status(400).json({
        error: "Team 'name', 'status', and 'members' array are required"
      });
    }

    const updatedTeam = await Team.findByIdAndUpdate(
      req.params.id,
      { name, status, members },
      { new: true }
    );

    if (!updatedTeam) {
      return res.status(404).json({ error: "Team not found" });
    }

    res.json(updatedTeam);
  } catch (err) {
    console.error("❌ Error updating team:", err);
    res.status(500).json({ error: "Failed to update team" });
  }
});

// @desc Delete a team
// @route DELETE /api/teams/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Team.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Team not found" });
    }

    res.json({ message: "✅ Team deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting team:", err);
    res.status(500).json({ error: "Failed to delete team" });
  }
});

module.exports = router;
