const mongoose = require("mongoose");

const soldierSchema = new mongoose.Schema({
  socketId: String,
  name: String,
  status: String,
  pos: [Number],
  color: String,
  team:String,
});

module.exports = mongoose.model("Soldier", soldierSchema);
