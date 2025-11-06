const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("../server");
const Property = require("../Models/Property");
 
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

describe("Property API", () => {
  let propertyId;

  it("should create a new property", async () => {
    const res = await request(app)
      .post("/api/properties")
      .send({
        property_name: "Hotel Paradise",
        contact_no: "0771112223",
        location: "Colombo",
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("_id");
    propertyId = res.body._id;
  });

  it("should get all properties", async () => {
    const res = await request(app).get("/api/properties");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should get property by id", async () => {
    const res = await request(app).get(`/api/properties/${propertyId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("property_name", "Hotel Paradise");
  });

  it("should update property", async () => {
    const res = await request(app)
      .put(`/api/properties/${propertyId}`)
      .send({ contact_no: "0779998887" });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("contact_no", "0779998887");
  });

  it("should delete property", async () => {
    const res = await request(app).delete(`/api/properties/${propertyId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("message", "Property deleted successfully");
  });
});
