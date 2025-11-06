const mongoose = require("mongoose");
const { VALIDATION, REGEX_PATTERNS } = require('../Constants/config');

const PropertySchema = new mongoose.Schema({
  property_name: { 
    type: String, 
    required: true,
    minlength: VALIDATION.MIN_NAME_LENGTH,
    maxlength: VALIDATION.MAX_NAME_LENGTH,
    trim: true
  },
  contact_no: { 
    type: String, 
    required: true,
    validate: {
      validator: function(v) {
        return REGEX_PATTERNS.PHONE.test(v);
      },
      message: 'Invalid phone number format'
    }
  },
  location: { 
    type: String, 
    required: true,
    trim: true
  },
  create_date: { type: Date, default: Date.now },
  modify_date: { type: Date },
  availability_status: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("Property", PropertySchema);
