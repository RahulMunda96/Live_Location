const mongoose = require("mongoose");

const missionSchema = new mongoose.Schema({
  name: String,
  location: String,
  modelURL: String,
  teams: [String],
  briefURL: String, // optional: file path to PDF/DOCX
});

module.exports = mongoose.model("Mission", missionSchema);
