const mongoose = require("mongoose");

const CustomerSchema = new mongoose.Schema({
  NIC: { type: String, required: true, unique: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  contact_no: { type: String, required: true },
  create_date: { type: Date, default: Date.now },
  modify_date: { type: Date }
});

module.exports = mongoose.model("Customer", CustomerSchema);
