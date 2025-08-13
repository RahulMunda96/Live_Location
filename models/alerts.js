const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  soldierId: {
    type: String, // can be socketId or a user ID
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "high",
  },
  status: {
    type: String,
    enum: ["sent", "acknowledged"],
    default: "sent",
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("alerts", alertSchema);
