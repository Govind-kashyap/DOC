const express = require("express");
const router = express.Router();
const upload = require("../config/multer");

const {
  createRequest,
  getAllRequests,
  getRequestById,
  uploadFile,
  uploadExcelFile,
  downloadExcelFile,
  getAllCourts,
  getCourtById,
  getOfficersByCourt,
  deleteDocument
} = require("../controllers/documentController");

router.get("/courts", getAllCourts);
router.get("/courts/:id", getCourtById);
router.get("/courts/:id/officers", getOfficersByCourt);

// Get all requests
router.get("/", getAllRequests);
router.post("/", uploadFile, createRequest);
router.get("/:id", getRequestById);
router.post("/:id/upload-excel",upload.single("excelFile"), uploadExcelFile);
router.get("/:id/download-excel", downloadExcelFile);

router.delete("/:id", deleteDocument);


module.exports = router;
