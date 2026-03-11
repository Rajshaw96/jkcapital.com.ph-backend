const express = require("express");
const router = express.Router();

const controller = require("../controllers/affiliateSignupController");

router.post("/",controller.createAffiliateSignup );
router.get("/",controller.getAffiliateSignups);
router.get("/stats/dashboard",controller.getAffiliateStats);
router.get("/export/excel",controller.exportAffiliateSignups);
router.get("/:id",controller.getAffiliateSignup);
router.put("/:id",controller.updateAffiliateSignup);
router.delete("/:id",controller.deleteAffiliateSignup);

module.exports = router;