const mongoose = require("mongoose");

const TravelCompanySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }
});

module.exports = mongoose.model("TravelCompany", TravelCompanySchema);
