const Service = require("../Models/Service");
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../Constants/config');
const { ServiceType } = require('../Constants/enums');

// Create a new service
exports.createService = async (req, res) => {
  try {
    logger.info(`Creating service of type: ${req.body.service_type}`);
    const service = await Service.create(req.body);
    logger.info(`Service created successfully: ${service._id}`);
    responseHelper.success(res, service, SUCCESS_MESSAGES.CREATED, HTTP_STATUS.CREATED);
  } catch (err) {
    logger.error(`Error creating service: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get all services
exports.getAllServices = async (req, res) => {
  try {
    logger.info('Fetching all services');
    const services = await Service.find().populate("reservation");
    responseHelper.success(res, services, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching services: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get service by ID
exports.getServiceById = async (req, res) => {
  try {
    logger.info(`Fetching service with ID: ${req.params.id}`);
    const service = await Service.findById(req.params.id).populate("reservation");
    
    if (!service) {
      logger.warn(`Service not found: ${req.params.id}`);
      return responseHelper.error(res, 'Service not found', HTTP_STATUS.NOT_FOUND);
    }
    
    responseHelper.success(res, service, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching service: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Update service
exports.updateService = async (req, res) => {
  try {
    logger.info(`Updating service: ${req.params.id}`);
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    if (!service) {
      logger.warn(`Service not found for update: ${req.params.id}`);
      return responseHelper.error(res, 'Service not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Service updated successfully: ${req.params.id}`);
    responseHelper.success(res, service, SUCCESS_MESSAGES.UPDATED);
  } catch (err) {
    logger.error(`Error updating service: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Delete service
exports.deleteService = async (req, res) => {
  try {
    logger.info(`Deleting service: ${req.params.id}`);
    const service = await Service.findByIdAndDelete(req.params.id);
    
    if (!service) {
      logger.warn(`Service not found for deletion: ${req.params.id}`);
      return responseHelper.error(res, 'Service not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Service deleted successfully: ${req.params.id}`);
    responseHelper.success(res, null, SUCCESS_MESSAGES.DELETED);
  } catch (err) {
    logger.error(`Error deleting service: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get services by reservation ID
exports.getServicesByReservationId = async (req, res) => {
  try {
    logger.info(`Fetching services for reservation: ${req.params.reservationId}`);
    const services = await Service.find({ reservation: req.params.reservationId }).populate("reservation");
    responseHelper.success(res, services, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching services by reservation: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get services by type
exports.getServicesByType = async (req, res) => {
  try {
    const serviceType = req.params.type.toUpperCase();
    logger.info(`Fetching services of type: ${serviceType}`);
    
    // Validate service type
    if (!Object.values(ServiceType).includes(serviceType)) {
      logger.warn(`Invalid service type: ${serviceType}`);
      return responseHelper.error(res, 'Invalid service type', HTTP_STATUS.BAD_REQUEST);
    }
    
    const services = await Service.find({ service_type: serviceType }).populate("reservation");
    responseHelper.success(res, services, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching services by type: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
