const jwt = require('jsonwebtoken');
const envConfig = require('../config.json');
const { BusinessRules } = require('../Constants/enums');

/**
 * Generate JWT token for user authentication
 * @param {string} id - User ID
 * @param {string} role - User role
 * @param {string} jwtSecret - JWT secret key (optional, uses env config if not provided)
 * @returns {string} - JWT token
 */
const generateToken = (id, role = 'CUSTOMER', jwtSecret = null) => {
  const NODE_ENV = process.env.NODE_ENV || 'dev';
  const secret = jwtSecret || envConfig[NODE_ENV].JWT_SECRET;
  
  return jwt.sign(
    { id, role }, 
    secret,
    { expiresIn: BusinessRules.JWT_EXPIRY }
  );
};

module.exports = generateToken;
