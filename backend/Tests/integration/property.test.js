const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../server');
const Property = require('../../Models/Property');
const User = require('../../Models/User');

describe('Property API', () => {
  let authToken;
  let propertyId;
  let testUser;

  beforeEach(async () => {
    // Use unique username to avoid conflicts
    const uniqueId = Date.now() + Math.random();
    const username = `propadmin${uniqueId}`;
    const email = `prop${uniqueId}@test.com`;
    
    // Create admin user via registration endpoint
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        username,
        first_name: 'Property',
        last_name: 'Admin',
        email,
        password: 'Test@1234',
        role: 'ADMIN'
      });

    authToken = registerResponse.body.data.token;
    testUser = registerResponse.body.data.user;
  });

  afterAll(async () => {
    await Property.deleteMany({});
    await User.deleteMany({});
  });

  describe('POST /api/properties', () => {
    test('should create a new property with valid data', async () => {
      const propertyData = {
        property_name: 'Grand Hotel',
        contact_no: '+94712345678',
        location: 'Colombo, Sri Lanka'
      };

      const response = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(propertyData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.property_name).toBe(propertyData.property_name);
      expect(response.body.data.contact_no).toBe(propertyData.contact_no);
      expect(response.body.data.location).toBe(propertyData.location);
      expect(response.body.data.availability_status).toBe(true);

      propertyId = response.body.data._id;
    });

    test('should reject property with invalid phone number', async () => {
      const propertyData = {
        property_name: 'Invalid Hotel',
        contact_no: 'invalid-phone',
        location: 'Test Location'
      };

      const response = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(propertyData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });

    test('should reject property with missing required fields', async () => {
      const propertyData = {
        property_name: 'Incomplete Hotel'
      };

      const response = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(propertyData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });

    test('should reject property with name too short', async () => {
      const propertyData = {
        property_name: 'A',
        contact_no: '+94712345678',
        location: 'Test Location'
      };

      const response = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(propertyData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });

    test('should reject unauthorized request', async () => {
      const propertyData = {
        property_name: 'Unauthorized Hotel',
        contact_no: '+94712345678',
        location: 'Test Location'
      };

      const response = await request(app)
        .post('/api/properties')
        .send(propertyData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/properties', () => {
    test('should get all properties', async () => {
      // Create a property first
      await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          property_name: 'Test Property',
          contact_no: '+94712345678',
          location: 'Test Location'
        });

      const response = await request(app)
        .get('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('should reject unauthorized request', async () => {
      const response = await request(app)
        .get('/api/properties')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/properties/:id', () => {
    test('should get property by ID', async () => {
      // Create a property first
      const createResponse = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          property_name: 'Grand Hotel',
          contact_no: '+94712345678',
          location: 'Colombo, Sri Lanka'
        });
      
      const propertyId = createResponse.body.data._id;

      const response = await request(app)
        .get(`/api/properties/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(propertyId);
      expect(response.body.data.property_name).toBe('Grand Hotel');
    });

    test('should return 404 for non-existent property', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/properties/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });

    test('should return 500 for invalid ID format', async () => {
      const response = await request(app)
        .get('/api/properties/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/properties/:id', () => {
    test('should update property', async () => {
      // Create a property first
      const createResponse = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          property_name: 'Original Hotel',
          contact_no: '+94712345678',
          location: 'Colombo, Sri Lanka'
        });
      
      const propertyId = createResponse.body.data._id;

      const updateData = {
        property_name: 'Grand Hotel Updated',
        contact_no: '+94719999999',
        location: 'Kandy, Sri Lanka'
      };

      const response = await request(app)
        .put(`/api/properties/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.property_name).toBe(updateData.property_name);
      expect(response.body.data.contact_no).toBe(updateData.contact_no);
      expect(response.body.data.location).toBe(updateData.location);
    });

    test('should return 404 for non-existent property', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .put(`/api/properties/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ property_name: 'Test' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/properties/:id', () => {
    test('should delete property', async () => {
      // Create a property first
      const createResponse = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          property_name: 'To Be Deleted',
          contact_no: '+94712345678',
          location: 'Test Location'
        });
      
      const propertyId = createResponse.body.data._id;

      const response = await request(app)
        .delete(`/api/properties/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');
    });

    test('should return 404 for already deleted property', async () => {
      // Create and delete a property
      const createResponse = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          property_name: 'To Be Deleted Twice',
          contact_no: '+94712345678',
          location: 'Test Location'
        });
      
      const propertyId = createResponse.body.data._id;
      
      // Delete once
      await request(app)
        .delete(`/api/properties/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      // Try to delete again
      const response = await request(app)
        .delete(`/api/properties/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    test('should return 404 for non-existent property', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .delete(`/api/properties/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
