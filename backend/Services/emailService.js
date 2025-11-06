/**
 * Email Service for Hotel Reservation System
 * Handles all email notifications using Nodemailer
 */

const nodemailer = require('nodemailer');
const logger = require('../Utils/logger');
const { EMAIL } = require('../Constants/config');

// Email transporter configuration
const createTransporter = () => {
  // For development/testing, use ethereal email or your SMTP
  // In production, use your actual email service (Gmail, SendGrid, etc.)
  
  if (process.env.NODE_ENV === 'test') {
    // Use mock for testing
    return {
      sendMail: async (mailOptions) => {
        logger.info(`[TEST MODE] Email sent: ${mailOptions.subject}`);
        return { messageId: 'test-' + Date.now() };
      }
    };
  }

  // Configure your email service here
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'your-app-password'
    }
  });
};

/**
 * Send email with retry logic
 */
const sendEmailWithRetry = async (mailOptions, retries = EMAIL.RETRY_ATTEMPTS) => {
  const transporter = createTransporter();
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const info = await transporter.sendMail(mailOptions);
      logger.info(`Email sent successfully: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error(`Email send attempt ${attempt} failed: ${error.message}`);
      
      if (attempt === retries) {
        throw new Error(`Failed to send email after ${retries} attempts: ${error.message}`);
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, EMAIL.RETRY_DELAY));
    }
  }
};

/**
 * Email Templates
 */

const templates = {
  /**
   * Reservation Confirmation Email
   */
  reservationConfirmation: (data) => ({
    subject: `Booking Confirmation - ${data.confirmationNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .details { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #4CAF50; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { background: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Confirmed!</h1>
          </div>
          <div class="content">
            <p>Dear ${data.customerName},</p>
            <p>Thank you for choosing our hotel! Your reservation has been confirmed.</p>
            
            <div class="details">
              <h3>Booking Details</h3>
              <p><strong>Confirmation Number:</strong> ${data.confirmationNumber}</p>
              <p><strong>Property:</strong> ${data.propertyName}</p>
              <p><strong>Room Type:</strong> ${data.roomType}</p>
              <p><strong>Check-in:</strong> ${data.checkInDate}</p>
              <p><strong>Check-out:</strong> ${data.checkOutDate}</p>
              <p><strong>Number of Nights:</strong> ${data.nights}</p>
              <p><strong>Total Amount:</strong> $${data.totalAmount}</p>
            </div>
            
            <p><strong>Important:</strong> Please arrive before 7:00 PM on your check-in date. Reservations not claimed by 7:00 PM will be automatically cancelled.</p>
            
            <a href="${data.manageBookingUrl}" class="button">Manage Your Booking</a>
          </div>
          <div class="footer">
            <p>If you have any questions, please contact us at support@hotel.com</p>
            <p>&copy; 2025 Hotel Reservation System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Booking Confirmed!
      
      Dear ${data.customerName},
      
      Your reservation has been confirmed.
      
      Confirmation Number: ${data.confirmationNumber}
      Property: ${data.propertyName}
      Room Type: ${data.roomType}
      Check-in: ${data.checkInDate}
      Check-out: ${data.checkOutDate}
      Total Amount: $${data.totalAmount}
      
      Please arrive before 7:00 PM on your check-in date.
      
      Contact us at support@hotel.com for any questions.
    `
  }),

  /**
   * Cancellation Email
   */
  reservationCancellation: (data) => ({
    subject: `Booking Cancellation - ${data.confirmationNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f44336; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .details { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #f44336; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Cancelled</h1>
          </div>
          <div class="content">
            <p>Dear ${data.customerName},</p>
            <p>Your reservation has been cancelled.</p>
            
            <div class="details">
              <h3>Cancellation Details</h3>
              <p><strong>Confirmation Number:</strong> ${data.confirmationNumber}</p>
              <p><strong>Reason:</strong> ${data.reason || 'Customer request'}</p>
              <p><strong>Refund Amount:</strong> $${data.refundAmount || '0.00'}</p>
              <p><strong>Cancelled On:</strong> ${data.cancelledDate}</p>
            </div>
            
            ${data.refundAmount > 0 ? `<p>Your refund of $${data.refundAmount} will be processed within 5-7 business days.</p>` : ''}
            
            <p>We hope to serve you in the future!</p>
          </div>
          <div class="footer">
            <p>Contact us at support@hotel.com for any questions.</p>
            <p>&copy; 2025 Hotel Reservation System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Booking Cancelled
      
      Dear ${data.customerName},
      
      Your reservation has been cancelled.
      
      Confirmation Number: ${data.confirmationNumber}
      Reason: ${data.reason || 'Customer request'}
      ${data.refundAmount > 0 ? `Refund Amount: $${data.refundAmount}` : ''}
      
      Contact us at support@hotel.com for any questions.
    `
  }),

  /**
   * Payment Receipt Email
   */
  paymentReceipt: (data) => ({
    subject: `Payment Receipt - ${data.invoiceNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .receipt { background: white; padding: 15px; margin: 15px 0; }
          .total { font-size: 18px; font-weight: bold; color: #2196F3; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Receipt</h1>
          </div>
          <div class="content">
            <p>Dear ${data.customerName},</p>
            <p>Thank you for your payment.</p>
            
            <div class="receipt">
              <h3>Receipt Details</h3>
              <p><strong>Invoice Number:</strong> ${data.invoiceNumber}</p>
              <p><strong>Confirmation Number:</strong> ${data.confirmationNumber}</p>
              <p><strong>Payment Date:</strong> ${data.paymentDate}</p>
              <p><strong>Payment Method:</strong> ${data.paymentMethod}</p>
              <hr>
              <p><strong>Room Charges:</strong> $${data.roomCharges}</p>
              <p><strong>Service Charges:</strong> $${data.serviceCharges}</p>
              <p><strong>Tax (12%):</strong> $${data.tax}</p>
              <hr>
              <p class="total">Total Paid: $${data.totalAmount}</p>
            </div>
            
            <p>This receipt serves as confirmation of your payment.</p>
          </div>
          <div class="footer">
            <p>Contact us at support@hotel.com for any questions.</p>
            <p>&copy; 2025 Hotel Reservation System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Payment Receipt
      
      Dear ${data.customerName},
      
      Thank you for your payment.
      
      Invoice Number: ${data.invoiceNumber}
      Confirmation Number: ${data.confirmationNumber}
      Payment Date: ${data.paymentDate}
      Payment Method: ${data.paymentMethod}
      
      Room Charges: $${data.roomCharges}
      Service Charges: $${data.serviceCharges}
      Tax: $${data.tax}
      
      Total Paid: $${data.totalAmount}
      
      Contact us at support@hotel.com for any questions.
    `
  }),

  /**
   * Check-in Reminder Email
   */
  checkInReminder: (data) => ({
    subject: `Check-in Reminder - ${data.confirmationNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #FF9800; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Check-in Reminder</h1>
          </div>
          <div class="content">
            <p>Dear ${data.customerName},</p>
            <p>Your check-in date is today!</p>
            
            <div class="warning">
              <p><strong>⚠️ Important Reminder:</strong></p>
              <p>Please check in before 7:00 PM today. Reservations not claimed by 7:00 PM will be automatically cancelled.</p>
            </div>
            
            <p><strong>Confirmation Number:</strong> ${data.confirmationNumber}</p>
            <p><strong>Property:</strong> ${data.propertyName}</p>
            <p><strong>Room Type:</strong> ${data.roomType}</p>
            
            <p>We look forward to welcoming you!</p>
          </div>
          <div class="footer">
            <p>Contact us at support@hotel.com for any questions.</p>
            <p>&copy; 2025 Hotel Reservation System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Check-in Reminder
      
      Dear ${data.customerName},
      
      Your check-in date is today!
      
      IMPORTANT: Please check in before 7:00 PM. Reservations not claimed by 7:00 PM will be automatically cancelled.
      
      Confirmation Number: ${data.confirmationNumber}
      Property: ${data.propertyName}
      
      We look forward to welcoming you!
    `
  })
};

/**
 * Public API
 */

const emailService = {
  /**
   * Send reservation confirmation email
   */
  sendReservationConfirmation: async (to, data) => {
    const template = templates.reservationConfirmation(data);
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Hotel Reservation System" <noreply@hotel.com>',
      to,
      subject: template.subject,
      text: template.text,
      html: template.html
    };
    
    return await sendEmailWithRetry(mailOptions);
  },

  /**
   * Send reservation cancellation email
   */
  sendReservationCancellation: async (to, data) => {
    const template = templates.reservationCancellation(data);
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Hotel Reservation System" <noreply@hotel.com>',
      to,
      subject: template.subject,
      text: template.text,
      html: template.html
    };
    
    return await sendEmailWithRetry(mailOptions);
  },

  /**
   * Send payment receipt email
   */
  sendPaymentReceipt: async (to, data) => {
    const template = templates.paymentReceipt(data);
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Hotel Reservation System" <noreply@hotel.com>',
      to,
      subject: template.subject,
      text: template.text,
      html: template.html
    };
    
    return await sendEmailWithRetry(mailOptions);
  },

  /**
   * Send check-in reminder email
   */
  sendCheckInReminder: async (to, data) => {
    const template = templates.checkInReminder(data);
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Hotel Reservation System" <noreply@hotel.com>',
      to,
      subject: template.subject,
      text: template.text,
      html: template.html
    };
    
    return await sendEmailWithRetry(mailOptions);
  }
};

module.exports = emailService;
