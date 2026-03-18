const express = require("express");
const router = express.Router();
const multer = require("multer");
const {
  assignDocument,
  getAssignedDocsForOfficer,
  updateAssignedDoc,
  getAssignedDocsByDocument,
  uploadSignature,
  rejectDocument,
} = require("../controllers/assignDocDocntroller");

const storage = multer.diskStorage({
  destination: "uploads/signatures",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Assign document to officer
router.post("/assign", assignDocument);
router.put("/upload-signature/:id", upload.single("signature"), uploadSignature);
router.put("/reject/:id", rejectDocument);

// Get all docs for officer
router.get("/assign", getAssignedDocsForOfficer);

// Update status
router.put("/:id", updateAssignedDoc);
// routes/assignDocRoutes.js
router.get("/officer/:id", getAssignedDocsByDocument);


module.exports = router;
