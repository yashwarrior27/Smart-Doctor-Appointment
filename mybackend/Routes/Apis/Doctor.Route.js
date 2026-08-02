const express = require('express');
const {
  CreateAvailability,
  GetUniqueDoctorIds,
  GetDoctorDates,
  GetDoctorSlots
} = require('../../Controllers/Doctor.Controller');

const Route = express.Router();

/**
 * @swagger
 * tags:
 *   name: Doctor
 *   description: Doctor availability scheduling and time slot management APIs
 */

/**
 * @swagger
 * /api/v1/doctor/availability:
 *   post:
 *     summary: Create Doctor Availability Schedule & Generate Slots
 *     description: Configures a doctor's work window for a specific date and automatically generates individual time slots.
 *     tags: [Doctor]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - doctorId
 *               - availabilityDate
 *               - startTime
 *               - endTime
 *               - slotDuration
 *             properties:
 *               doctorId:
 *                 type: integer
 *                 description: Unique numeric identifier for the doctor
 *                 example: 101
 *               availabilityDate:
 *                 type: string
 *                 format: date
 *                 description: Future date in YYYY-MM-DD format
 *                 example: "2026-08-15"
 *               startTime:
 *                 type: string
 *                 description: Schedule start time in HH:mm (24-hour format)
 *                 example: "09:00"
 *               endTime:
 *                 type: string
 *                 description: Schedule end time in HH:mm (24-hour format)
 *                 example: "17:00"
 *               slotDuration:
 *                 type: integer
 *                 enum: [15, 30, 45, 60]
 *                 description: Duration of each generated appointment slot in minutes
 *                 example: 30
 *     responses:
 *       200:
 *         description: Schedule created successfully and slots generated.
 *       400:
 *         description: Validation error or schedule overlap detected for the doctor on the specified date.
 *       500:
 *         description: Internal server error.
 */
Route.post('/availability', CreateAvailability);

/**
 * @swagger
 * /api/v1/doctor/unique:
 *   get:
 *     summary: Get Unique Doctor IDs
 *     description: Returns a list of all doctor IDs who currently have configured availability schedules.
 *     tags: [Doctor]
 *     responses:
 *       200:
 *         description: Successfully retrieved list of unique doctor IDs.
 *       500:
 *         description: Internal server error.
 */
Route.get('/unique', GetUniqueDoctorIds);

/**
 * @swagger
 * /api/v1/doctor/{doctorId}/dates:
 *   get:
 *     summary: Get Available Dates for Doctor
 *     description: Returns all distinct dates on which the specified doctor has scheduled availability.
 *     tags: [Doctor]
 *     parameters:
 *       - in: path
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numeric ID of the doctor
 *         example: 101
 *     responses:
 *       200:
 *         description: Successfully retrieved available dates.
 *       400:
 *         description: Invalid Doctor ID provided.
 *       500:
 *         description: Internal server error.
 */
Route.get('/:doctorId/dates', GetDoctorDates);

/**
 * @swagger
 * /api/v1/doctor/{doctorId}/slots:
 *   get:
 *     summary: Get Time Slots for Doctor
 *     description: Returns all time slots for the specified doctor, optionally filtered by date.
 *     tags: [Doctor]
 *     parameters:
 *       - in: path
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numeric ID of the doctor
 *         example: 101
 *       - in: query
 *         name: date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Optional date filter in YYYY-MM-DD format
 *         example: "2026-08-15"
 *     responses:
 *       200:
 *         description: Successfully retrieved time slots.
 *       400:
 *         description: Invalid Doctor ID provided.
 *       500:
 *         description: Internal server error.
 */
Route.get('/:doctorId/slots', GetDoctorSlots);

module.exports = Route;
