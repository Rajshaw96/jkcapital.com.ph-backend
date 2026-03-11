const express = require("express");
const router = express.Router();
const controller = require("../controllers/loanApplicationController");

router.post("/",controller.createLoanApplication);
router.get("/",controller.getLoanApplications);
router.put("/status/:id",controller.updateLeadStatus);
router.get("/stats/dashboard",controller.getDashboardStats);
router.get("/export/excel",controller.exportLeads);


module.exports = router;