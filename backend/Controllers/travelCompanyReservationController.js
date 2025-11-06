const TravelCompanyReservation = require("../Models/TravelCompanyReservation");
const Reservation = require("../Models/Reservation");
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../Constants/config');
const { BusinessRules, ReservationSource } = require('../Constants/enums');

// Create a new travel company reservation
exports.createTravelCompanyReservation = async (req, res) => {
  try {
    const { travel_company, reservation, discount_percentage } = req.body;
    
    logger.info(`Creating travel company reservation for company: ${travel_company}`);

    // If reservation is an array, validate minimum rooms
    const reservationIds = Array.isArray(reservation) ? reservation : [reservation];

    if (reservationIds.length < BusinessRules.MINIMUM_TRAVEL_COMPANY_ROOMS) {
      logger.warn(`Travel company booking rejected: only ${reservationIds.length} rooms`);
      return responseHelper.error(
        res,
        `Travel company bookings require minimum ${BusinessRules.MINIMUM_TRAVEL_COMPANY_ROOMS} rooms`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    // Calculate total and apply discount
    let total = 0;
    const reservations = await Reservation.find({ _id: { $in: reservationIds } });
    
    for (const res of reservations) {
      total += res.total_amount || 0;
    }

    const discountRate = discount_percentage || 10;
    const discountAmount = total * (discountRate / 100);
    const finalAmount = total - discountAmount;

    // Update reservations with travel company reference
    await Reservation.updateMany(
      { _id: { $in: reservationIds } },
      { 
        travel_company: travel_company,
        reservation_source: ReservationSource.TRAVEL_COMPANY,
        discount_percentage: discountRate
      }
    );

    const tcr = await TravelCompanyReservation.create({
      ...req.body,
      discount_percentage: discountRate
    });

    logger.info(`Travel company reservation created: ${tcr._id}, discount: ${discountRate}%`);
    responseHelper.success(res, {
      tcr,
      total_amount: total,
      discount_amount: discountAmount,
      final_amount: finalAmount
    }, SUCCESS_MESSAGES.CREATED, HTTP_STATUS.CREATED);
  } catch (err) {
    logger.error(`Error creating travel company reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get all travel company reservations
exports.getAllTravelCompanyReservations = async (req, res) => {
  try {
    const tcrs = await TravelCompanyReservation.find()
      .populate("travel_company")
      .populate("reservation");
    res.status(200).json(tcrs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get travel company reservation by ID
exports.getTravelCompanyReservationById = async (req, res) => {
  try {
    const tcr = await TravelCompanyReservation.findById(req.params.id)
      .populate("travel_company")
      .populate("reservation");

    if (!tcr) return res.status(404).json({ message: "TravelCompanyReservation not found" });
    res.status(200).json(tcr);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update travel company reservation
exports.updateTravelCompanyReservation = async (req, res) => {
  try {
    const tcr = await TravelCompanyReservation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!tcr) return res.status(404).json({ message: "TravelCompanyReservation not found" });
    res.status(200).json(tcr);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete travel company reservation
exports.deleteTravelCompanyReservation = async (req, res) => {
  try {
    const tcr = await TravelCompanyReservation.findByIdAndDelete(req.params.id);

    if (!tcr) return res.status(404).json({ message: "TravelCompanyReservation not found" });
    res.status(200).json({ message: "TravelCompanyReservation deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get reservations by travel company ID
exports.getByTravelCompanyId = async (req, res) => {
  try {
    const tcrs = await TravelCompanyReservation.find({
      travel_company: req.params.companyId,
    })
      .populate("travel_company")
      .populate("reservation");

    if (!tcrs || tcrs.length === 0) {
      return res.status(404).json({ message: "No reservations found for this travel company" });
    }

    res.status(200).json(tcrs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get travel company reservation by reservation ID
exports.getByReservationId = async (req, res) => {
  try {
    const tcrs = await TravelCompanyReservation.find({
      reservation: req.params.reservationId,
    })
      .populate("travel_company")
      .populate("reservation");

    if (!tcrs || tcrs.length === 0) {
      return res.status(404).json({ message: "No travel companies found for this reservation" });
    }

    res.status(200).json(tcrs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
