const { ResponseBuilder } = require('../Helper/ResponseBuilder');
const db = require('../Models/db');
const yup = require('yup');

exports.BookAppointment = async (req, res) => {
  try {
    const Validator = yup.object().shape({
      slotId: yup
        .number()
        .typeError('Slot ID must be numeric')
        .positive('Slot ID must be positive')
        .required('Slot ID is required'),
      patientName: yup
        .string()
        .trim()
        .min(2, 'Patient Name must be at least 2 characters')
        .matches(/^[a-zA-Z\s]+$/, 'Patient Name can only contain letters and spaces')
        .required('Patient Name is required'),
      patientEmail: yup
        .string()
        .trim()
        .email('Please provide a valid email address (e.g. user@example.com)')
        .required('Patient Email is required'),
      patientPhone: yup
        .string()
        .trim()
        .matches(/^\d{10,15}$/, 'Phone number must contain numeric digits only (10 to 15 digits)')
        .required('Patient Phone is required'),
      notes: yup.string().trim().max(500, 'Notes cannot exceed 500 characters').nullable()
    });

    let error;
    await Validator.validate(req.body).catch((err) => (error = err?.errors[0]));

    if (error) {
      return ResponseBuilder.Fail(res, error, ResponseBuilder.badRequest);
    }

    const { slotId, patientName, patientEmail, patientPhone, notes } = req.body;
    const numericSlotId = Number(slotId);

    const slot = await db('slots').where('id', numericSlotId).first();

    if (!slot) {
      return ResponseBuilder.Fail(res, `Slot with ID ${numericSlotId} was not found`, ResponseBuilder.notFound);
    }

    if (slot.status !== 'AVAILABLE') {
      return ResponseBuilder.Fail(res, `Slot is already ${slot.status.toLowerCase()} by another patient`, ResponseBuilder.badRequest);
    }

    await db('slots').where('id', numericSlotId).where('status', 'AVAILABLE').update({ status: 'BOOKED' });

    const [bookingId] = await db('bookings').insert({
      slot_id: numericSlotId,
      doctor_id: slot.doctor_id,
      patient_name: patientName.trim(),
      patient_email: patientEmail.trim(),
      patient_phone: patientPhone.trim(),
      notes: notes ? notes.trim() : null
    });

    const bookingDetails = await db('bookings as b')
      .join('slots as s', 'b.slot_id', 's.id')
      .where('b.id', bookingId)
      .select('b.*', 's.slot_date', 's.start_time', 's.end_time')
      .first();

    const bookingData = {
      bookingId: bookingDetails.id,
      slotId: bookingDetails.slot_id,
      doctorId: bookingDetails.doctor_id,
      patientName: bookingDetails.patient_name,
      patientEmail: bookingDetails.patient_email,
      patientPhone: bookingDetails.patient_phone,
      notes: bookingDetails.notes,
      date: bookingDetails.slot_date,
      timeWindow: `${bookingDetails.start_time} - ${bookingDetails.end_time}`,
      bookedAt: bookingDetails.booked_at
    };

    global.Log('BookAppointment', bookingData, 'action', 'Appointment booked successfully');

    return ResponseBuilder.Success(res, 'Appointment booked successfully!', ResponseBuilder.success, bookingData);
  } catch (err) {
    if (!res.headersSent) {
      return ResponseBuilder.Fail(res, ResponseBuilder.ErrorMessage(err), ResponseBuilder.serverError);
    }
  }
};

exports.GetBookingDetails = async (req, res) => {
  try {
    const bookingId = Number(req.params.bookingId);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return ResponseBuilder.Fail(res, 'Invalid Booking ID', ResponseBuilder.badRequest);
    }

    const booking = await db('bookings as b')
      .join('slots as s', 'b.slot_id', 's.id')
      .where('b.id', bookingId)
      .select('b.*', 's.slot_date', 's.start_time', 's.end_time')
      .first();

    if (!booking) {
      return ResponseBuilder.Fail(res, 'Booking not found', ResponseBuilder.notFound);
    }

    const bookingData = {
      bookingId: booking.id,
      slotId: booking.slot_id,
      doctorId: booking.doctor_id,
      patientName: booking.patient_name,
      patientEmail: booking.patient_email,
      patientPhone: booking.patient_phone,
      notes: booking.notes,
      date: booking.slot_date,
      timeWindow: `${booking.start_time} - ${booking.end_time}`,
      bookedAt: booking.booked_at
    };

    return ResponseBuilder.Success(res, 'Success', ResponseBuilder.success, bookingData);
  } catch (err) {
    if (!res.headersSent) {
      return ResponseBuilder.Fail(res, ResponseBuilder.ErrorMessage(err), ResponseBuilder.serverError);
    }
  }
};
