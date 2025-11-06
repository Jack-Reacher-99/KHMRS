const express = require("express");
const router = express.Router();
const paymentController = require("../Controllers/paymentController");

// CRUD routes
router.post("/", paymentController.createPayment);
router.get("/", paymentController.getAllPayments);
router.get("/:id", paymentController.getPaymentById);
router.put("/:id", paymentController.updatePayment);
router.delete("/:id", paymentController.deletePayment);

// Custom queries
router.get("/reservation/:reservationId", paymentController.getPaymentsByReservationId);
router.get("/customer/:customerId", paymentController.getPaymentsByCustomerId);
router.get("/room/income/:roomId", paymentController.getTotalIncomeForRoom);

// Stripe operations
router.post("/authorize", paymentController.authorizePayment);
router.post("/:id/capture", paymentController.capturePayment);
router.post("/:id/refund", paymentController.refundPayment);

module.exports = router;
