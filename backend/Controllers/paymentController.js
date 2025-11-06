const Payment = require("../Models/Payment");
const Reservation = require("../Models/Reservation");
const Room = require("../Models/Room");
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../Constants/config');
const { PaymentStatus, PaymentMethod } = require('../Constants/enums');
const stripe = process.env.STRIPE_SECRET_KEY ? require('stripe')(process.env.STRIPE_SECRET_KEY) : null;

// Create a new payment
exports.createPayment = async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all payments
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find().populate("reservation");
    res.status(200).json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get payment by ID
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate("reservation");
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.status(200).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update payment
exports.updatePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.status(200).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete payment
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.status(200).json({ message: "Payment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get payments by reservation ID
exports.getPaymentsByReservationId = async (req, res) => {
  try {
    const payments = await Payment.find({ reservation: req.params.reservationId });
    res.status(200).json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get payments by customer ID
exports.getPaymentsByCustomerId = async (req, res) => {
  try {
    const reservations = await Reservation.find({ customer: req.params.customerId }).select("_id");
    const reservationIds = reservations.map(r => r._id);

    const payments = await Payment.find({ reservation: { $in: reservationIds } }).populate("reservation");
    res.status(200).json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get total income for a room
exports.getTotalIncomeForRoom = async (req, res) => {
  try {
    const roomId = req.params.roomId;
    const reservations = await Reservation.find({ rooms: roomId }).select("_id");
    const reservationIds = reservations.map(r => r._id);
    const payments = await Payment.find({ reservation: { $in: reservationIds } });
    const totalIncome = payments.reduce((sum, p) => sum + p.amount_paid, 0);

    res.status(200).json({ totalIncome });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Authorize payment with Stripe
exports.authorizePayment = async (req, res) => {
  try {
    const { amount, reservation_id, payment_method_id } = req.body;
    logger.info(`Authorizing payment for reservation: ${reservation_id}`);

    if (!stripe) {
      return responseHelper.error(res, 'Stripe is not configured', HTTP_STATUS.SERVICE_UNAVAILABLE);
    }

    const reservation = await Reservation.findById(reservation_id);
    if (!reservation) {
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      payment_method: payment_method_id,
      capture_method: 'manual',
      metadata: { reservation_id: reservation_id }
    });

    const payment = await Payment.create({
      reservation: reservation_id,
      stripe_intent_id: paymentIntent.id,
      amount_paid: amount,
      payment_method: PaymentMethod.STRIPE,
      status: PaymentStatus.AUTHORIZED,
      description: 'Payment authorization'
    });

    logger.info(`Payment authorized: ${payment._id}`);
    responseHelper.success(res, { payment, client_secret: paymentIntent.client_secret }, 'Payment authorized', HTTP_STATUS.CREATED);
  } catch (err) {
    logger.error(`Error authorizing payment: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Capture authorized payment
exports.capturePayment = async (req, res) => {
  try {
    logger.info(`Capturing payment: ${req.params.id}`);

    if (!stripe) {
      return responseHelper.error(res, 'Stripe is not configured', HTTP_STATUS.SERVICE_UNAVAILABLE);
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return responseHelper.error(res, 'Payment not found', HTTP_STATUS.NOT_FOUND);
    }

    if (payment.status !== PaymentStatus.AUTHORIZED) {
      return responseHelper.error(res, 'Payment is not in AUTHORIZED state', HTTP_STATUS.BAD_REQUEST);
    }

    const { amount_to_capture } = req.body;
    const captureAmount = amount_to_capture || payment.amount_paid;

    const paymentIntent = await stripe.paymentIntents.capture(
      payment.stripe_intent_id,
      { amount_to_capture: Math.round(captureAmount * 100) }
    );

    payment.status = PaymentStatus.CAPTURED;
    payment.stripe_charge_id = paymentIntent.charges.data[0]?.id;
    await payment.save();

    logger.info(`Payment captured: ${payment._id}`);
    responseHelper.success(res, payment, 'Payment captured');
  } catch (err) {
    logger.error(`Error capturing payment: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Refund payment
exports.refundPayment = async (req, res) => {
  try {
    const { amount } = req.body;
    logger.info(`Refunding payment: ${req.params.id}`);

    if (!stripe) {
      return responseHelper.error(res, 'Stripe is not configured', HTTP_STATUS.SERVICE_UNAVAILABLE);
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return responseHelper.error(res, 'Payment not found', HTTP_STATUS.NOT_FOUND);
    }

    if (!payment.stripe_intent_id) {
      return responseHelper.error(res, 'Payment was not made with Stripe', HTTP_STATUS.BAD_REQUEST);
    }

    const refundAmount = amount || payment.amount_paid;

    const refund = await stripe.refunds.create({
      payment_intent: payment.stripe_intent_id,
      amount: Math.round(refundAmount * 100)
    });

    payment.status = refundAmount === payment.amount_paid 
      ? PaymentStatus.REFUNDED 
      : PaymentStatus.PARTIALLY_REFUNDED;
    await payment.save();

    logger.info(`Payment refunded: ${payment._id}`);
    responseHelper.success(res, { payment, refund }, 'Payment refunded');
  } catch (err) {
    logger.error(`Error refunding payment: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
