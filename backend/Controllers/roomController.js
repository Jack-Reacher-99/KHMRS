const Room = require("../Models/Room");
const logger = require('../Utils/logger');
const { responseHelper } = require('../Utils/helpers');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../Constants/config');
const { RoomType, RoomStatus } = require('../Constants/enums');

const DEFAULT_MIN_CAPACITY = 1;
const DEFAULT_MIN_RATE = 0;
const DEFAULT_MAX_RATE = 1000000;

// Create a new room
exports.createRoom = async (req, res) => {
  try {
    logger.info(`Creating room: ${req.body.room_no}`);
    const room = await Room.create(req.body);
    logger.info(`Room created successfully: ${room._id}`);
    responseHelper.success(res, room, SUCCESS_MESSAGES.CREATED, HTTP_STATUS.CREATED);
  } catch (err) {
    logger.error(`Error creating room: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get all rooms
exports.getAllRooms = async (req, res) => {
  try {
    logger.info('Fetching all rooms');
    const rooms = await Room.find().populate("property");
    responseHelper.success(res, rooms, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching rooms: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get room by ID
exports.getRoomById = async (req, res) => {
  try {
    logger.info(`Fetching room with ID: ${req.params.id}`);
    const room = await Room.findById(req.params.id).populate("property");
    
    if (!room) {
      logger.warn(`Room not found: ${req.params.id}`);
      return responseHelper.error(res, 'Room not found', HTTP_STATUS.NOT_FOUND);
    }
    
    responseHelper.success(res, room, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching room: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Update room
exports.updateRoom = async (req, res) => {
  try {
    logger.info(`Updating room: ${req.params.id}`);
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    if (!room) {
      logger.warn(`Room not found for update: ${req.params.id}`);
      return responseHelper.error(res, 'Room not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Room updated successfully: ${req.params.id}`);
    responseHelper.success(res, room, SUCCESS_MESSAGES.UPDATED);
  } catch (err) {
    logger.error(`Error updating room: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Delete room
exports.deleteRoom = async (req, res) => {
  try {
    logger.info(`Deleting room: ${req.params.id}`);
    const room = await Room.findByIdAndDelete(req.params.id);
    
    if (!room) {
      logger.warn(`Room not found for deletion: ${req.params.id}`);
      return responseHelper.error(res, 'Room not found', HTTP_STATUS.NOT_FOUND);
    }
    
    logger.info(`Room deleted successfully: ${req.params.id}`);
    responseHelper.success(res, null, SUCCESS_MESSAGES.DELETED);
  } catch (err) {
    logger.error(`Error deleting room: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get rooms by type
exports.getRoomsByType = async (req, res) => {
  try {
    const roomType = req.params.type.toUpperCase();
    logger.info(`Fetching rooms of type: ${roomType}`);
    
    // Validate room type
    if (!Object.values(RoomType).includes(roomType)) {
      logger.warn(`Invalid room type: ${roomType}`);
      return responseHelper.error(res, 'Invalid room type', HTTP_STATUS.BAD_REQUEST);
    }
    
    const rooms = await Room.find({ room_type: roomType }).populate("property");
    responseHelper.success(res, rooms, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching rooms by type: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get rooms by availability
exports.getRoomsByAvailability = async (req, res) => {
  try {
    const available = req.query.available === "true";
    logger.info(`Fetching rooms with availability: ${available}`);
    const rooms = await Room.find({ availability_status: available }).populate("property");
    responseHelper.success(res, rooms, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching rooms by availability: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get rooms by capacity (greater than or equal to)
exports.getRoomsByCapacity = async (req, res) => {
  try {
    const minCapacity = parseInt(req.query.min) || DEFAULT_MIN_CAPACITY;
    logger.info(`Fetching rooms with minimum capacity: ${minCapacity}`);
    const rooms = await Room.find({ capacity: { $gte: minCapacity } }).populate("property");
    responseHelper.success(res, rooms, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching rooms by capacity: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// Get rooms by base rate range
exports.getRoomsByBaseRate = async (req, res) => {
  try {
    const min = parseFloat(req.query.min) || DEFAULT_MIN_RATE;
    const max = parseFloat(req.query.max) || DEFAULT_MAX_RATE;
    logger.info(`Fetching rooms with rate range: ${min} - ${max}`);
    const rooms = await Room.find({ base_rate: { $gte: min, $lte: max } }).populate("property");
    responseHelper.success(res, rooms, SUCCESS_MESSAGES.FETCHED);
  } catch (err) {
    logger.error(`Error fetching rooms by base rate: ${err.message}`);
    responseHelper.error(res, err.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
