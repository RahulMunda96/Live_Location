const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, default: "Standby" },
  members: [String],
  location: {
    lat: Number,
    lng: Number
  }
});

module.exports = mongoose.model("Teams", teamSchema);
