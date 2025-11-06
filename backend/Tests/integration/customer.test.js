/**
 * Integration Tests for Customer API
 * Tests all customer CRUD operations with validation
 */

const request = require('supertest');
const app = require('../../server');
const Customer = require('../../Models/Customer');

describe('Customer API', () => {
  let authToken;
  let customerId;

  beforeEach(async () => {
    // Create admin user and get token
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'admin_test',
        email: 'admin@test.com',
        first_name: 'Admin',
        last_name: 'User',
        password: 'Admin@1234',
        role: 'ADMIN'
      });
    
    authToken = adminResponse.body.data.token;
  });

  describe('POST /api/customers - Create Customer', () => {
    test('should create a new customer successfully', async () => {
      const customerData = {
        NIC: '123456789V',
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@example.com',
        contact_no: '+94771234567'
      };

      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(customerData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.NIC).toBe(customerData.NIC);
      expect(response.body.data.email).toBe(customerData.email);
    });

    test('should reject customer with invalid email', async () => {
      const customerData = {
        NIC: '987654321V',
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'invalid-email',
        contact_no: '+94771234567'
      };

      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(customerData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('email');
    });

    test('should reject customer with invalid NIC', async () => {
      const customerData = {
        NIC: '12345', // Invalid NIC
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane@example.com',
        contact_no: '+94771234567'
      };

      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(customerData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('NIC');
    });

    test('should reject duplicate NIC', async () => {
      const customerData = {
        NIC: '111222333V',
        first_name: 'Test',
        last_name: 'User',
        email: 'test1@example.com',
        contact_no: '+94771234567'
      };

      // Create first customer
      await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send(customerData);

      // Try to create duplicate
      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          ...customerData,
          email: 'different@example.com'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('NIC already exists');
    });

    test('should reject missing required fields', async () => {
      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          NIC: '123456789V'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/customers - Get All Customers', () => {
    beforeEach(async () => {
      // Create test customers
      await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          NIC: '100200300V',
          first_name: 'Alice',
          last_name: 'Smith',
          email: 'alice@test.com',
          contact_no: '+94771111111'
        });

      await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          NIC: '200300400V',
          first_name: 'Bob',
          last_name: 'Johnson',
          email: 'bob@test.com',
          contact_no: '+94772222222'
        });
    });

    test('should get all customers with pagination', async () => {
      const response = await request(app)
        .get('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('should search customers by name', async () => {
      const response = await request(app)
        .get('/api/customers')
        .query({ search: 'Alice' })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.some(c => c.first_name === 'Alice')).toBe(true);
    });

    test('should paginate results correctly', async () => {
      const response = await request(app)
        .get('/api/customers')
        .query({ page: 1, limit: 1 })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.pagination.limit).toBe(1);
      expect(response.body.data.length).toBeLessThanOrEqual(1);
    });
  });

  describe('GET /api/customers/:id - Get Customer by ID', () => {
    beforeEach(async () => {
      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          NIC: '300400500V',
          first_name: 'Charlie',
          last_name: 'Brown',
          email: 'charlie@test.com',
          contact_no: '+94773333333'
        });
      
      customerId = response.body.data._id;
    });

    test('should get customer by ID', async () => {
      const response = await request(app)
        .get(`/api/customers/${customerId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(customerId);
      expect(response.body.data.first_name).toBe('Charlie');
    });

    test('should return 404 for non-existent customer', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      
      const response = await request(app)
        .get(`/api/customers/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('PUT /api/customers/:id - Update Customer', () => {
    beforeEach(async () => {
      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          NIC: '400500600V',
          first_name: 'David',
          last_name: 'Wilson',
          email: 'david@test.com',
          contact_no: '+94774444444'
        });
      
      customerId = response.body.data._id;
    });

    test('should update customer successfully', async () => {
      const updateData = {
        first_name: 'David Updated',
        contact_no: '+94775555555'
      };

      const response = await request(app)
        .put(`/api/customers/${customerId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.first_name).toBe(updateData.first_name);
      expect(response.body.data.contact_no).toBe(updateData.contact_no);
    });

    test('should return 404 for non-existent customer update', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      const response = await request(app)
        .put(`/api/customers/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ first_name: 'Updated' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/customers/:id - Delete Customer', () => {
    beforeEach(async () => {
      const response = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          NIC: '500600700V',
          first_name: 'Eve',
          last_name: 'Taylor',
          email: 'eve@test.com',
          contact_no: '+94776666666'
        });
      
      customerId = response.body.data._id;
    });

    test('should delete customer successfully', async () => {
      const response = await request(app)
        .delete(`/api/customers/${customerId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify customer is deleted
      const checkResponse = await request(app)
        .get(`/api/customers/${customerId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(checkResponse.body.success).toBe(false);
    });

    test('should return 404 for non-existent customer deletion', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      const response = await request(app)
        .delete(`/api/customers/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Authentication Tests', () => {
    test('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/customers')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/customers')
        .set('Authorization', 'Bearer invalid_token_123')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
