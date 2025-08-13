const express = require("express");
const router = express.Router();
const Alert = require("../models/alerts");
const Soldier = require("../models/Soldier");

// @desc Get all alerts
// @route GET /api/alerts
router.get("/", async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ timestamp: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
});

// @desc Send an alert to a soldier
// @route POST /api/alerts/send
router.post("/send", async (req, res) => {
  const { soldierId, message, priority = "high" } = req.body;

  if (!soldierId || !message) {
    return res.status(400).json({ error: "Soldier ID and message are required" });
  }

  try {
    const newAlert = new Alert({
      soldierId,
      message,
      priority,
      status: "sent",
      timestamp: new Date(),
    });

    const savedAlert = await newAlert.save();

    // Emit to that soldier’s room (socket.id)
    req.app.get("io").to(soldierId).emit("receiveAlert", savedAlert);

    res.status(201).json(savedAlert);
  } catch (err) {
    console.error("Error sending alert:", err);
    res.status(500).json({ error: "Failed to send alert" });
  }
});

// @desc Send alert to an entire team
// @route POST /api/alerts/sendToTeam
router.post("/sendToTeam", async (req, res) => {
  const { teamName, message, priority = "high" } = req.body;

  if (!teamName || !message) {
    return res.status(400).json({ error: "Team name and message are required" });
  }

  try {
    const members = await Soldier.find({ team: teamName });

    const alerts = await Promise.all(
      members.map(async (soldier) => {
        const alert = new Alert({
          soldierId: soldier.socketId,
          message,
          priority,
          status: "sent",
          timestamp: new Date(),
        });
        const saved = await alert.save();
        req.app.get("io").to(soldier.socketId).emit("receiveAlert", saved);
        return saved;
      })
    );

    res.status(201).json({ message: `Alerts sent to team ${teamName}`, alerts });
  } catch (err) {
    console.error("Error sending team alerts:", err);
    res.status(500).json({ error: "Failed to send team alerts" });
  }
});

// @desc Acknowledge an alert
// @route POST /api/alerts/acknowledge
router.post("/acknowledge", async (req, res) => {
  const { alertId } = req.body;

  if (!alertId) {
    return res.status(400).json({ error: "Alert ID is required" });
  }

  try {
    const updated = await Alert.findByIdAndUpdate(
      alertId,
      { status: "acknowledged" },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    console.error("Error acknowledging alert:", err);
    res.status(500).json({ error: "Failed to acknowledge alert" });
  }
});

module.exports = router;
