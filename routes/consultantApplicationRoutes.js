const express = require("express");
const router = express.Router();

const controller = require("../controllers/consultantApplicationController");
const upload = require("../middleware/uploadResume");


router.post("/",upload.single("resume"),controller.createApplication);
router.get("/",controller.getApplications);
router.get("/stats/dashboard",controller.getStats);
router.get("/export/excel",controller.exportApplications);
router.get("/:id",controller.getApplication);
router.put("/:id",controller.updateApplication);
router.delete("/:id",controller.deleteApplication);

module.exports = router;