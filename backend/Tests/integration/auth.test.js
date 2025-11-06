/**
 * Integration Tests for Authentication
 * Tests user registration, login, and JWT authentication
 */

const request = require('supertest');
const app = require('../../server');
const User = require('../../Models/User');

describe('Authentication API', () => {
  describe('POST /api/auth/register', () => {
    test('should register a new user successfully', async () => {
      const userData = {
        username: 'testuser1',
        first_name: 'Test',
        last_name: 'User',
        email: 'test1@example.com',
        password: 'Test@1234',
        role: 'CUSTOMER'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('username', 'testuser1');
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    test('should reject duplicate username', async () => {
      const userData = {
        username: 'duplicate',
        first_name: 'Test',
        last_name: 'User',
        email: 'test2@example.com',
        password: 'Test@1234',
        role: 'CUSTOMER'
      };

      // Create first user
      await request(app)
        .post('/api/auth/register')
        .send(userData);

      // Try to create duplicate
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });

    test('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should hash password before saving', async () => {
      const userData = {
        username: 'secureuser',
        first_name: 'Secure',
        last_name: 'User',
        email: 'secure@example.com',
        password: 'Test@1234',
        role: 'CUSTOMER'
      };

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const user = await User.findOne({ username: 'secureuser' });
      expect(user.password).not.toBe('Test@1234');
      expect(user.password).toHaveLength(60); // bcrypt hash length
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'loginuser',
          first_name: 'Login',
          last_name: 'User',
          email: 'login@example.com',
          password: 'Test@1234',
          role: 'CUSTOMER'
        });
    });

    test('should login with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'loginuser',
          password: 'Test@1234'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('username', 'loginuser');
    });

    test('should reject incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'loginuser',
          password: 'WrongPassword'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid credentials');
    });

    test('should reject non-existent username', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'nonexistent',
          password: 'Test@1234'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should return JWT token with correct payload', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'loginuser',
          password: 'Test@1234'
        });

      const token = response.body.data.token;
      const jwt = require('jsonwebtoken');
      const envConfig = require('../../config.json');
      const decoded = jwt.verify(token, envConfig.test.JWT_SECRET);

      expect(decoded).toHaveProperty('id');
      expect(decoded).toHaveProperty('role');
    });
  });

  describe('Protected Routes', () => {
    let authToken;
    let userId;

    beforeEach(async () => {
      // Create and login a user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'protecteduser',
          first_name: 'Protected',
          last_name: 'User',
          email: 'protected@example.com',
          password: 'Test@1234',
          role: 'ADMIN'
        });

      authToken = registerResponse.body.data.token;
      userId = registerResponse.body.data.user._id;
    });

    test('should access protected route with valid token', async () => {
      const response = await request(app)
        .get('/api/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    test('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/properties')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('no token');
    });

    test('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/properties')
        .set('Authorization', 'Bearer invalidtoken123')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Role-Based Access Control', () => {
    let customerToken, adminToken;

    beforeEach(async () => {
      // Create customer user
      const customerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'customer',
          first_name: 'Customer',
          last_name: 'User',
          email: 'customer@example.com',
          password: 'Test@1234',
          role: 'CUSTOMER'
        });
      customerToken = customerResponse.body.data.token;

      // Create admin user
      const adminResponse = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'admin',
          first_name: 'Admin',
          last_name: 'User',
          email: 'admin@example.com',
          password: 'Test@1234',
          role: 'ADMIN'
        });
      adminToken = adminResponse.body.data.token;
    });

    test('should allow admin to access admin routes', async () => {
      const response = await request(app)
        .get('/api/properties')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    test('should allow customer to access customer routes', async () => {
      const response = await request(app)
        .get('/api/customers')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
});
