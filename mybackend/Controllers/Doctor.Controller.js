const { ResponseBuilder } = require('../Helper/ResponseBuilder');
const db = require('../Models/db');
const yup = require('yup');
const { calculateSlots, isFutureDate, timeToMinutes } = require('../Helper/SlotHelper');

exports.CreateAvailability = async (req, res) => {
  try {
    const Validator = yup.object().shape({
      doctorId: yup
        .number()
        .typeError('Doctor ID must be a numeric value')
        .positive('Doctor ID must be positive')
        .required('Doctor ID is required'),
      availabilityDate: yup
        .string()
        .required('Availability Date is required')
        .matches(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
        .test('future-date', 'Availability Date must be a future date', (val) => isFutureDate(val)),
      startTime: yup
        .string()
        .required('Start time is required')
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be HH:mm'),
      endTime: yup
        .string()
        .required('End time is required')
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be HH:mm')
        .test('after-start', 'End time must be strictly after start time', function (val) {
          const { startTime } = this.parent;
          if (!startTime || !val) return true;
          try {
            return timeToMinutes(val) > timeToMinutes(startTime);
          } catch {
            return false;
          }
        }),
      slotDuration: yup
        .number()
        .oneOf([15, 30, 45, 60], 'Slot duration must be 15, 30, 45, or 60 minutes')
        .required('Slot duration is required')
    });

    let error;
    await Validator.validate(req.body).catch((err) => (error = err?.errors[0]));

    if (error) {
      return ResponseBuilder.Fail(res, error, ResponseBuilder.badRequest);
    }

    const { doctorId, availabilityDate, startTime, endTime, slotDuration } = req.body;
    const numericDoctorId = Number(doctorId);
    const numDuration = Number(slotDuration);

    const checkSech = await db('doctor_availabilities')
      .where('doctor_id', numericDoctorId)
      .where('availability_date', availabilityDate);

    const startMin = timeToMinutes(startTime);
    const endMin = timeToMinutes(endTime);

    for (const sched of checkSech) {
      const exStart = timeToMinutes(sched.start_time);
      const exEnd = timeToMinutes(sched.end_time);
      if (Math.max(startMin, exStart) < Math.min(endMin, exEnd)) {
        return ResponseBuilder.Fail(
          res,
          `Doctor ${numericDoctorId} already has an overlapping availability window (${sched.start_time} - ${sched.end_time}) on ${availabilityDate}`,
          ResponseBuilder.badRequest
        );
      }
    }

    const generatedSlots = calculateSlots(startTime, endTime, numDuration);

    const [availabilityId] = await db('doctor_availabilities').insert({
      doctor_id: numericDoctorId,
      availability_date: availabilityDate,
      start_time: startTime,
      end_time: endTime,
      slot_duration: numDuration
    });

    const slotsToInsert = generatedSlots.map((slot) => ({
      availability_id: availabilityId,
      doctor_id: numericDoctorId,
      slot_date: availabilityDate,
      start_time: slot.startTime,
      end_time: slot.endTime,
      status: 'AVAILABLE'
    }));

    await db('slots').insert(slotsToInsert);

    const createdSlots = await db('slots').where('availability_id', availabilityId).orderBy('start_time', 'asc');

    const resultData = {
      availabilityId,
      doctorId: numericDoctorId,
      date: availabilityDate,
      slotDuration: numDuration,
      totalSlotsCreated: createdSlots.length,
      slots: createdSlots.map((s) => ({
        id: s.id,
        availabilityId: s.availability_id,
        doctorId: s.doctor_id,
        slotDate: s.slot_date,
        startTime: s.start_time,
        endTime: s.end_time,
        status: s.status
      }))
    };

    global.Log('CreateAvailability', resultData, 'action', 'Doctor availability schedule created');

    return ResponseBuilder.Success(
      res,
      `Successfully created doctor schedule and ${createdSlots.length} slots`,
      ResponseBuilder.success,
      resultData
    );
  } catch (err) {
    if (!res.headersSent) {
      return ResponseBuilder.Fail(res, ResponseBuilder.ErrorMessage(err), ResponseBuilder.serverError);
    }
  }
};

exports.GetUniqueDoctorIds = async (req, res) => {
  try {
    const rows = await db('doctor_availabilities').distinct('doctor_id').orderBy('doctor_id', 'asc');
    const doctorIds = rows.map((r) => r.doctor_id);

    return ResponseBuilder.Success(res, 'Success', ResponseBuilder.success, {
      count: doctorIds.length,
      doctorIds
    });
  } catch (err) {
    if (!res.headersSent) {
      return ResponseBuilder.Fail(res, ResponseBuilder.ErrorMessage(err), ResponseBuilder.serverError);
    }
  }
};

exports.GetDoctorDates = async (req, res) => {
  try {
    const doctorId = Number(req.params.doctorId);
    if (!Number.isInteger(doctorId) || doctorId <= 0) {
      return ResponseBuilder.Fail(res, 'Invalid Doctor ID', ResponseBuilder.badRequest);
    }

    const rows = await db('doctor_availabilities')
      .distinct('availability_date')
      .where('doctor_id', doctorId)
      .orderBy('availability_date', 'asc');

    const dates = rows.map((r) => r.availability_date);

    return ResponseBuilder.Success(res, 'Success', ResponseBuilder.success, {
      doctorId,
      count: dates.length,
      dates
    });
  } catch (err) {
    if (!res.headersSent) {
      return ResponseBuilder.Fail(res, ResponseBuilder.ErrorMessage(err), ResponseBuilder.serverError);
    }
  }
};

exports.GetDoctorSlots = async (req, res) => {
  try {
    const doctorId = Number(req.params.doctorId);
    const { date } = req.query;

    if (!Number.isInteger(doctorId) || doctorId <= 0) {
      return ResponseBuilder.Fail(res, 'Invalid Doctor ID', ResponseBuilder.badRequest);
    }

    let query = db('slots').where('doctor_id', doctorId);
    if (date) {
      query = query.where('slot_date', date);
    }

    const rows = await query.orderBy('slot_date', 'asc').orderBy('start_time', 'asc');

    const slots = rows.map((r) => ({
      id: r.id,
      availabilityId: r.availability_id,
      doctorId: r.doctor_id,
      slotDate: r.slot_date,
      startTime: r.start_time,
      endTime: r.end_time,
      status: r.status
    }));

    return ResponseBuilder.Success(res, 'Success', ResponseBuilder.success, {
      doctorId,
      date: date || 'all',
      count: slots.length,
      slots
    });
  } catch (err) {
    if (!res.headersSent) {
      return ResponseBuilder.Fail(res, ResponseBuilder.ErrorMessage(err), ResponseBuilder.serverError);
    }
  }
};
