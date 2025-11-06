const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("../server");
const Reservation = require("../Models/Reservation");
const Room = require("../Models/Room");
const Property = require("../Models/Property");
const ReservationRoom = require("../Models/ReservationRoom");

// Load env
dotenv.config({ path: ".env.test" });

let reservationId, roomId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, { useNewUrlParser: true, useUnifiedTopology: true });

  // Create dependencies
  const property = await Property.create({ property_name: "Prop1", contact_no: "0771112222", location: "Colombo" });
  const room = await Room.create({ room_no: "201", property: property._id, room_type: "Deluxe", capacity: 2, base_rate: 5000 });
  const reservation = await Reservation.create({ user: mongoose.Types.ObjectId(), customer: mongoose.Types.ObjectId(), check_in_date: "2025-08-20", check_out_date: "2025-08-22", status: "confirmed" });

  roomId = room._id;
  reservationId = reservation._id;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe("ReservationRoom API", () => {
  let reservationRoomId;

  it("should add room to reservation", async () => {
    const res = await request(app)
      .post("/api/reservation-rooms")
      .send({ reservation: reservationId, room: roomId });
    expect(res.statusCode).toEqual(201);
    reservationRoomId = res.body._id;
  });

  it("should get all reservation-rooms", async () => {
    const res = await request(app).get("/api/reservation-rooms");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should delete reservation-room", async () => {
    const res = await request(app).delete(`/api/reservation-rooms/${reservationRoomId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("message", "Reservation room deleted successfully");
  });
});
