const express = require("express");
const router = express.Router();
const {
  getSoldiers,
  getSoldier,
  createSoldier,
  updateSoldier,
  deleteSoldier
} = require("../controllers/soldierController");

router.get("/", getSoldiers);
router.get("/:id", getSoldier);
router.post("/", createSoldier);
router.put("/:id", updateSoldier);
router.delete("/:id", deleteSoldier);

module.exports = router;
