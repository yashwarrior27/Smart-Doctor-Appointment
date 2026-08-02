const request = require('supertest');
const app = require('../index');
const knex = require('../Models/db');

describe('Root & System Routes API Tests', () => {
  afterAll(async () => {
    await knex.destroy();
  });

  test('GET / - Root Health Check', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', true);
    expect(res.body).toHaveProperty('message', 'MyBackend API Microservice is running');
    expect(res.body).toHaveProperty('version', '1.0.0');
  });

  test('GET /api - Smart Doctor API base route', async () => {
    const res = await request(app).get('/api');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', true);
    expect(res.body).toHaveProperty('message', 'Smart Doctor API Server is working....');
  });

  test('GET /api-docs/ - Swagger Documentation UI', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.statusCode).toEqual(200);
    expect(res.text).toContain('Swagger UI');
  });
});
