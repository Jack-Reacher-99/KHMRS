const express = require("express");
const router = express.Router();
const roomController = require("../Controllers/roomController");

// Custom query routes (must come before /:id to avoid conflicts)
router.get("/type/:type", roomController.getRoomsByType);
router.get("/availability", roomController.getRoomsByAvailability); // query: ?available=true
router.get("/capacity", roomController.getRoomsByCapacity); // query: ?min=2
router.get("/baserate", roomController.getRoomsByBaseRate); // query: ?min=1000&max=5000

// CRUD routes
router.post("/", roomController.createRoom);
router.get("/", roomController.getAllRooms);
router.get("/:id", roomController.getRoomById);
router.put("/:id", roomController.updateRoom);
router.delete("/:id", roomController.deleteRoom);

module.exports = router;
