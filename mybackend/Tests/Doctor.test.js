const request = require('supertest');
const app = require('../index');
const knex = require('../Models/db');

describe('Doctor Availability & Slot API Tests', () => {
  const testDoctorId = 98765;
  // Generate a dynamic future date
  const futureDateObj = new Date();
  futureDateObj.setDate(futureDateObj.getDate() + 30);
  const year = futureDateObj.getFullYear();
  const month = String(futureDateObj.getMonth() + 1).padStart(2, '0');
  const day = String(futureDateObj.getDate()).padStart(2, '0');
  const testFutureDate = `${year}-${month}-${day}`;

  beforeAll(async () => {
    // Cleanup any existing test data for testDoctorId
    const availabilities = await knex('doctor_availabilities').where('doctor_id', testDoctorId);
    const availIds = availabilities.map((a) => a.id);
    if (availIds.length > 0) {
      await knex('slots').whereIn('availability_id', availIds).del();
      await knex('doctor_availabilities').where('doctor_id', testDoctorId).del();
    }
  });

  afterAll(async () => {
    // Clean up created records for testDoctorId
    const availabilities = await knex('doctor_availabilities').where('doctor_id', testDoctorId);
    const availIds = availabilities.map((a) => a.id);
    if (availIds.length > 0) {
      await knex('slots').whereIn('availability_id', availIds).del();
      await knex('doctor_availabilities').where('doctor_id', testDoctorId).del();
    }
    await knex.destroy();
  });

  describe('POST /api/v1/doctor/availability', () => {
    test('should fail when required fields are missing', async () => {
      const res = await request(app)
        .post('/api/v1/doctor/availability')
        .send({ doctorId: testDoctorId });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('required');
    });

    test('should fail when availabilityDate is not in future', async () => {
      const res = await request(app)
        .post('/api/v1/doctor/availability')
        .send({
          doctorId: testDoctorId,
          availabilityDate: '2020-01-01',
          startTime: '09:00',
          endTime: '11:00',
          slotDuration: 30
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('future date');
    });

    test('should fail when endTime is before startTime', async () => {
      const res = await request(app)
        .post('/api/v1/doctor/availability')
        .send({
          doctorId: testDoctorId,
          availabilityDate: testFutureDate,
          startTime: '14:00',
          endTime: '10:00',
          slotDuration: 30
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('End time must be strictly after start time');
    });

    test('should fail for unsupported slotDuration', async () => {
      const res = await request(app)
        .post('/api/v1/doctor/availability')
        .send({
          doctorId: testDoctorId,
          availabilityDate: testFutureDate,
          startTime: '09:00',
          endTime: '11:00',
          slotDuration: 25
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('Slot duration must be 15, 30, 45, or 60 minutes');
    });

    test('should successfully create availability and generate slots', async () => {
      const res = await request(app)
        .post('/api/v1/doctor/availability')
        .send({
          doctorId: testDoctorId,
          availabilityDate: testFutureDate,
          startTime: '09:00',
          endTime: '10:00',
          slotDuration: 30
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data.doctorId).toBe(testDoctorId);
      expect(res.body.data.totalSlotsCreated).toBe(2);
      expect(res.body.data.slots).toHaveLength(2);
    });

    test('should reject overlapping availability schedule for the same doctor and date', async () => {
      const res = await request(app)
        .post('/api/v1/doctor/availability')
        .send({
          doctorId: testDoctorId,
          availabilityDate: testFutureDate,
          startTime: '09:30',
          endTime: '11:00',
          slotDuration: 30
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
      expect(res.body.message).toContain('overlapping availability window');
    });
  });

  describe('GET /api/v1/doctor/unique', () => {
    test('should return list of unique doctor IDs', async () => {
      const res = await request(app).get('/api/v1/doctor/unique');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe(true);
      expect(Array.isArray(res.body.data.doctorIds)).toBe(true);
      expect(res.body.data.doctorIds).toContain(testDoctorId);
    });
  });

  describe('GET /api/v1/doctor/:doctorId/dates', () => {
    test('should return available dates for testDoctorId', async () => {
      const res = await request(app).get(`/api/v1/doctor/${testDoctorId}/dates`);
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data.dates).toContain(testFutureDate);
    });

    test('should return 400 for invalid doctorId', async () => {
      const res = await request(app).get('/api/v1/doctor/abc/dates');
      expect(res.statusCode).toBe(400);
      expect(res.body.status).toBe(false);
    });
  });

  describe('GET /api/v1/doctor/:doctorId/slots', () => {
    test('should return generated slots for testDoctorId', async () => {
      const res = await request(app).get(`/api/v1/doctor/${testDoctorId}/slots?date=${testFutureDate}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.data.count).toBe(2);
      expect(res.body.data.slots[0].startTime).toBe('09:00');
      expect(res.body.data.slots[1].startTime).toBe('09:30');
    });
  });
});
