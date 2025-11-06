const mongoose = require("mongoose");
const { RoomType, RoomStatus, RatePlan } = require('../Constants/enums');

const RoomSchema = new mongoose.Schema({
  room_no: { type: String, required: true, unique: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  room_type: { 
    type: String, 
    enum: Object.values(RoomType), 
    required: true 
  },
  capacity: { type: Number, required: true, min: 1 },
  base_rate: { type: Number, required: true, min: 0 },
  weekly_rate: { type: Number, min: 0 },
  monthly_rate: { type: Number, min: 0 },
  rate_plan: {
    type: String,
    enum: Object.values(RatePlan),
    default: RatePlan.NIGHTLY
  },
  status: {
    type: String,
    enum: Object.values(RoomStatus),
    default: RoomStatus.AVAILABLE
  },
  create_date: { type: Date, default: Date.now },
  modify_date: { type: Date },
  availability_status: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("Room", RoomSchema);
