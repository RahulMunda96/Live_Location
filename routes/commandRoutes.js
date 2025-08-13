const express = require("express");
const router = express.Router();
const Command = require("../models/command")

// Create and broadcast a command
router.post("/", async (req, res) => {
  const { senderId, targetType, targetId, message } = req.body;
  const io = req.app.get("io");

  try {
    const command = await Command.create({
      senderId,
      targetType,
      targetId,
      message,
      timestamp: new Date(),
      acknowledged: false
    });

    // Emit based on target
    if (targetType === "all") {
      io.emit("receiveCommand", command);
    } else {
      io.to(targetId).emit("receiveCommand", command);
    }

    res.status(201).json(command);
  } catch (err) {
    res.status(500).json({ error: "Failed to send command" });
  }
});


router.post("/acknowledge/:id", async (req, res) => {
  try {
    const cmd = await Command.findByIdAndUpdate(
      req.params.id,
      { acknowledged: true, acknowledgedAt: new Date() },
      { new: true }
    );
    res.json(cmd);
  } catch (err) {
    res.status(500).json({ error: "Acknowledgement failed" });
  }
});
router.get("/", async (req, res) => {
  try {
    const commands = await Command.find().sort({ timestamp: -1 }); // latest first
    res.json(commands);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch command logs" });
  }
});
module.exports = router;
