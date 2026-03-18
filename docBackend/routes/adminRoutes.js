const express = require("express");
const authController = require("../controllers/authController");
const router = express.Router();

router.post("/court",authController.court);
router.get("/court",authController.getCourts);
router.post("/court/:courtId/member",authController.addMember);
router.get('/stats',authController.stateUpdate);
router.delete("/court/:id", authController.deleteCourt);
router.get("/court/:id", authController.getCourtById);
router.get("/court/:courtId/officers", authController.getCourtOfficers);
router.get("/me", authController.getCurrentUser);

module.exports = router;