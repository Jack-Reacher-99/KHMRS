/**
 * Application Configuration Constants
 * All magic numbers and configuration values in one place
 */

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1
};

const PASSWORD = {
  MIN_LENGTH: 8,
  MAX_LENGTH: 128,
  SALT_ROUNDS: 10,
  RESET_TOKEN_EXPIRY: 15 * 60 * 1000 // 15 minutes in milliseconds
};

const TOKEN = {
  JWT_EXPIRY: '30d',
  REFRESH_TOKEN_EXPIRY: '90d',
  ACCESS_TOKEN_EXPIRY: '15m'
};

const DATABASE = {
  CONNECTION_TIMEOUT: 10000, // 10 seconds
  MAX_POOL_SIZE: 10,
  MIN_POOL_SIZE: 2
};

const VALIDATION = {
  NIC_OLD_FORMAT_LENGTH: 10,
  NIC_NEW_FORMAT_LENGTH: 12,
  MIN_PHONE_LENGTH: 9,
  MAX_PHONE_LENGTH: 15,
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 50
};

const RESERVATION = {
  AUTO_CANCEL_HOUR: 19, // 7 PM in 24-hour format
  AUTO_CANCEL_MINUTE: 0,
  NO_SHOW_CHECK_HOUR: 19,
  NO_SHOW_CHECK_MINUTE: 0,
  CHECKOUT_HOUR: 11, // 11 AM
  CHECKOUT_MINUTE: 0,
  LATE_CHECKOUT_GRACE_MINUTES: 0,
  MAX_ADVANCE_BOOKING_DAYS: 365,
  MAX_ROOMS_PER_BOOKING: 10,
  MIN_NIGHTS: 1,
  MAX_NIGHTS: 30
};

const TRAVEL_COMPANY = {
  MIN_ROOMS: 3,
  MIN_NIGHTS: 1,
  DEFAULT_DISCOUNT_RATE: 10,
  MAX_DISCOUNT_RATE: 50
};

const SUITE = {
  MIN_WEEKLY_NIGHTS: 7,
  MIN_MONTHLY_NIGHTS: 30,
  DAYS_PER_WEEK: 7,
  DAYS_PER_MONTH: 30
};

const RATE_LIMITING = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100
};

const TAX = {
  DEFAULT_RATE: 12, // 12% VAT
  SERVICE_CHARGE_RATE: 10 // 10% service charge
};

const FILE_UPLOAD = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/jpg'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword']
};

const EMAIL = {
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  TIMEOUT: 10000 // 10 seconds
};

const CACHE = {
  TTL: 3600, // 1 hour in seconds
  ROOM_AVAILABILITY_TTL: 300, // 5 minutes
  REPORT_TTL: 1800 // 30 minutes
};

const LOGGING = {
  MAX_LOG_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_LOG_FILES: 10,
  LOG_LEVEL: {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    HTTP: 3,
    DEBUG: 4
  }
};

const SCHEDULER = {
  AUTO_CANCEL_CRON: '0 19 * * *', // Every day at 7 PM
  NO_SHOW_CHECK_CRON: '0 19 * * *', // Every day at 7 PM
  NIGHT_AUDIT_CRON: '5 19 * * *', // Every day at 7:05 PM
  BACKUP_CRON: '0 2 * * *' // Every day at 2 AM
};

const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^[+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{4,9}$/,
  NIC_OLD: /^[0-9]{9}[VvXx]$/,
  NIC_NEW: /^[0-9]{12}$/,
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  ALPHA_ONLY: /^[a-zA-Z\s]+$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
  NUMBER_ONLY: /^[0-9]+$/
};

const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Invalid email format',
  INVALID_PHONE: 'Invalid phone number format',
  INVALID_NIC: 'Invalid NIC format',
  INVALID_PASSWORD: 'Password must be at least 8 characters with uppercase, lowercase, number and special character',
  DUPLICATE_ENTRY: 'This entry already exists',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized access',
  NO_TOKEN: 'Not authorized, no token',
  FORBIDDEN: 'Access forbidden',
  INTERNAL_ERROR: 'Internal server error',
  INVALID_CREDENTIALS: 'Invalid credentials',
  TOKEN_EXPIRED: 'Token has expired',
  TOKEN_INVALID: 'Invalid token',
  VALIDATION_FAILED: 'Validation failed'
};

const SUCCESS_MESSAGES = {
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  FETCHED: 'Resource fetched successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  REGISTRATION_SUCCESS: 'Registration successful'
};

module.exports = {
  HTTP_STATUS,
  PAGINATION,
  PASSWORD,
  TOKEN,
  DATABASE,
  VALIDATION,
  RESERVATION,
  TRAVEL_COMPANY,
  SUITE,
  RATE_LIMITING,
  TAX,
  FILE_UPLOAD,
  EMAIL,
  CACHE,
  LOGGING,
  SCHEDULER,
  REGEX_PATTERNS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
};
