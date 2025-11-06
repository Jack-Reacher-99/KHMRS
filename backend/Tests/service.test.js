const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("../server");
const Reservation = require("../Models/Reservation");
const Service = require("../Models/Service");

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

describe("Service API", () => {
  let serviceId;

  it("should add service to reservation", async () => {
    const res = await request(app).post("/api/services").send({ reservation: reservationId, service_type: "Spa", amount: 500 });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("_id");
    serviceId = res.body._id;
  });

  it("should get all services", async () => {
    const res = await request(app).get("/api/services");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should update service", async () => {
    const res = await request(app).put(`/api/services/${serviceId}`).send({ amount: 600 });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("amount", 600);
  });

  it("should delete service", async () => {
    const res = await request(app).delete(`/api/services/${serviceId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("message", "Service deleted successfully");
  });
});
