const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("../server");
const TravelCompany = require("../Models/TravelCompany");

// Load environment variables
dotenv.config({ path: ".env.test" });

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe("TravelCompany API", () => {
  let companyId;

  it("should create travel company", async () => {
    const res = await request(app)
      .post("/api/travelcompanies")
      .send({ name: "Jetwing Tours" });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("_id");
    companyId = res.body._id;
  });

  it("should fetch all travel companies", async () => {
    const res = await request(app).get("/api/travelcompanies");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should update travel company", async () => {
    const res = await request(app)
      .put(`/api/travelcompanies/${companyId}`)
      .send({ name: "Jetwing Holidays" });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("name", "Jetwing Holidays");
  });

  it("should delete travel company", async () => {
    const res = await request(app).delete(`/api/travelcompanies/${companyId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("message", "Travel company deleted successfully");
  });
});
