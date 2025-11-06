/**
 * Global Test Setup
 * Initializes test environment with in-memory MongoDB
 */

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

// Setup before all tests
beforeAll(async () => {
  // Create in-memory MongoDB instance
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  // Connect to the in-memory database
  await mongoose.connect(mongoUri);

  console.log('🧪 Test Database Connected');
});

// Cleanup after all tests
afterAll(async () => {
  // Close mongoose connection
  await mongoose.disconnect();
  
  // Stop MongoDB Memory Server
  await mongoServer.stop();

  console.log('🧹 Test Database Cleaned Up');
});

// Clear all collections before each test
beforeEach(async () => {
  const collections = mongoose.connection.collections;
  
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// Increase timeout for database operations
jest.setTimeout(30000);

// Global test utilities
global.testUtils = {
  /**
   * Generate test user
   */
  generateTestUser: (role = 'CUSTOMER') => ({
    username: `testuser_${Date.now()}`,
    first_name: 'Test',
    last_name: 'User',
    email: `test_${Date.now()}@test.com`,
    password: 'Test@1234',
    role
  }),

  /**
   * Generate test customer
   */
  generateTestCustomer: () => ({
    NIC: `${Math.floor(Math.random() * 1000000000)}V`,
    first_name: 'John',
    last_name: 'Doe',
    email: `customer_${Date.now()}@test.com`,
    contact_no: '+94771234567'
  }),

  /**
   * Generate test property
   */
  generateTestProperty: () => ({
    property_name: 'Test Hotel',
    contact_no: '+94112345678',
    location: 'Colombo, Sri Lanka',
    availability_status: true
  }),

  /**
   * Generate test room
   */
  generateTestRoom: (propertyId) => ({
    room_no: `R${Math.floor(Math.random() * 1000)}`,
    property: propertyId,
    room_type: 'DELUXE',
    capacity: 2,
    base_rate: 5000,
    availability_status: true
  }),

  /**
   * Generate test reservation
   */
  generateTestReservation: (userId, customerId) => {
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 1);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 3);

    return {
      user: userId,
      customer: customerId,
      check_in_date: checkIn,
      check_out_date: checkOut,
      guests: 2,
      status: 'PENDING'
    };
  },

  /**
   * Generate JWT token for testing
   */
  generateTestToken: (userId, role = 'CUSTOMER') => {
    const jwt = require('jsonwebtoken');
    const envConfig = require('../config.json');
    const JWT_SECRET = envConfig.test.JWT_SECRET;
    
    return jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: '1h' });
  },

  /**
   * Wait for async operations
   */
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms))
};
