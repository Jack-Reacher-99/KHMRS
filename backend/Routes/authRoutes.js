const express = require("express");
const router = express.Router();
const authController = require("../Controllers/authController");
const { protect } = require("../Middleware/authMiddleware");

// Public routes
router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);
 
router.get("/", protect, authController.getAllUsers);
router.get("/:id", protect, authController.getUserById);
router.put("/:id", protect, authController.updateUser);
router.delete("/:id", protect, authController.deleteUser);

module.exports = router;
