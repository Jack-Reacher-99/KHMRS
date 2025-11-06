const mongoose = require("mongoose");

const TravelCompanyReservationSchema = new mongoose.Schema({
  travel_company: { type: mongoose.Schema.Types.ObjectId, ref: "TravelCompany", required: true },
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
  discount_rate: { type: Number, default: 0 }
});

TravelCompanyReservationSchema.index({ travel_company: 1, reservation: 1 }, { unique: true });

module.exports = mongoose.model("TravelCompanyReservation", TravelCompanyReservationSchema);
