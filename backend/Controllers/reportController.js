const Reservation = require('../Models/Reservation');
const Room = require('../Models/Room');
const Payment = require('../Models/Payment');
const Service = require('../Models/Service');
const TravelCompanyReservation = require('../Models/TravelCompanyReservation');
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS } = require('../Constants/config');
const { ReservationStatus } = require('../Constants/enums');

// Night Audit Report
exports.getNightAudit = async (req, res) => {
  try {
    const { date } = req.query;
    const reportDate = date ? new Date(date) : new Date();
    reportDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(reportDate);
    nextDay.setDate(nextDay.getDate() + 1);

    logger.info(`Generating night audit report for: ${reportDate.toDateString()}`);

    const totalRooms = await Room.countDocuments();
    
    const occupiedRooms = await Reservation.countDocuments({
      status: ReservationStatus.CHECKED_IN,
      check_in_date: { $lte: reportDate },
      check_out_date: { $gte: nextDay }
    });

    const occupancyPercentage = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

    const payments = await Payment.find({
      payment_date: { $gte: reportDate, $lt: nextDay }
    });

    const roomRevenue = payments.reduce((sum, p) => sum + (p.room_charges || 0), 0);
    const serviceRevenue = payments.reduce((sum, p) => sum + (p.service_charges || 0), 0);
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount_paid, 0);

    const adr = occupiedRooms > 0 ? roomRevenue / occupiedRooms : 0;
    const revpar = totalRooms > 0 ? roomRevenue / totalRooms : 0;

    const noShows = await Reservation.countDocuments({
      status: ReservationStatus.NO_SHOW,
      no_show_date: { $gte: reportDate, $lt: nextDay }
    });

    const cancellations = await Reservation.countDocuments({
      status: { $in: [ReservationStatus.CANCELLED, ReservationStatus.AUTO_CANCELLED] },
      cancelled_date: { $gte: reportDate, $lt: nextDay }
    });

    const report = {
      date: reportDate.toISOString().split('T')[0],
      occupancy_percentage: parseFloat(occupancyPercentage.toFixed(2)),
      total_rooms: totalRooms,
      occupied_rooms: occupiedRooms,
      adr: parseFloat(adr.toFixed(2)),
      revpar: parseFloat(revpar.toFixed(2)),
      revenue_breakdown: {
        room_revenue: parseFloat(roomRevenue.toFixed(2)),
        service_revenue: parseFloat(serviceRevenue.toFixed(2)),
        total_revenue: parseFloat(totalRevenue.toFixed(2))
      },
      no_shows: noShows,
      cancellations: cancellations
    };

    logger.info(`Night audit report generated successfully`);
    responseHelper.success(res, report, 'Night audit report generated');
  } catch (err) {
    logger.error(`Error generating night audit report: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Occupancy Report
exports.getOccupancyReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return responseHelper.error(res, 'start_date and end_date are required', HTTP_STATUS.BAD_REQUEST);
    }

    const startDate = new Date(start_date);
    const endDate = new Date(end_date);

    logger.info(`Generating occupancy report from ${start_date} to ${end_date}`);

    const totalRooms = await Room.countDocuments();
    const dailyOccupancy = [];
    let totalOccupancy = 0;
    let dayCount = 0;

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const currentDate = new Date(d);
      const nextDay = new Date(currentDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const occupiedRooms = await Reservation.countDocuments({
        status: ReservationStatus.CHECKED_IN,
        check_in_date: { $lte: currentDate },
        check_out_date: { $gte: nextDay }
      });

      const percentage = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;
      
      dailyOccupancy.push({
        date: currentDate.toISOString().split('T')[0],
        percentage: parseFloat(percentage.toFixed(2)),
        rooms: occupiedRooms
      });

      totalOccupancy += percentage;
      dayCount++;
    }

    const averageOccupancy = dayCount > 0 ? totalOccupancy / dayCount : 0;

    const report = {
      period: { start: start_date, end: end_date },
      daily_occupancy: dailyOccupancy,
      average_occupancy: parseFloat(averageOccupancy.toFixed(2))
    };

    responseHelper.success(res, report, 'Occupancy report generated');
  } catch (err) {
    logger.error(`Error generating occupancy report: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Revenue Report
exports.getRevenueReport = async (req, res) => {
  try {
    const { start_date, end_date, type } = req.query;

    if (!start_date || !end_date) {
      return responseHelper.error(res, 'start_date and end_date are required', HTTP_STATUS.BAD_REQUEST);
    }

    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    endDate.setHours(23, 59, 59, 999);

    logger.info(`Generating revenue report from ${start_date} to ${end_date}`);

    const payments = await Payment.find({
      payment_date: { $gte: startDate, $lte: endDate }
    }).populate({
      path: 'reservation',
      populate: { path: 'room_assignment' }
    });

    let roomRevenue = 0;
    let serviceRevenue = 0;
    const byRoomType = {};
    const byChannel = {};

    for (const payment of payments) {
      roomRevenue += payment.room_charges || 0;
      serviceRevenue += payment.service_charges || 0;

      if (payment.reservation && payment.reservation.room_assignment) {
        const roomType = payment.reservation.room_assignment.room_type;
        byRoomType[roomType] = (byRoomType[roomType] || 0) + payment.amount_paid;
      }

      if (payment.reservation) {
        const source = payment.reservation.reservation_source || 'DIRECT';
        byChannel[source] = (byChannel[source] || 0) + payment.amount_paid;
      }
    }

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount_paid, 0);

    const report = {
      total_revenue: parseFloat(totalRevenue.toFixed(2)),
      room_revenue: parseFloat(roomRevenue.toFixed(2)),
      service_revenue: parseFloat(serviceRevenue.toFixed(2)),
      by_room_type: byRoomType,
      by_channel: byChannel
    };

    responseHelper.success(res, report, 'Revenue report generated');
  } catch (err) {
    logger.error(`Error generating revenue report: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Projected Occupancy Report
exports.getProjectedOccupancy = async (req, res) => {
  try {
    const { start_date, days } = req.query;
    const startDate = start_date ? new Date(start_date) : new Date();
    const numberOfDays = parseInt(days) || 30;

    logger.info(`Generating projected occupancy for ${numberOfDays} days from ${startDate.toDateString()}`);

    const totalRooms = await Room.countDocuments();
    const projections = [];

    for (let i = 0; i < numberOfDays; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(currentDate.getDate() + i);
      const nextDay = new Date(currentDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const confirmedReservations = await Reservation.countDocuments({
        status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.GUARANTEED] },
        check_in_date: { $lte: currentDate },
        check_out_date: { $gte: nextDay }
      });

      const expectedOccupancy = totalRooms > 0 ? (confirmedReservations / totalRooms) * 100 : 0;

      projections.push({
        date: currentDate.toISOString().split('T')[0],
        confirmed_reservations: confirmedReservations,
        expected_occupancy: parseFloat(expectedOccupancy.toFixed(2))
      });
    }

    responseHelper.success(res, { projections }, 'Projected occupancy report generated');
  } catch (err) {
    logger.error(`Error generating projected occupancy: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Travel Company Statement
exports.getTravelCompanyStatement = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { month } = req.query;

    if (!month) {
      return responseHelper.error(res, 'month is required (format: YYYY-MM)', HTTP_STATUS.BAD_REQUEST);
    }

    const [year, monthNum] = month.split('-');
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);

    logger.info(`Generating travel company statement for company ${companyId}, month: ${month}`);

    const reservations = await Reservation.find({
      travel_company: companyId,
      check_in_date: { $gte: startDate, $lte: endDate }
    }).populate('customer room_assignment');

    let totalBookings = reservations.length;
    let totalRooms = 0;
    let totalNights = 0;
    let subtotal = 0;
    let discountApplied = 0;
    const breakdown = [];

    for (const reservation of reservations) {
      const nights = Math.ceil((reservation.check_out_date - reservation.check_in_date) / (1000 * 60 * 60 * 24));
      const roomCount = reservation.rooms ? reservation.rooms.length : 1;

      totalRooms += roomCount;
      totalNights += nights;
      subtotal += reservation.total_amount;

      if (reservation.discount_percentage) {
        const discount = reservation.total_amount * (reservation.discount_percentage / 100);
        discountApplied += discount;
      }

      breakdown.push({
        confirmation_number: reservation.confirmation_number,
        check_in: reservation.check_in_date.toISOString().split('T')[0],
        check_out: reservation.check_out_date.toISOString().split('T')[0],
        rooms: roomCount,
        amount: parseFloat(reservation.total_amount.toFixed(2))
      });
    }

    const totalDue = subtotal - discountApplied;

    const statement = {
      statement_month: month,
      total_bookings: totalBookings,
      total_rooms: totalRooms,
      total_nights: totalNights,
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount_applied: parseFloat(discountApplied.toFixed(2)),
      total_due: parseFloat(totalDue.toFixed(2)),
      breakdown: breakdown
    };

    responseHelper.success(res, statement, 'Travel company statement generated');
  } catch (err) {
    logger.error(`Error generating travel company statement: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
