const express = require("express");
const router = express.Router();
const reservationController = require("../Controllers/reservationController");

// CRUD routes
router.post("/", reservationController.createReservation);
router.get("/", reservationController.getAllReservations);
router.get("/:id", reservationController.getReservationById);
router.put("/:id", reservationController.updateReservation);
router.delete("/:id", reservationController.deleteReservation);

// Custom queries
router.get("/customer/:customerId", reservationController.getReservationsByCustomerId);
router.get("/user/:userId", reservationController.getReservationsByUserId);
router.get("/date", reservationController.getReservationsByDate);  
router.get("/status/:status", reservationController.getReservationsByStatus);

// Check-in/Check-out/Extend
router.post("/:id/checkin", reservationController.checkInReservation);
router.post("/:id/checkout", reservationController.checkOutReservation);
router.patch("/:id/extend", reservationController.extendReservation);

module.exports = router;
