const express = require("express");
const router = express.Router();

const controller = require("../controllers/inquiryController");


router.post("/",controller.createInquiry);
router.get("/",controller.getInquiries);
router.get("/stats/dashboard",controller.getInquiryStats);
router.get("/export/excel",controller.exportInquiries);
router.get("/:id",controller.getInquiry);
router.put("/:id",controller.updateInquiry);
router.delete("/:id",controller.deleteInquiry);

module.exports = router;