const request = require('supertest');
const app = require('../index');
const knex = require('../Models/db');

describe('Appointment Booking API Tests', () => {
  const testDoctorId = 98766;
  const futureDateObj = new Date();
  futureDateObj.setDate(futureDateObj.getDate() + 35);
  const year = futureDateObj.getFullYear();
  const month = String(futureDateObj.getMonth() + 1).padStart(2, '0');
  const day = String(futureDateObj.getDate()).padStart(2, '0');
  const testFutureDate = `${year}-${month}-${day}`;

  let createdSlotId;
  let createdBookingId;

  beforeAll(async () => {
    // Setup availability and slot for testing appointment booking
    const [availId] = await knex('doctor_availabilities').insert({
      doctor_id: testDoctorId,
      availability_date: testFutureDate,
      start_time: '14:00',
      end_time: '15:00',
      slot_duration: 30
    });

    const [slotId] = await knex('slots').insert({
      availability_id: availId,
      doctor_id: testDoctorId,
      slot_date: testFutureDate,
      start_time: '14:00',
      end_time: '14:30',
      status: 'AVAILABLE'
    });

    createdSlotId = slotId;
  });

  afterAll(async () => {
    // Clean up created booking, slot, and availability records
    if (createdBookingId) {
      await knex('bookings').where('id', createdBookingId).del();
    }
    const availabilities = await knex('doctor_availabilities').where('doctor_id', testDoctorId);
    const availIds = availabilities.map((a) => a.id);
    if (availIds.length > 0) {
      await knex('bookings').whereIn('doctor_id', [testDoctorId]).del();
      await knex('slots').whereIn('availability_id', availIds).del();
      await knex('doctor_availabilities').where('doctor_id', testDoctorId).del();
    }
    await knex.destroy();
  });

  describe('POST /api/v1/appointment/book', () => {
    test('should reject payload with missing fields', async () => {
      const res = await request(app)
        .post('/api/v1/appointment/book')
        .send({ slotId: createdSlotId });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('required');
    });

    test('should reject payload with invalid email address', async () => {
      const res = await request(app)
        .post('/api/v1/appointment/book')
        .send({
          slotId: createdSlotId,
          patientName: 'Test Patient',
          patientEmail: 'invalid-email',
          patientPhone: '9876543210'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('valid email');
    });

    test('should reject payload with invalid phone number', async () => {
      const res = await request(app)
        .post('/api/v1/appointment/book')
        .send({
          slotId: createdSlotId,
          patientName: 'Test Patient',
          patientEmail: 'patient@example.com',
          patientPhone: '123'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('Phone number must contain numeric digits only');
    });

    test('should return 404 for non-existent slotId', async () => {
      const res = await request(app)
        .post('/api/v1/appointment/book')
        .send({
          slotId: 9999999,
          patientName: 'Test Patient',
          patientEmail: 'patient@example.com',
          patientPhone: '9876543210'
        });

      expect(res.statusCode).toBe(404);
      expect(res.body.status).toBe(false);
    });

    test('should successfully book an available slot', async () => {
      const res = await request(app)
        .post('/api/v1/appointment/book')
        .send({
          slotId: createdSlotId,
          patientName: 'Test Patient',
          patientEmail: 'patient@example.com',
          patientPhone: '9876543210',
          notes: 'Automated Test Booking'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data).toHaveProperty('bookingId');
      expect(res.body.data.patientName).toBe('Test Patient');

      createdBookingId = res.body.data.bookingId;

      // Verify slot status changed to BOOKED in DB
      const updatedSlot = await knex('slots').where('id', createdSlotId).first();
      expect(updatedSlot.status).toBe('BOOKED');
    });

    test('should prevent double booking for the same slot', async () => {
      const res = await request(app)
        .post('/api/v1/appointment/book')
        .send({
          slotId: createdSlotId,
          patientName: 'Another Patient',
          patientEmail: 'another@example.com',
          patientPhone: '9876543210'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('already booked');
    });
  });

  describe('GET /api/v1/appointment/:bookingId', () => {
    test('should fetch booking details for valid bookingId', async () => {
      const res = await request(app).get(`/api/v1/appointment/${createdBookingId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data.bookingId).toBe(createdBookingId);
      expect(res.body.data.patientName).toBe('Test Patient');
      expect(res.body.data.patientEmail).toBe('patient@example.com');
    });

    test('should return 404 for non-existent bookingId', async () => {
      const res = await request(app).get('/api/v1/appointment/9999999');
      expect(res.statusCode).toBe(404);
      expect(res.body.status).toBe(false);
    });

    test('should return 400 for invalid non-numeric bookingId', async () => {
      const res = await request(app).get('/api/v1/appointment/invalid-id');
      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
    });
  });
});
