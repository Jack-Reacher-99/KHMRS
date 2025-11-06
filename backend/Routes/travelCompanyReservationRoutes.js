const express = require("express");
const router = express.Router();
const tcrController = require("../Controllers/travelCompanyReservationController");

// CRUD routes
router.post("/", tcrController.createTravelCompanyReservation);
router.get("/", tcrController.getAllTravelCompanyReservations);
router.get("/:id", tcrController.getTravelCompanyReservationById);
router.put("/:id", tcrController.updateTravelCompanyReservation);
router.delete("/:id", tcrController.deleteTravelCompanyReservation);

// Custom queries
router.get("/company/:companyId", tcrController.getByTravelCompanyId);
router.get("/reservation/:reservationId", tcrController.getByReservationId);

module.exports = router;
