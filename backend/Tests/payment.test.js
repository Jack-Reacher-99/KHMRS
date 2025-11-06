const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("../server");
const Reservation = require("../Models/Reservation");
const Payment = require("../Models/Payment");

// Load env
dotenv.config({ path: ".env.test" });

let reservationId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, { useNewUrlParser: true, useUnifiedTopology: true });

  const reservation = await Reservation.create({ user: mongoose.Types.ObjectId(), customer: mongoose.Types.ObjectId(), check_in_date: "2025-08-20", check_out_date: "2025-08-22", status: "confirmed" });
  reservationId = reservation._id;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe("Payment API", () => {
  let paymentId;

  it("should create payment", async () => {
    const res = await request(app).post("/api/payments").send({ reservation: reservationId, payment_method: "card", amount_paid: 2000, payment_date: new Date() });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("_id");
    paymentId = res.body._id;
  });

  it("should get all payments", async () => {
    const res = await request(app).get("/api/payments");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should update payment", async () => {
    const res = await request(app).put(`/api/payments/${paymentId}`).send({ amount_paid: 2500 });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("amount_paid", 2500);
  });

  it("should delete payment", async () => {
    const res = await request(app).delete(`/api/payments/${paymentId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("message", "Payment deleted successfully");
  });
});
