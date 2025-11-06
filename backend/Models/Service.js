const mongoose = require("mongoose");
const { ServiceType } = require('../Constants/enums');

const ServiceSchema = new mongoose.Schema({
  reservation: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Reservation", 
    required: true 
  },
  service_type: { 
    type: String, 
    enum: Object.values(ServiceType),
    required: true 
  },
  description: {
    type: String,
    trim: true
  },
  amount: { 
    type: Number, 
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    default: 1,
    min: 1
  },
  service_date: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model("Service", ServiceSchema);
