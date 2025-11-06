const mongoose = require("mongoose");
const { PaymentStatus, PaymentMethod } = require('../Constants/enums');

const PaymentSchema = new mongoose.Schema({
  invoice_number: {
    type: String,
    unique: true,
    sparse: true
  },
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
  payment_method: { 
    type: String, 
    enum: Object.values(PaymentMethod),
    required: true 
  },
  amount_paid: { type: Number, required: true, min: 0 },
  room_charges: { type: Number, default: 0, min: 0 },
  service_charges: { type: Number, default: 0, min: 0 },
  tax: { type: Number, default: 0, min: 0 },
  status: {
    type: String,
    enum: Object.values(PaymentStatus),
    default: PaymentStatus.PENDING
  },
  stripe_intent_id: { type: String },
  stripe_charge_id: { type: String },
  description: { type: String },
  payment_date: { type: Date, default: Date.now }
});

PaymentSchema.pre('save', async function(next) {
  if (this.isNew && !this.invoice_number) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.invoice_number = `INV${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model("Payment", PaymentSchema);
