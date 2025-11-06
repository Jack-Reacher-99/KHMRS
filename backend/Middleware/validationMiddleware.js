const { ValidationError } = require('./errorMiddleware');

// Generic validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const messages = error.details.map(detail => detail.message).join(', ');
      return next(new ValidationError(messages));
    }
    
    next();
  };
};

// Validation helper functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

const validatePhone = (phone) => {
  const phoneRegex = /^\+?[\d\s-()]{10,}$/;
  return phoneRegex.test(phone);
};

const validateDate = (date) => {
  const parsedDate = new Date(date);
  return !isNaN(parsedDate.getTime());
};

const validateDateRange = (checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const now = new Date();
  
  if (!validateDate(checkIn) || !validateDate(checkOut)) {
    throw new ValidationError('Invalid date format');
  }
  
  if (checkInDate < now) {
    throw new ValidationError('Check-in date cannot be in the past');
  }
  
  if (checkOutDate <= checkInDate) {
    throw new ValidationError('Check-out date must be after check-in date');
  }
  
  return true;
};

// Reservation validation
const validateReservationData = (req, res, next) => {
  const { check_in_date, check_out_date, customer, guests } = req.body;
  
  try {
    if (!customer) {
      throw new ValidationError('Customer information is required');
    }
    
    if (!check_in_date || !check_out_date) {
      throw new ValidationError('Check-in and check-out dates are required');
    }
    
    validateDateRange(check_in_date, check_out_date);
    
    if (guests && (guests < 1 || guests > 10)) {
      throw new ValidationError('Number of guests must be between 1 and 10');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Customer validation
const validateCustomerData = (req, res, next) => {
  const { email, contact_no, first_name, last_name, NIC } = req.body;
  
  try {
    if (!first_name || !last_name) {
      throw new ValidationError('First name and last name are required');
    }
    
    if (email && !validateEmail(email)) {
      throw new ValidationError('Invalid email format');
    }
    
    if (contact_no && !validatePhone(contact_no)) {
      throw new ValidationError('Invalid phone number format');
    }
    
    if (NIC && (NIC.length < 5 || NIC.length > 20)) {
      throw new ValidationError('Invalid NIC format');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Room validation
const validateRoomData = (req, res, next) => {
  const { room_no, room_type, capacity, base_rate, property } = req.body;
  
  try {
    if (!room_no) {
      throw new ValidationError('Room number is required');
    }
    
    if (!room_type) {
      throw new ValidationError('Room type is required');
    }
    
    if (!capacity || capacity < 1 || capacity > 10) {
      throw new ValidationError('Capacity must be between 1 and 10');
    }
    
    if (!base_rate || base_rate < 0) {
      throw new ValidationError('Base rate must be a positive number');
    }
    
    if (!property) {
      throw new ValidationError('Property reference is required');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Payment validation
const validatePaymentData = (req, res, next) => {
  const { reservation, payment_method, amount_paid } = req.body;
  
  try {
    if (!reservation) {
      throw new ValidationError('Reservation reference is required');
    }
    
    if (!payment_method) {
      throw new ValidationError('Payment method is required');
    }
    
    const validMethods = ['cash', 'credit_card', 'debit_card', 'stripe'];
    if (!validMethods.includes(payment_method.toLowerCase())) {
      throw new ValidationError('Invalid payment method');
    }
    
    if (!amount_paid || amount_paid <= 0) {
      throw new ValidationError('Payment amount must be greater than zero');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Service validation
const validateServiceData = (req, res, next) => {
  const { reservation, service_type, amount } = req.body;
  
  try {
    if (!reservation) {
      throw new ValidationError('Reservation reference is required');
    }
    
    if (!service_type) {
      throw new ValidationError('Service type is required');
    }
    
    const validServices = ['restaurant', 'room_service', 'laundry', 'telephone', 'club_facility'];
    if (!validServices.includes(service_type.toLowerCase())) {
      throw new ValidationError('Invalid service type');
    }
    
    if (amount === undefined || amount < 0) {
      throw new ValidationError('Service amount must be a non-negative number');
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validate,
  validateEmail,
  validatePassword,
  validatePhone,
  validateDate,
  validateDateRange,
  validateReservationData,
  validateCustomerData,
  validateRoomData,
  validatePaymentData,
  validateServiceData
};
