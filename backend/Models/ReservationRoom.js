const mongoose = require("mongoose");

const ReservationRoomSchema = new mongoose.Schema({
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true }
});

ReservationRoomSchema.index({ reservation: 1, room: 1 }, { unique: true });

module.exports = mongoose.model("ReservationRoom", ReservationRoomSchema);
