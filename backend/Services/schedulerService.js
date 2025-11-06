/**
 * Scheduler Service for Hotel Reservation System
 * Handles automated tasks using cron jobs
 * 
 * Tasks:
 * 1. Auto-cancel reservations at 7 PM if not checked in
 * 2. Mark no-show reservations at 7 PM
 * 3. Night audit at 7:05 PM
 */

const cron = require('node-cron');
const Reservation = require('../Models/Reservation');
const Room = require('../Models/Room');
const Payment = require('../Models/Payment');
const logger = require('../Utils/logger');
const emailService = require('./emailService');
const { ReservationStatus, PaymentStatus, PaymentMethod } = require('../Constants/enums');
const { SCHEDULER } = require('../Constants/config');

/**
 * Auto-cancel reservations not checked in by 7 PM
 * Runs every day at 7:00 PM
 */
const autoCancelReservations = async () => {
  try {
    logger.info('🕐 Running auto-cancel job at 7:00 PM');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find all confirmed reservations with today's check-in date
    const reservations = await Reservation.find({
      check_in_date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      },
      status: ReservationStatus.CONFIRMED
    }).populate('customer');
    
    logger.info(`Found ${reservations.length} reservations to check for auto-cancellation`);
    
    let cancelledCount = 0;
    
    for (const reservation of reservations) {
      // Cancel the reservation
      reservation.status = ReservationStatus.AUTO_CANCELLED;
      reservation.cancelled_date = new Date();
      reservation.cancellation_reason = 'Automatically cancelled - not checked in by 7:00 PM';
      await reservation.save();
      
      logger.info(`Auto-cancelled reservation: ${reservation.confirmation_number}`);
      cancelledCount++;
      
      // Send cancellation email (if customer email available)
      if (reservation.customer && reservation.customer.email) {
        try {
          await emailService.sendReservationCancellation(
            reservation.customer.email,
            {
              customerName: `${reservation.customer.first_name} ${reservation.customer.last_name}`,
              confirmationNumber: reservation.confirmation_number,
              reason: 'Not checked in by 7:00 PM deadline',
              refundAmount: 0,
              cancelledDate: new Date().toLocaleDateString()
            }
          );
        } catch (emailError) {
          logger.error(`Failed to send cancellation email: ${emailError.message}`);
        }
      }
    }
    
    logger.info(`✅ Auto-cancel job completed. Cancelled ${cancelledCount} reservations`);
    
  } catch (error) {
    logger.error(`❌ Auto-cancel job failed: ${error.message}`);
  }
};

/**
 * Mark no-show reservations at 7 PM
 * For reservations that should have been checked in by now
 * Runs every day at 7:00 PM
 */
const markNoShowReservations = async () => {
  try {
    logger.info('🕐 Running no-show detection job at 7:00 PM');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    // Find all confirmed reservations with past check-in dates
    const reservations = await Reservation.find({
      check_in_date: {
        $lt: today
      },
      status: ReservationStatus.CONFIRMED
    }).populate('customer');
    
    logger.info(`Found ${reservations.length} potential no-show reservations`);
    
    let noShowCount = 0;
    
  for (const reservation of reservations) {
    // Mark as no-show
    reservation.status = ReservationStatus.NO_SHOW;
    reservation.no_show_date = new Date();
    await reservation.save();
    
    logger.info(`Marked as no-show: ${reservation.confirmation_number}`);
    noShowCount++;

    // CREATE BILLING RECORD
    if (reservation.room_assignment) {
      const room = await Room.findById(reservation.room_assignment);
      if (room) {
        const noShowCharge = room.base_rate;
        
        const payment = await Payment.create({
          reservation: reservation._id,
          amount_paid: noShowCharge,
          room_charges: noShowCharge,
          service_charges: 0,
          tax: 0,
          payment_method: PaymentMethod.CREDIT_CARD,
          status: PaymentStatus.PENDING,
          description: 'No-show charge for first night'
        });
        
        logger.info(`No-show billing created: $${noShowCharge} for ${reservation.confirmation_number}`);

        // Send billing email
        if (reservation.customer && reservation.customer.email) {
          try {
            await emailService.sendPaymentReceipt(
              reservation.customer.email,
              {
                customerName: `${reservation.customer.first_name} ${reservation.customer.last_name}`,
                invoiceNumber: payment.invoice_number,
                confirmationNumber: reservation.confirmation_number,
                paymentDate: new Date().toLocaleDateString(),
                paymentMethod: 'Credit Card',
                roomCharges: noShowCharge.toFixed(2),
                serviceCharges: '0.00',
                tax: '0.00',
                totalAmount: noShowCharge.toFixed(2)
              }
            );
          } catch (emailError) {
            logger.error(`Failed to send no-show billing email: ${emailError.message}`);
          }
        }
      }
    } else {
      // Send notification email without billing
      if (reservation.customer && reservation.customer.email) {
        try {
          await emailService.sendReservationCancellation(
            reservation.customer.email,
            {
              customerName: `${reservation.customer.first_name} ${reservation.customer.last_name}`,
              confirmationNumber: reservation.confirmation_number,
              reason: 'Marked as no-show - did not check in',
              refundAmount: 0,
              cancelledDate: new Date().toLocaleDateString()
            }
          );
        } catch (emailError) {
          logger.error(`Failed to send no-show email: ${emailError.message}`);
        }
      }
    }
  }
    
    logger.info(`✅ No-show detection completed. Marked ${noShowCount} reservations as no-show`);
    
  } catch (error) {
    logger.error(`❌ No-show detection job failed: ${error.message}`);
  }
};

/**
 * Night Audit - Run daily reports and cleanup
 * Runs every day at 7:05 PM
 */
const nightAudit = async () => {
  try {
    logger.info('🕐 Running night audit at 7:05 PM');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Count reservations by status
    const statusCounts = await Reservation.aggregate([
      {
        $match: {
          check_in_date: {
            $gte: today,
            $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    logger.info('📊 Today\'s Reservation Summary:');
    statusCounts.forEach(item => {
      logger.info(`   ${item._id}: ${item.count}`);
    });
    
    // Count expected checkouts for tomorrow
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const checkoutCount = await Reservation.countDocuments({
      check_out_date: {
        $gte: tomorrow,
        $lt: new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000)
      },
      status: ReservationStatus.CHECKED_IN
    });
    
    logger.info(`📅 Expected checkouts tomorrow: ${checkoutCount}`);
    
    // Count expected check-ins for tomorrow
    const checkinCount = await Reservation.countDocuments({
      check_in_date: {
        $gte: tomorrow,
        $lt: new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000)
      },
      status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.GUARANTEED] }
    });
    
    logger.info(`📅 Expected check-ins tomorrow: ${checkinCount}`);
    
    logger.info('✅ Night audit completed successfully');
    
  } catch (error) {
    logger.error(`❌ Night audit job failed: ${error.message}`);
  }
};

/**
 * Initialize and start all cron jobs
 */
const initializeScheduler = () => {
  logger.info('🚀 Initializing Scheduler Service');
  
  // Skip in test environment
  if (process.env.NODE_ENV === 'test') {
    logger.info('⏭️  Skipping scheduler initialization in test environment');
    return;
  }
  
  // Auto-cancel job - Every day at 7:00 PM
  cron.schedule(SCHEDULER.AUTO_CANCEL_CRON, async () => {
    await autoCancelReservations();
  }, {
    timezone: "Asia/Colombo" // Adjust to your timezone
  });
  
  logger.info(`✅ Scheduled auto-cancel job: ${SCHEDULER.AUTO_CANCEL_CRON}`);
  
  // No-show detection job - Every day at 7:00 PM
  cron.schedule(SCHEDULER.NO_SHOW_CHECK_CRON, async () => {
    await markNoShowReservations();
  }, {
    timezone: "Asia/Colombo"
  });
  
  logger.info(`✅ Scheduled no-show detection job: ${SCHEDULER.NO_SHOW_CHECK_CRON}`);
  
  // Night audit job - Every day at 7:05 PM
  cron.schedule(SCHEDULER.NIGHT_AUDIT_CRON, async () => {
    await nightAudit();
  }, {
    timezone: "Asia/Colombo"
  });
  
  logger.info(`✅ Scheduled night audit job: ${SCHEDULER.NIGHT_AUDIT_CRON}`);
  
  logger.info('🎯 All scheduled jobs initialized successfully');
};

/**
 * Manual trigger functions (for testing or admin use)
 */
const manualTriggers = {
  autoCancelReservations,
  markNoShowReservations,
  nightAudit
};

module.exports = {
  initializeScheduler,
  manualTriggers
};
