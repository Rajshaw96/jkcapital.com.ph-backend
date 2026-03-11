const express = require("express");
const router = express.Router();

const controller = require("../controllers/affiliateReferralController");

router.post("/", controller.createReferral);
router.get("/", controller.getReferrals);
router.get("/stats/dashboard", controller.getReferralStats);
router.get("/export/excel", controller.exportReferrals);
router.get("/:id", controller.getReferral);
router.put("/:id", controller.updateReferral);
router.delete("/:id", controller.deleteReferral);

module.exports = router;