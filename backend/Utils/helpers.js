/**
 * Helper Utilities for Hotel Reservation System
 * Date operations, pricing, validation helpers
 */

const { BusinessRules } = require('../Constants/enums');

/**
 * Date Helpers
 */
const dateHelpers = {
  /**
   * Calculate number of nights between two dates
   */
  calculateNights: (checkIn, checkOut) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },

  /**
   * Check if dates overlap
   */
  datesOverlap: (start1, end1, start2, end2) => {
    return start1 < end2 && end1 > start2;
  },

  /**
   * Check if date is in the past
   */
  isPastDate: (date) => {
    return new Date(date) < new Date();
  },

  /**
   * Get current date without time
   */
  getTodayDate: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  },

  /**
   * Add days to a date
   */
  addDays: (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  /**
   * Calculate weeks between dates
   */
  calculateWeeks: (checkIn, checkOut) => {
    const nights = dateHelpers.calculateNights(checkIn, checkOut);
    return Math.ceil(nights / 7);
  },

  /**
   * Calculate months between dates (approximation)
   */
  calculateMonths: (checkIn, checkOut) => {
    const nights = dateHelpers.calculateNights(checkIn, checkOut);
    return Math.ceil(nights / 30);
  },

  /**
   * Format date to YYYY-MM-DD
   */
  formatDate: (date) => {
    return new Date(date).toISOString().split('T')[0];
  },

  /**
   * Check if current time is past specified time (e.g., 19:00)
   */
  isPastTime: (timeString) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const now = new Date();
    const targetTime = new Date();
    targetTime.setHours(hours, minutes, 0, 0);
    return now > targetTime;
  },

  /**
   * Validate date range
   */
  isValidDateRange: (checkIn, checkOut) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return start < end && !isNaN(start) && !isNaN(end);
  }
};

/**
 * Pricing Calculator
 */
const pricingHelper = {
  /**
   * Calculate room charge based on rate plan
   */
  calculateRoomCharge: (baseRate, ratePlan, checkIn, checkOut, rateRules = []) => {
    let effectiveRate = baseRate;

    // Apply rate rules (seasonal, promotional)
    if (rateRules.length > 0) {
      const applicableRule = rateRules.find(rule => {
        const ruleStart = new Date(rule.start_date);
        const ruleEnd = new Date(rule.end_date);
        const checkInDate = new Date(checkIn);
        return checkInDate >= ruleStart && checkInDate <= ruleEnd;
      });

      if (applicableRule) {
        effectiveRate = applicableRule.price;
      }
    }

    // Calculate based on rate plan
    switch (ratePlan) {
      case 'NIGHTLY':
        const nights = dateHelpers.calculateNights(checkIn, checkOut);
        return effectiveRate * nights;

      case 'WEEKLY':
        const weeks = dateHelpers.calculateWeeks(checkIn, checkOut);
        return effectiveRate * weeks;

      case 'MONTHLY':
        const months = dateHelpers.calculateMonths(checkIn, checkOut);
        return effectiveRate * months;

      default:
        const defaultNights = dateHelpers.calculateNights(checkIn, checkOut);
        return effectiveRate * defaultNights;
    }
  },

  /**
   * Calculate total with services
   */
  calculateTotalWithServices: (roomCharge, services = []) => {
    const servicesTotal = services.reduce((sum, service) => sum + service.amount, 0);
    return roomCharge + servicesTotal;
  },

  /**
   * Calculate late checkout charge
   */
  calculateLateCheckoutCharge: (baseRate) => {
    return baseRate; // Full night charge for late checkout
  },

  /**
   * Apply travel company discount
   */
  applyDiscount: (amount, discountRate) => {
    return amount * (1 - discountRate / 100);
  },

  /**
   * Calculate taxes (example: 12% VAT)
   */
  calculateTaxes: (subtotal, taxRate = 12) => {
    return subtotal * (taxRate / 100);
  },

  /**
   * Calculate grand total
   */
  calculateGrandTotal: (subtotal, taxRate = 12) => {
    const taxes = pricingHelper.calculateTaxes(subtotal, taxRate);
    return subtotal + taxes;
  },

  /**
   * Calculate proration for partial periods
   */
  calculateProration: (fullPrice, daysUsed, totalDays) => {
    return (fullPrice / totalDays) * daysUsed;
  }
};

/**
 * Validation Helpers
 */
const validationHelper = {
  /**
   * Validate email format
   */
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate phone number
   */
  isValidPhone: (phone) => {
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{4,9}$/;
    return phoneRegex.test(phone) && phone.replace(/[^0-9]/g, '').length >= 9;
  },

  /**
   * Validate NIC format (Sri Lankan)
   */
  isValidNIC: (nic) => {
    // Old format: 9 digits + V/X, New format: 12 digits
    const oldFormat = /^[0-9]{9}[VvXx]$/;
    const newFormat = /^[0-9]{12}$/;
    return oldFormat.test(nic) || newFormat.test(nic);
  },

  /**
   * Validate credit card number (basic Luhn algorithm)
   */
  isValidCardNumber: (cardNumber) => {
    const sanitized = cardNumber.replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(sanitized)) return false;

    let sum = 0;
    let isEven = false;

    for (let i = sanitized.length - 1; i >= 0; i--) {
      let digit = parseInt(sanitized[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  },

  /**
   * Validate reservation capacity
   */
  isValidCapacity: (guests, roomCapacity) => {
    return guests > 0 && guests <= roomCapacity;
  },

  /**
   * Validate advance booking
   */
  isWithinBookingWindow: (checkInDate) => {
    const today = new Date();
    const checkIn = new Date(checkInDate);
    const diffDays = (checkIn - today) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= BusinessRules.ADVANCE_BOOKING_DAYS;
  }
};

/**
 * Response Helpers
 */
const responseHelper = {
  /**
   * Success response
   */
  success: (res, data, message = 'Success', statusCode = 200) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  },

  /**
   * Error response
   */
  error: (res, message = 'Error occurred', statusCode = 500, errors = null) => {
    return res.status(statusCode).json({
      success: false,
      message,
      errors
    });
  },

  /**
   * Paginated response
   */
  paginated: (res, data, page, limit, total, message = 'Success') => {
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  }
};

/**
 * Confirmation Number Generator
 */
const generateConfirmationNumber = () => {
  const prefix = 'RES';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Invoice Number Generator
 */
const generateInvoiceNumber = () => {
  const prefix = 'INV';
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${date}-${random}`;
};

/**
 * Sanitize user input
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

/**
 * Generate audit trail entry
 */
const createAuditEntry = (action, userId, details = {}) => {
  return {
    action,
    userId,
    timestamp: new Date(),
    details
  };
};

module.exports = {
  dateHelpers,
  pricingHelper,
  validationHelper,
  responseHelper,
  generateConfirmationNumber,
  generateInvoiceNumber,
  sanitizeInput,
  createAuditEntry
};
