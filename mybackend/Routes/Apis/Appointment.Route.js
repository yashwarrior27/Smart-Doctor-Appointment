const express = require('express');
const { BookAppointment, GetBookingDetails } = require('../../Controllers/Appointment.Controller');

const Route = express.Router();

/**
 * @swagger
 * tags:
 *   name: Appointment
 *   description: Appointment booking and management
 */

/**
 * @swagger
 * /api/v1/appointment/book:
 *   post:
 *     summary: Book an appointment for an available slot
 *     tags: [Appointment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - slotId
 *               - patientName
 *               - patientEmail
 *               - patientPhone
 *             properties:
 *               slotId:
 *                 type: integer
 *                 example: 1
 *               patientName:
 *                 type: string
 *                 example: "John Doe"
 *               patientEmail:
 *                 type: string
 *                 example: "john.doe@example.com"
 *               patientPhone:
 *                 type: string
 *                 example: "9876543210"
 *               notes:
 *                 type: string
 *                 example: "General Checkup"
 *     responses:
 *       200:
 *         description: Appointment booked successfully
 *       400:
 *         description: Validation error or slot already booked
 *       404:
 *         description: Slot not found
 */
Route.post('/book', BookAppointment);

/**
 * @swagger
 * /api/v1/appointment/{bookingId}:
 *   get:
 *     summary: Get details of a booked appointment
 *     tags: [Appointment]
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Booking details retrieved successfully
 *       400:
 *         description: Invalid Booking ID
 *       404:
 *         description: Booking not found
 */
Route.get('/:bookingId', GetBookingDetails);

module.exports = Route;
