const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../server');
const Room = require('../../Models/Room');
const Property = require('../../Models/Property');
const User = require('../../Models/User');
const { RoomType } = require('../../Constants/enums');

describe('Room API', () => {
  let authToken;
  let propertyId;
  let roomId;
  let testUser;

  beforeAll(async () => {
    // Create a property once for all tests
    await Property.deleteMany({});
    const property = await Property.create({
      property_name: 'Test Hotel for Rooms',
      contact_no: '+94712345678',
      location: 'Test Location'
    });
    propertyId = property._id.toString();
  });

  beforeEach(async () => {
    // Create fresh user and token for each test
    const uniqueId = Date.now() + Math.random();
    const username = `roomadmin${uniqueId}`;
    const email = `room${uniqueId}@test.com`;
    
    // Create admin user via registration endpoint
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        username,
        first_name: 'Room',
        last_name: 'Admin',
        email,
        password: 'Test@1234',
        role: 'ADMIN'
      });

    authToken = registerResponse.body.data.token;
    testUser = registerResponse.body.data.user;
  });

  afterAll(async () => {
    await Room.deleteMany({});
    await Property.deleteMany({});
    await User.deleteMany({});
  });

  describe('POST /api/rooms', () => {
    test('should create a new room with valid data', async () => {
      const roomData = {
        room_no: 'R101',
        property: propertyId,
        room_type: RoomType.DELUXE,
        capacity: 2,
        base_rate: 5000
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(roomData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.room_no).toBe(roomData.room_no);
      expect(response.body.data.room_type).toBe(roomData.room_type);
      expect(response.body.data.capacity).toBe(roomData.capacity);
      expect(response.body.data.base_rate).toBe(roomData.base_rate);
      expect(response.body.data.availability_status).toBe(true);

      roomId = response.body.data._id;
    });

    test('should create room with different room types', async () => {
      const roomTypes = [RoomType.STANDARD, RoomType.SUITE, RoomType.EXECUTIVE];
      
      for (let i = 0; i < roomTypes.length; i++) {
        const roomData = {
          room_no: `R${102 + i}`,
          property: propertyId,
          room_type: roomTypes[i],
          capacity: 2,
          base_rate: 3000 + (i * 1000)
        };

        const response = await request(app)
          .post('/api/rooms')
          .set('Authorization', `Bearer ${authToken}`)
          .send(roomData)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.room_type).toBe(roomTypes[i]);
      }
    });

    test('should reject room with invalid room type', async () => {
      const roomData = {
        room_no: 'R999',
        property: propertyId,
        room_type: 'INVALID_TYPE',
        capacity: 2,
        base_rate: 5000
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(roomData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });

    test('should reject room with duplicate room number', async () => {
      // Create first room
      await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          room_no: 'R101',
          property: propertyId,
          room_type: RoomType.STANDARD,
          capacity: 2,
          base_rate: 5000
        });

      // Try to create duplicate
      const roomData = {
        room_no: 'R101', // Already exists
        property: propertyId,
        room_type: RoomType.STANDARD,
        capacity: 2,
        base_rate: 5000
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(roomData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });

    test('should reject room with negative capacity', async () => {
      const roomData = {
        room_no: 'R200',
        property: propertyId,
        room_type: RoomType.STANDARD,
        capacity: -1,
        base_rate: 5000
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(roomData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });

    test('should reject unauthorized request', async () => {
      const roomData = {
        room_no: 'R300',
        property: propertyId,
        room_type: RoomType.STANDARD,
        capacity: 2,
        base_rate: 5000
      };

      const response = await request(app)
        .post('/api/rooms')
        .send(roomData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/rooms', () => {
    test('should get all rooms', async () => {
      // Create a room first
      await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          room_no: 'R999',
          property: propertyId,
          room_type: RoomType.STANDARD,
          capacity: 2,
          base_rate: 3000
        });

      const response = await request(app)
        .get('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/rooms/:id', () => {
    test('should get room by ID', async () => {
      // Create a room first
      const createResponse = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          room_no: 'R101',
          property: propertyId,
          room_type: RoomType.DELUXE,
          capacity: 2,
          base_rate: 5000
        });
      
      const roomId = createResponse.body.data._id;

      const response = await request(app)
        .get(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(roomId);
      expect(response.body.data.room_no).toBe('R101');
    });

    test('should return 404 for non-existent room', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/rooms/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/rooms/type/:type', () => {
    test('should get rooms by type', async () => {
      const response = await request(app)
        .get(`/api/rooms/type/${RoomType.DELUXE}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      response.body.data.forEach(room => {
        expect(room.room_type).toBe(RoomType.DELUXE);
      });
    });

    test('should return 400 for invalid room type', async () => {
      const response = await request(app)
        .get('/api/rooms/type/INVALID_TYPE')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid room type');
    });
  });

  describe('GET /api/rooms/availability', () => {
    test('should get available rooms', async () => {
      const response = await request(app)
        .get('/api/rooms/availability?available=true')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/rooms/capacity', () => {
    test('should get rooms by minimum capacity', async () => {
      const response = await request(app)
        .get('/api/rooms/capacity?min=2')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      response.body.data.forEach(room => {
        expect(room.capacity).toBeGreaterThanOrEqual(2);
      });
    });
  });

  describe('GET /api/rooms/baserate', () => {
    test('should get rooms by base rate range', async () => {
      const response = await request(app)
        .get('/api/rooms/baserate?min=3000&max=6000')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      response.body.data.forEach(room => {
        expect(room.base_rate).toBeGreaterThanOrEqual(3000);
        expect(room.base_rate).toBeLessThanOrEqual(6000);
      });
    });
  });

  describe('PUT /api/rooms/:id', () => {
    test('should update room', async () => {
      // Create a room first
      const createResponse = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          room_no: 'R555',
          property: propertyId,
          room_type: RoomType.DELUXE,
          capacity: 2,
          base_rate: 5000
        });
      
      const roomId = createResponse.body.data._id;

      const updateData = {
        base_rate: 7000,
        capacity: 3
      };

      const response = await request(app)
        .put(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.base_rate).toBe(updateData.base_rate);
      expect(response.body.data.capacity).toBe(updateData.capacity);
    });

    test('should return 404 for non-existent room', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .put(`/api/rooms/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ base_rate: 5000 })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/rooms/:id', () => {
    test('should delete room', async () => {
      // Create a room first
      const createResponse = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          room_no: 'R777',
          property: propertyId,
          room_type: RoomType.STANDARD,
          capacity: 2,
          base_rate: 3000
        });
      
      const roomId = createResponse.body.data._id;

      const response = await request(app)
        .delete(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');
    });

    test('should return 404 for already deleted room', async () => {
      // Create and delete a room
      const createResponse = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          room_no: 'R888',
          property: propertyId,
          room_type: RoomType.STANDARD,
          capacity: 2,
          base_rate: 3000
        });
      
      const roomId = createResponse.body.data._id;
      
      // Delete once
      await request(app)
        .delete(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      // Try to delete again
      const response = await request(app)
        .delete(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
