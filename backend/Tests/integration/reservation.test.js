/**
 * Integration Tests for Reservation Lifecycle
 * Tests create, modify, cancel, check-in, checkout, no-show, and auto-cancel
 */

const request = require('supertest');
const app = require('../../server');
const User = require('../../Models/User');
const Customer = require('../../Models/Customer');
const Property = require('../../Models/Property');
const Room = require('../../Models/Room');
const Reservation = require('../../Models/Reservation');
const { ReservationStatus } = require('../../Constants/enums');

describe('Reservation API', () => {
  let authToken;
  let clerkToken;
  let userId, customerId, propertyId, roomId;

  beforeEach(async () => {
    // Create admin user
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'admin',
        first_name: 'Admin',
        last_name: 'User',
        email: 'admin@test.com',
        password: 'Admin@1234',
        role: 'ADMIN'
      });
    authToken = adminResponse.body.data.token;
    userId = adminResponse.body.data.user._id;

    // Create clerk user
    const clerkResponse = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'clerk',
        first_name: 'Clerk',
        last_name: 'User',
        email: 'clerk@test.com',
        password: 'Clerk@1234',
        role: 'CLERK'
      });
    clerkToken = clerkResponse.body.data.token;

    // Create customer
    const customerData = {
      NIC: '123456789V',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@test.com',
      contact_no: '+94771234567'
    };
    const customerResponse = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${authToken}`)
      .send(customerData);
    customerId = customerResponse.body.data._id;

    // Create property
    const propertyData = {
      property_name: 'Test Hotel',
      contact_no: '+94112345678',
      location: 'Colombo',
      availability_status: true
    };
    const propertyResponse = await request(app)
      .post('/api/properties')
      .set('Authorization', `Bearer ${authToken}`)
      .send(propertyData);
    propertyId = propertyResponse.body.data._id;

    // Create room
    const roomData = {
      room_no: 'R101',
      property: propertyId,
      room_type: 'DELUXE',
      capacity: 2,
      base_rate: 5000,
      availability_status: true
    };
    const roomResponse = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${authToken}`)
      .send(roomData);
    roomId = roomResponse.body.data._id;
  });

  describe('POST /api/reservations - Create Reservation', () => {
    test('should create pending reservation without credit card', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 2);

      const reservationData = {
        user: userId,
        customer: customerId,
        check_in_date: tomorrow,
        check_out_date: dayAfter,
        guests: 2,
        rooms: [roomId],
        status: 'PENDING'
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reservationData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('confirmation_number');
      expect(response.body.data.status).toBe('PENDING');
    });

    test('should create guaranteed reservation with credit card', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 2);

      const reservationData = {
        user: userId,
        customer: customerId,
        check_in_date: tomorrow,
        check_out_date: dayAfter,
        guests: 2,
        rooms: [roomId],
        status: 'GUARANTEED',
        payment_hold: true,
        credit_card_token: 'test_card_token_12345'
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reservationData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('GUARANTEED');
      expect(response.body.data.payment_hold).toBe(true);
    });

    test('should reject reservation with invalid date range', async () => {
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const reservationData = {
        user: userId,
        customer: customerId,
        check_in_date: today,
        check_out_date: yesterday,
        guests: 2,
        rooms: [roomId]
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reservationData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid date range');
    });

    test('should reject reservation exceeding room capacity', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 2);

      const reservationData = {
        user: userId,
        customer: customerId,
        check_in_date: tomorrow,
        check_out_date: dayAfter,
        guests: 5, // Room capacity is 2
        rooms: [roomId]
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reservationData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('capacity');
    });
  });

  describe('GET /api/reservations - Get Reservations', () => {
    beforeEach(async () => {
      // Create test reservation
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 2);

      await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: tomorrow,
          check_out_date: dayAfter,
          guests: 2,
          rooms: [roomId]
        });
    });

    test('should get all reservations', async () => {
      const response = await request(app)
        .get('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('should get reservation by ID', async () => {
      const allReservations = await request(app)
        .get('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`);

      const reservationId = allReservations.body.data[0]._id;

      const response = await request(app)
        .get(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(reservationId);
    });

    test('should filter reservations by status', async () => {
      const response = await request(app)
        .get('/api/reservations')
        .query({ status: 'PENDING' })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach(reservation => {
        expect(reservation.status).toBe('PENDING');
      });
    });
  });

  describe('PUT /api/reservations/:id - Modify Reservation', () => {
    let reservationId;

    beforeEach(async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 2);

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: tomorrow,
          check_out_date: dayAfter,
          guests: 2,
          rooms: [roomId]
        });

      reservationId = response.body.data._id;
    });

    test('should modify reservation dates', async () => {
      const newCheckOut = new Date();
      newCheckOut.setDate(newCheckOut.getDate() + 5);

      const response = await request(app)
        .put(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          check_out_date: newCheckOut
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(new Date(response.body.data.check_out_date).toDateString())
        .toBe(newCheckOut.toDateString());
    });

    test('should track audit trail for modifications', async () => {
      const newGuests = 1;

      const response = await request(app)
        .put(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          guests: newGuests
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('audit_trail');
      expect(Array.isArray(response.body.data.audit_trail)).toBe(true);
    });
  });

  describe('DELETE /api/reservations/:id - Cancel Reservation', () => {
    let reservationId;

    beforeEach(async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 2);

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: tomorrow,
          check_out_date: dayAfter,
          guests: 2,
          rooms: [roomId]
        });

      reservationId = response.body.data._id;
    });

    test('should cancel reservation', async () => {
      const response = await request(app)
        .delete(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CANCELLED');
    });

    test('should release room after cancellation', async () => {
      await request(app)
        .delete(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`);

      const roomResponse = await request(app)
        .get(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(roomResponse.body.data.availability_status).toBe(true);
    });
  });

  describe('POST /api/reservations/:id/checkin - Check-in', () => {
    let reservationId;

    beforeEach(async () => {
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: today,
          check_out_date: tomorrow,
          guests: 2,
          rooms: [roomId],
          status: 'CONFIRMED'
        });

      reservationId = response.body.data._id;
    });

    test('should check-in guest with reservation', async () => {
      const response = await request(app)
        .post(`/api/reservations/${reservationId}/checkin`)
        .set('Authorization', `Bearer ${clerkToken}`)
        .send({
          assigned_room: roomId
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CHECKED_IN');
    });

    test('should update room status to occupied', async () => {
      await request(app)
        .post(`/api/reservations/${reservationId}/checkin`)
        .set('Authorization', `Bearer ${clerkToken}`)
        .send({
          assigned_room: roomId
        });

      const roomResponse = await request(app)
        .get(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(roomResponse.body.data.status).toBe('OCCUPIED');
    });
  });

  describe('POST /api/reservations/:id/checkout - Check-out', () => {
    let reservationId;

    beforeEach(async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const today = new Date();

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: yesterday,
          check_out_date: today,
          guests: 2,
          rooms: [roomId],
          status: 'CHECKED_IN'
        });

      reservationId = response.body.data._id;
    });

    test('should check-out guest and create billing record', async () => {
      const response = await request(app)
        .post(`/api/reservations/${reservationId}/checkout`)
        .set('Authorization', `Bearer ${clerkToken}`)
        .send({
          payment_method: 'CASH',
          amount_paid: 5000
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CHECKED_OUT');
      expect(response.body.data).toHaveProperty('billing_record');
    });

    test('should release room after checkout', async () => {
      await request(app)
        .post(`/api/reservations/${reservationId}/checkout`)
        .set('Authorization', `Bearer ${clerkToken}`)
        .send({
          payment_method: 'CASH',
          amount_paid: 5000
        });

      const roomResponse = await request(app)
        .get(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(roomResponse.body.data.availability_status).toBe(true);
    });
  });

  describe('Automated Tasks', () => {
    test('should auto-cancel pending reservations at 7 PM', async () => {
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Create pending reservation for today
      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: today,
          check_out_date: tomorrow,
          guests: 2,
          rooms: [roomId],
          status: 'PENDING'
        });

      const reservationId = response.body.data._id;

      // Simulate auto-cancel job
      const cancelResponse = await request(app)
        .post('/api/reservations/auto-cancel')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify reservation was cancelled
      const checkResponse = await request(app)
        .get(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(checkResponse.body.data.status).toBe('AUTO_CANCELLED');
    });

    test('should mark no-shows and create billing', async () => {
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Create guaranteed reservation for today
      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          user: userId,
          customer: customerId,
          check_in_date: today,
          check_out_date: tomorrow,
          guests: 2,
          rooms: [roomId],
          status: 'GUARANTEED',
          payment_hold: true
        });

      const reservationId = response.body.data._id;

      // Simulate no-show check
      const noShowResponse = await request(app)
        .post('/api/reservations/check-noshows')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify no-show status and billing
      const checkResponse = await request(app)
        .get(`/api/reservations/${reservationId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(checkResponse.body.data.status).toBe('NO_SHOW');
      expect(checkResponse.body.data).toHaveProperty('billing_record');
    });
  });
});
