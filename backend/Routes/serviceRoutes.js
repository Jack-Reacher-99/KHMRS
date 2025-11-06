const express = require("express");
const router = express.Router();
const serviceController = require("../Controllers/serviceController");

// Custom query routes (must come before /:id to avoid conflicts)
router.get("/reservation/:reservationId", serviceController.getServicesByReservationId);
router.get("/type/:type", serviceController.getServicesByType);

// CRUD routes
router.post("/", serviceController.createService);
router.get("/", serviceController.getAllServices);
router.get("/:id", serviceController.getServiceById);
router.put("/:id", serviceController.updateService);
router.delete("/:id", serviceController.deleteService);

module.exports = router;
