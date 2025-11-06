const express = require("express");
const router = express.Router();
const travelCompanyController = require("../Controllers/travelCompanyController");

// CRUD routes
router.post("/", travelCompanyController.createTravelCompany);
router.get("/", travelCompanyController.getAllTravelCompanies);
router.get("/:id", travelCompanyController.getTravelCompanyById);
router.put("/:id", travelCompanyController.updateTravelCompany);
router.delete("/:id", travelCompanyController.deleteTravelCompany);

module.exports = router;
