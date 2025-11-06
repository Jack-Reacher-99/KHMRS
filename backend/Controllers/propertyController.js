const Property = require("../Models/Property");
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../Constants/config');

// Create a new property
exports.createProperty = async (req, res) => {
  try {
    logger.info(`Creating property: ${req.body.property_name}`);
    const property = await Property.create(req.body);
    logger.info(`Property created successfully: ${property._id}`);
    responseHelper.success(res, property, SUCCESS_MESSAGES.CREATED, HTTP_STATUS.CREATED);
  } catch (err) {
    logger.error(`Error creating property: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get all properties
exports.getAllProperties = async (req, res) => {
  try {
    logger.info('Fetching all properties');
    const properties = await Property.find();
    responseHelper.success(res, properties, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching properties: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get property by ID
exports.getPropertyById = async (req, res) => {
  try {
    logger.info(`Fetching property with ID: ${req.params.id}`);
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      logger.warn(`Property not found: ${req.params.id}`);
      return responseHelper.error(res, 'Property not found', HTTP_STATUS.NOT_FOUND);
    }
    
    responseHelper.success(res, property, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching property: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Update property
exports.updateProperty = async (req, res) => {
  try {
    logger.info(`Updating property: ${req.params.id}`);
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    if (!property) {
      logger.warn(`Property not found for update: ${req.params.id}`);
      return responseHelper.error(res, 'Property not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Property updated successfully: ${req.params.id}`);
    responseHelper.success(res, property, SUCCESS_MESSAGES.UPDATED);
  } catch (err) {
    logger.error(`Error updating property: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Delete property
exports.deleteProperty = async (req, res) => {
  try {
    logger.info(`Deleting property: ${req.params.id}`);
    const property = await Property.findByIdAndDelete(req.params.id);
    
    if (!property) {
      logger.warn(`Property not found for deletion: ${req.params.id}`);
      return responseHelper.error(res, 'Property not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Property deleted successfully: ${req.params.id}`);
    responseHelper.success(res, null, SUCCESS_MESSAGES.DELETED);
  } catch (err) {
    logger.error(`Error deleting property: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
