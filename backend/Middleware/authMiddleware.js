const jwt = require('jsonwebtoken');
const User = require('../Models/User');
const envConfig = require('../config.json');
const { responseHelper } = require('../Utils/helpers');
const logger = require('../Utils/logger');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../Constants/config');

const NODE_ENV = process.env.NODE_ENV || 'dev';
const JWT_SECRET = envConfig[NODE_ENV].JWT_SECRET;

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return responseHelper.error(res, ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.UNAUTHORIZED);
      }
      
      next();
    } catch (error) {
      logger.error(`Auth middleware error: ${error.message}`);
      return responseHelper.error(res, ERROR_MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
    }
  } else {
    return responseHelper.error(res, ERROR_MESSAGES.NO_TOKEN, HTTP_STATUS.UNAUTHORIZED);
  }
};

module.exports = { protect };
