const mongoose = require("mongoose");
const { ReservationStatus, ReservationSource } = require('../Constants/enums');

const ReservationSchema = new mongoose.Schema({
  confirmation_number: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  rooms: [{ type: mongoose.Schema.Types.ObjectId, ref: "Room" }],
  room_assignment: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
  check_in_date: { type: Date, required: true },
  check_out_date: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1, default: 1 },
  total_amount: { type: Number, default: 0, min: 0 },
  payment_hold: { type: Boolean, default: false },
  reservation_source: {
    type: String,
    enum: Object.values(ReservationSource),
    default: ReservationSource.DIRECT
  },
  status: { 
    type: String, 
    enum: Object.values(ReservationStatus), 
    default: ReservationStatus.PENDING 
  },
  cancelled_date: { type: Date },
  cancellation_reason: { type: String },
  no_show_date: { type: Date },
  special_requests: { type: String },
  travel_company: { type: mongoose.Schema.Types.ObjectId, ref: "TravelCompany" },
  discount_percentage: { type: Number, min: 0, max: 100 },
  actual_checkin_time: { type: Date },
  actual_checkout_time: { type: Date }
}, { timestamps: true });

ReservationSchema.pre('save', async function(next) {
  if (this.isNew && !this.confirmation_number) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substr(2, 5).toUpperCase();
    this.confirmation_number = `HRS${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model("Reservation", ReservationSchema);
