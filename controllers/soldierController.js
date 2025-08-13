const Soldier = require("../models/Soldier");

exports.getSoldiers = async (req, res) => {
  const soldiers = await Soldier.find();
  res.json(soldiers);
};

exports.getSoldier = async (req, res) => {
  const soldier = await Soldier.findById(req.params.id);
  if (!soldier) return res.status(404).json({ message: "Not found" });
  res.json(soldier);
};

exports.createSoldier = async (req, res) => {
  const soldier = new Soldier(req.body);
  await soldier.save();
  res.status(201).json(soldier);
};

exports.updateSoldier = async (req, res) => {
  const soldier = await Soldier.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(soldier);
};

exports.deleteSoldier = async (req, res) => {
  await Soldier.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};
