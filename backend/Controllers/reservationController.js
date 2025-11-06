const Reservation = require("../Models/Reservation");
const Room = require("../Models/Room");
const Service = require("../Models/Service");
const Payment = require("../Models/Payment");
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES } = require('../Constants/config');
const { ReservationStatus, RoomStatus, ServiceType, PaymentMethod, PaymentStatus } = require('../Constants/enums');
const { calculateTotalAmount, calculateNights, calculateTax } = require('../Utils/pricingHelper');
const emailService = require('../Services/emailService');

// Create a reservation
exports.createReservation = async (req, res) => {
  try {
    logger.info(`Creating reservation for customer: ${req.body.customer}`);
    const reservation = await Reservation.create(req.body);
    logger.info(`Reservation created successfully: ${reservation._id}`);
    responseHelper.success(res, reservation, SUCCESS_MESSAGES.CREATED, HTTP_STATUS.CREATED);
  } catch (err) {
    logger.error(`Error creating reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get all reservations
exports.getAllReservations = async (req, res) => {
  try {
    logger.info('Fetching all reservations');
    const reservations = await Reservation.find().populate("user customer");
    responseHelper.success(res, reservations, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching reservations: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get reservation by ID
exports.getReservationById = async (req, res) => {
  try {
    logger.info(`Fetching reservation with ID: ${req.params.id}`);
    const reservation = await Reservation.findById(req.params.id).populate("user customer");
    
    if (!reservation) {
      logger.warn(`Reservation not found: ${req.params.id}`);
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }
    
    responseHelper.success(res, reservation, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Update reservation
exports.updateReservation = async (req, res) => {
  try {
    logger.info(`Updating reservation: ${req.params.id}`);
    const reservation = await Reservation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    if (!reservation) {
      logger.warn(`Reservation not found for update: ${req.params.id}`);
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Reservation updated successfully: ${req.params.id}`);
    responseHelper.success(res, reservation, SUCCESS_MESSAGES.UPDATED);
  } catch (err) {
    logger.error(`Error updating reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Delete reservation
exports.deleteReservation = async (req, res) => {
  try {
    logger.info(`Deleting reservation: ${req.params.id}`);
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    
    if (!reservation) {
      logger.warn(`Reservation not found for deletion: ${req.params.id}`);
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Reservation deleted successfully: ${req.params.id}`);
    responseHelper.success(res, null, SUCCESS_MESSAGES.DELETED);
  } catch (err) {
    logger.error(`Error deleting reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get reservations by customer ID
exports.getReservationsByCustomerId = async (req, res) => {
  try {
    logger.info(`Fetching reservations for customer: ${req.params.customerId}`);
    const reservations = await Reservation.find({ customer: req.params.customerId }).populate("user customer");
    responseHelper.success(res, reservations, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching customer reservations: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get reservations by user ID
exports.getReservationsByUserId = async (req, res) => {
  try {
    logger.info(`Fetching reservations for user: ${req.params.userId}`);
    const reservations = await Reservation.find({ user: req.params.userId }).populate("user customer");
    responseHelper.success(res, reservations, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching user reservations: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get reservations by check-in / check-out date
exports.getReservationsByDate = async (req, res) => {
  try {
    const { check_in_date, check_out_date } = req.query;
    logger.info(`Fetching reservations by date - Check-in: ${check_in_date}, Check-out: ${check_out_date}`);

    let query = {};
    if (check_in_date) query.check_in_date = { $gte: new Date(check_in_date) };
    if (check_out_date) query.check_out_date = { $lte: new Date(check_out_date) };

    const reservations = await Reservation.find(query).populate("user customer");
    responseHelper.success(res, reservations, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching reservations by date: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get reservations by status
exports.getReservationsByStatus = async (req, res) => {
  try {
    const status = req.params.status.toUpperCase();
    logger.info(`Fetching reservations with status: ${status}`);
    
    // Validate status
    if (!Object.values(ReservationStatus).includes(status)) {
      logger.warn(`Invalid reservation status: ${status}`);
      return responseHelper.error(res, 'Invalid reservation status', HTTP_STATUS.BAD_REQUEST);
    }
    
    const reservations = await Reservation.find({ status }).populate("user customer");
    responseHelper.success(res, reservations, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching reservations by status: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Check-in reservation
exports.checkInReservation = async (req, res) => {
  try {
    const { room_assignment } = req.body;
    logger.info(`Check-in for reservation: ${req.params.id}`);

    const reservation = await Reservation.findById(req.params.id).populate('customer');
    
    if (!reservation) {
      logger.warn(`Reservation not found: ${req.params.id}`);
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }

    if (reservation.status !== ReservationStatus.CONFIRMED && reservation.status !== ReservationStatus.GUARANTEED) {
      logger.warn(`Invalid reservation status for check-in: ${reservation.status}`);
      return responseHelper.error(res, 'Reservation must be CONFIRMED or GUARANTEED to check-in', HTTP_STATUS.BAD_REQUEST);
    }

    if (!room_assignment) {
      return responseHelper.error(res, 'Room assignment is required', HTTP_STATUS.BAD_REQUEST);
    }

    const room = await Room.findById(room_assignment);
    if (!room) {
      return responseHelper.error(res, 'Room not found', HTTP_STATUS.NOT_FOUND);
    }

    if (room.status !== RoomStatus.AVAILABLE) {
      return responseHelper.error(res, 'Room is not available', HTTP_STATUS.BAD_REQUEST);
    }

    room.status = RoomStatus.OCCUPIED;
    await room.save();

    reservation.room_assignment = room_assignment;
    reservation.status = ReservationStatus.CHECKED_IN;
    reservation.actual_checkin_time = new Date();
    await reservation.save();

    logger.info(`Check-in successful: ${req.params.id}`);

    if (reservation.customer && reservation.customer.email) {
      try {
        await emailService.sendReservationConfirmation(
          reservation.customer.email,
          {
            customerName: `${reservation.customer.first_name} ${reservation.customer.last_name}`,
            confirmationNumber: reservation.confirmation_number,
            propertyName: 'Hotel',
            roomType: room.room_type,
            checkInDate: reservation.check_in_date.toLocaleDateString(),
            checkOutDate: reservation.check_out_date.toLocaleDateString(),
            nights: calculateNights(reservation.check_in_date, reservation.check_out_date),
            totalAmount: reservation.total_amount,
            manageBookingUrl: `${process.env.APP_URL}/reservations/${reservation._id}`
          }
        );
      } catch (emailError) {
        logger.error(`Failed to send check-in email: ${emailError.message}`);
      }
    }

    responseHelper.success(res, reservation, 'Check-in successful');
  } catch (err) {
    logger.error(`Error during check-in: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Check-out reservation
exports.checkOutReservation = async (req, res) => {
  try {
    const { payment_method, cash_amount } = req.body;
    logger.info(`Check-out for reservation: ${req.params.id}`);

    const reservation = await Reservation.findById(req.params.id)
      .populate('customer')
      .populate('room_assignment');
    
    if (!reservation) {
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }

    if (reservation.status !== ReservationStatus.CHECKED_IN) {
      return responseHelper.error(res, 'Reservation must be CHECKED_IN to check-out', HTTP_STATUS.BAD_REQUEST);
    }

    const checkoutTime = new Date();
    const checkoutDeadline = new Date(reservation.check_out_date);
    checkoutDeadline.setHours(11, 0, 0, 0);

    if (checkoutTime > checkoutDeadline) {
      const hoursLate = Math.ceil((checkoutTime - checkoutDeadline) / (1000 * 60 * 60));
      let lateCheckoutCharge = 0;

      if (hoursLate > 4) {
        lateCheckoutCharge = reservation.room_assignment.base_rate;
        logger.warn(`Late checkout: ${hoursLate} hours, charging full night`);
      } else {
        lateCheckoutCharge = reservation.room_assignment.base_rate * 0.5;
        logger.warn(`Late checkout: ${hoursLate} hours, charging 50%`);
      }

      await Service.create({
        reservation: reservation._id,
        service_type: ServiceType.OTHER,
        description: 'Late checkout charge',
        amount: lateCheckoutCharge,
        service_date: new Date()
      });
    }

    const services = await Service.find({ reservation: reservation._id });
    const serviceCharges = services.reduce((sum, service) => sum + service.amount, 0);
    const roomCharges = reservation.total_amount;
    const subtotal = roomCharges + serviceCharges;
    const tax = calculateTax(subtotal);
    const totalAmount = subtotal + tax;

    const payment = await Payment.create({
      reservation: reservation._id,
      payment_method: payment_method || PaymentMethod.CASH,
      amount_paid: cash_amount || totalAmount,
      room_charges: roomCharges,
      service_charges: serviceCharges,
      tax: tax,
      status: PaymentStatus.PAID,
      description: 'Final checkout payment',
      payment_date: new Date()
    });

    if (reservation.room_assignment) {
      const room = await Room.findById(reservation.room_assignment);
      if (room) {
        room.status = RoomStatus.CLEANING;
        await room.save();
      }
    }

    reservation.status = ReservationStatus.CHECKED_OUT;
    reservation.actual_checkout_time = checkoutTime;
    await reservation.save();

    logger.info(`Check-out successful: ${req.params.id}`);

    if (reservation.customer && reservation.customer.email) {
      try {
        await emailService.sendPaymentReceipt(
          reservation.customer.email,
          {
            customerName: `${reservation.customer.first_name} ${reservation.customer.last_name}`,
            invoiceNumber: payment.invoice_number,
            confirmationNumber: reservation.confirmation_number,
            paymentDate: payment.payment_date.toLocaleDateString(),
            paymentMethod: payment.payment_method,
            roomCharges: roomCharges.toFixed(2),
            serviceCharges: serviceCharges.toFixed(2),
            tax: tax.toFixed(2),
            totalAmount: totalAmount.toFixed(2)
          }
        );
      } catch (emailError) {
        logger.error(`Failed to send receipt email: ${emailError.message}`);
      }
    }

    responseHelper.success(res, {
      reservation,
      payment,
      bill: {
        room_charges: roomCharges,
        service_charges: serviceCharges,
        subtotal: subtotal,
        tax: tax,
        total_amount: totalAmount
      }
    }, 'Check-out successful');
  } catch (err) {
    logger.error(`Error during check-out: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Extend reservation
exports.extendReservation = async (req, res) => {
  try {
    const { new_checkout_date } = req.body;
    logger.info(`Extending reservation: ${req.params.id}`);

    const reservation = await Reservation.findById(req.params.id).populate('room_assignment');
    
    if (!reservation) {
      return responseHelper.error(res, 'Reservation not found', HTTP_STATUS.NOT_FOUND);
    }

    if (!new_checkout_date) {
      return responseHelper.error(res, 'New checkout date is required', HTTP_STATUS.BAD_REQUEST);
    }

    const newCheckout = new Date(new_checkout_date);
    if (newCheckout <= reservation.check_out_date) {
      return responseHelper.error(res, 'New checkout date must be after current checkout date', HTTP_STATUS.BAD_REQUEST);
    }

    if (reservation.room_assignment) {
      const newTotalAmount = calculateTotalAmount(
        reservation.room_assignment,
        reservation.check_in_date,
        newCheckout
      );
      reservation.total_amount = newTotalAmount;
    }

    reservation.check_out_date = newCheckout;
    await reservation.save();

    logger.info(`Reservation extended successfully: ${req.params.id}`);

    responseHelper.success(res, reservation, 'Reservation extended successfully');
  } catch (err) {
    logger.error(`Error extending reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
