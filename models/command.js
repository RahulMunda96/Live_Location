const mongoose = require("mongoose");

const CommandSchema = new mongoose.Schema({
  senderId: String,
  targetType: String, // soldier, team, or all
  targetId: String,
  message: String,
  timestamp: Date,
  acknowledged: Boolean,
  acknowledgedAt: Date,
});

module.exports = mongoose.model("Command", CommandSchema);
