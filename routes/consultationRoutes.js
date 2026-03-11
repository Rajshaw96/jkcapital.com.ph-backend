const express = require("express");
const router = express.Router();

const controller = require("../controllers/consultationController");

router.post("/",controller.createConsultation);
router.get("/",controller.getConsultations);
router.get("/stats/dashboard",controller.getStats);
router.get("/export/excel",controller.exportConsultations);
router.get("/:id",controller.getConsultation);
router.put("/:id",controller.updateConsultation);
router.delete("/:id",controller.deleteConsultation);

module.exports = router;