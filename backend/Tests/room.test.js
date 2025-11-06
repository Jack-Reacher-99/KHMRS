const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("../server");
const Room = require("../Models/Room"); // Capital M
const Property = require("../Models/Property");

// Load environment variables
dotenv.config({ path: ".env.test" });

let propertyId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  // Create a property for the room
  const property = await Property.create({
    property_name: "Test Prop",
    contact_no: "0771234567",
    location: "Kandy",
  });
  propertyId = property._id;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe("Room API", () => {
  let roomId;

  it("should create a new room", async () => {
    const res = await request(app)
      .post("/api/rooms")
      .send({
        room_no: "101",
        property: propertyId,
        room_type: "Deluxe",
        capacity: 2,
        base_rate: 5000,
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("_id");
    roomId = res.body._id;
  });

  it("should fetch all rooms", async () => {
    const res = await request(app).get("/api/rooms");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("should fetch room by ID", async () => {
    const res = await request(app).get(`/api/rooms/${roomId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("room_no", "101");
  });

  it("should update room", async () => {
    const res = await request(app)
      .put(`/api/rooms/${roomId}`)
      .send({ capacity: 3 });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("capacity", 3);
  });

  it("should delete room", async () => {
    const res = await request(app).delete(`/api/rooms/${roomId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("message", "Room deleted successfully");
  });
});
