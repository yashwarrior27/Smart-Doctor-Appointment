import React, { useState, useEffect } from 'react';
import { Row, Col, Form, Button, Badge, Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import {
  useGetUniqueDoctorIdsQuery,
  useGetDoctorDatesQuery,
  useGetDoctorSlotsQuery,
  useBookAppointmentMutation
} from '../../Services/apiSlice';

// Yup Validation Schema for Patient Booking
const bookingSchema = Yup.object().shape({
  patientName: Yup.string()
    .trim()
    .required('Full Patient Name is required')
    .min(2, 'Patient Name must be at least 2 characters')
    .matches(/^[a-zA-Z\s]+$/, 'Patient Name can only contain letters and spaces'),
  patientEmail: Yup.string()
    .trim()
    .required('Email Address is required')
    .email('Please enter a valid email address (e.g. user@example.com)'),
  patientPhone: Yup.string()
    .trim()
    .required('Phone Number is required')
    .matches(/^\d{10,15}$/, 'Phone number must contain numeric digits only (10 to 15 digits)'),
  notes: Yup.string().trim().max(500, 'Notes cannot exceed 500 characters')
});

const PatientBooking = ({ initialDoctorId, initialDate }) => {
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);
  const [formErrors, setFormErrors] = useState({});

  // RTK Query hooks
  const { data: doctorIds = [], isLoading: loadingDoctors } = useGetUniqueDoctorIdsQuery();

  // Initialize selectedDoctorId on first load or when initialDoctorId prop updates
  useEffect(() => {
    if (initialDoctorId) {
      setSelectedDoctorId(Number(initialDoctorId));
    } else if (doctorIds.length > 0 && !selectedDoctorId) {
      setSelectedDoctorId(Number(doctorIds[0]));
    }
  }, [initialDoctorId, doctorIds]);

  const { data: availableDates = [], isLoading: loadingDates } = useGetDoctorDatesQuery(selectedDoctorId, {
    skip: !selectedDoctorId
  });

  // Handle date selection index when availableDates load or initialDate changes
  useEffect(() => {
    if (availableDates.length > 0) {
      if (initialDate && availableDates.includes(initialDate)) {
        setSelectedDateIndex(availableDates.indexOf(initialDate));
      } else {
        setSelectedDateIndex(0);
      }
    } else {
      setSelectedDateIndex(0);
    }
  }, [availableDates, initialDate]);

  const currentDate = availableDates[selectedDateIndex] || '';

  const { data: slots = [], isLoading: loadingSlots, isFetching: fetchingSlots } = useGetDoctorSlotsQuery(
    { doctorId: selectedDoctorId, date: currentDate },
    { skip: !selectedDoctorId || !currentDate }
  );

  const [bookAppointment, { isLoading: submittingBooking }] = useBookAppointmentMutation();

  // Booking Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    notes: ''
  });

  const handleDoctorChange = (e) => {
    const val = Number(e.target.value);
    setSelectedDoctorId(val);
    setSelectedDateIndex(0);
  };

  const handlePrevDate = () => {
    if (selectedDateIndex > 0) {
      setSelectedDateIndex((prev) => prev - 1);
    }
  };

  const handleNextDate = () => {
    if (selectedDateIndex < availableDates.length - 1) {
      setSelectedDateIndex((prev) => prev + 1);
    }
  };

  const handleOpenBookingModal = (slot) => {
    if (slot.status !== 'AVAILABLE') return;
    setSelectedSlot(slot);
    setFormErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSlot(null);
    setFormErrors({});
    setBookingForm({ patientName: '', patientEmail: '', patientPhone: '', notes: '' });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;

    // Validate using Yup Schema on Frontend
    try {
      await bookingSchema.validate(bookingForm, { abortEarly: false });
      setFormErrors({});
    } catch (err) {
      if (err instanceof Yup.ValidationError) {
        const errors = {};
        err.inner.forEach((error) => {
          if (error.path && !errors[error.path]) {
            errors[error.path] = error.message;
          }
        });
        setFormErrors(errors);
        toast.error(err.errors[0] || 'Please fix the form errors before submitting');
        return;
      }
    }

    try {
      const payload = {
        slotId: selectedSlot.id,
        patientName: bookingForm.patientName.trim(),
        patientEmail: bookingForm.patientEmail.trim(),
        patientPhone: bookingForm.patientPhone.trim(),
        notes: bookingForm.notes.trim()
      };

      const res = await bookAppointment(payload).unwrap();
      toast.success(res.message || 'Appointment booked successfully!');
      handleCloseModal();
    } catch (err) {
      toast.error(err?.data?.message || err?.message || 'Booking failed');
    }
  };

  const isLoading = loadingDoctors || loadingDates || loadingSlots;

  return (
    <div className="glass-card mb-5">
      <div className="glass-card-header">
        <Row className="align-items-center g-3">
          <Col md={6}>
            <h4 className="fw-bold mb-1 text-white">
              <i className="bi bi-calendar2-check text-info me-2"></i>
              Patient Appointment Booking Portal
            </h4>
            <p className="text-muted small mb-0">Browse real-time open slots and reserve instant appointments</p>
          </Col>

          <Col md={6}>
            <Form.Group className="d-flex align-items-center gap-2 justify-content-md-end">
              <Form.Label className="mb-0 text-nowrap me-2 text-muted fw-bold">
                <i className="bi bi-funnel me-1"></i> Select Doctor:
              </Form.Label>
              <Form.Select
                value={selectedDoctorId}
                onChange={handleDoctorChange}
                className="w-auto fw-semibold"
                disabled={loadingDoctors}
              >
                {doctorIds.length === 0 ? (
                  <option value="">No Active Doctors Found</option>
                ) : (
                  doctorIds.map((id) => (
                    <option key={id} value={id}>
                      Doctor #{id}
                    </option>
                  ))
                )}
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </div>

      <div className="glass-card-body">
        {/* Date Navigation Toolbar */}
        <div className="p-3 mb-4 rounded-3 border border-secondary border-opacity-25 bg-dark-opacity d-flex align-items-center justify-content-between">
          <Button
            variant="outline-info"
            size="sm"
            onClick={handlePrevDate}
            disabled={selectedDateIndex === 0 || isLoading}
            className="px-3 rounded-pill fw-semibold"
          >
            <i className="bi bi-chevron-left me-1"></i> PREVIOUS
          </Button>

          <div className="text-center">
            <span className="text-muted small uppercase tracking-wider d-block mb-1">
              Active Schedule Date ({availableDates.length > 0 ? selectedDateIndex + 1 : 0} of {availableDates.length})
            </span>
            <h5 className="fw-bold text-white mb-0 font-mono">
              <i className="bi bi-calendar-event text-info me-2"></i>
              {currentDate || (loadingDates ? 'Loading Dates...' : 'No Available Dates')}
            </h5>
          </div>

          <Button
            variant="outline-info"
            size="sm"
            onClick={handleNextDate}
            disabled={selectedDateIndex >= availableDates.length - 1 || isLoading}
            className="px-3 rounded-pill fw-semibold"
          >
            NEXT <i className="bi bi-chevron-right ms-1"></i>
          </Button>
        </div>

        {/* Slot Tiles Grid */}
        {isLoading || fetchingSlots ? (
          <div className="text-center py-5">
            <div className="spinner-border text-info mb-3" role="status"></div>
            <p className="text-muted small mb-0">Fetching real-time slots via RTK Query...</p>
          </div>
        ) : slots.length > 0 ? (
          <Row className="g-3">
            {slots.map((slot) => {
              const isAvailable = slot.status === 'AVAILABLE';
              return (
                <Col key={slot.id} xs={12} sm={6} md={4} lg={3}>
                  <div
                    className={`slot-tile ${isAvailable ? 'available' : 'booked'}`}
                    onClick={() => isAvailable && handleOpenBookingModal(slot)}
                  >
                    <div className="slot-time font-mono">
                      {slot.startTime} &ndash; {slot.endTime}
                    </div>
                    <span className={`status-badge ${isAvailable ? 'available' : 'booked'}`}>
                      {isAvailable ? 'AVAILABLE' : 'BOOKED'}
                    </span>
                  </div>
                </Col>
              );
            })}
          </Row>
        ) : (
          <div className="text-center py-5 border border-dashed border-secondary border-opacity-25 rounded-3 bg-dark-opacity">
            <i className="bi bi-calendar-x fs-1 text-muted d-block mb-2"></i>
            <h6 className="text-white fw-bold">No Slots Available</h6>
            <p className="text-muted small mb-0">
              Select another doctor ID or check back later for newly published availability windows.
            </p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-calendar-check text-info me-2"></i>
            Confirm Appointment Booking
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleBookingSubmit} noValidate>
          <Modal.Body className="p-4">
            {selectedSlot && (
              <div className="modal-info-box mb-4">
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <span className="modal-info-title">Doctor #{selectedSlot.doctorId}</span>
                  <Badge bg="info" className="text-dark font-mono fs-6 px-3 py-1">
                    {selectedSlot.startTime} &ndash; {selectedSlot.endTime}
                  </Badge>
                </div>
                <div className="modal-info-sub">Date: {selectedSlot.slotDate}</div>
              </div>
            )}

            <Form.Group className="mb-3">
              <Form.Label>
                Full Patient Name <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. John Doe"
                isInvalid={!!formErrors.patientName}
                value={bookingForm.patientName}
                onChange={(e) => {
                  setBookingForm({ ...bookingForm, patientName: e.target.value });
                  if (formErrors.patientName) setFormErrors({ ...formErrors, patientName: null });
                }}
              />
              <Form.Control.Feedback type="invalid" className="fw-semibold">
                {formErrors.patientName}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Email Address <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="email"
                placeholder="e.g. john@example.com"
                isInvalid={!!formErrors.patientEmail}
                value={bookingForm.patientEmail}
                onChange={(e) => {
                  setBookingForm({ ...bookingForm, patientEmail: e.target.value });
                  if (formErrors.patientEmail) setFormErrors({ ...formErrors, patientEmail: null });
                }}
              />
              <Form.Control.Feedback type="invalid" className="fw-semibold">
                {formErrors.patientEmail}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Phone Number (Numeric only) <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. 9876543210"
                isInvalid={!!formErrors.patientPhone}
                value={bookingForm.patientPhone}
                onChange={(e) => {
                  setBookingForm({ ...bookingForm, patientPhone: e.target.value });
                  if (formErrors.patientPhone) setFormErrors({ ...formErrors, patientPhone: null });
                }}
              />
              <Form.Control.Feedback type="invalid" className="fw-semibold">
                {formErrors.patientPhone}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Reason for Visit / Notes (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="e.g. Regular health checkup"
                isInvalid={!!formErrors.notes}
                value={bookingForm.notes}
                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
              />
              <Form.Control.Feedback type="invalid" className="fw-semibold">
                {formErrors.notes}
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>

          <Modal.Footer className="border-top border-secondary border-opacity-25 p-3 bg-dark-opacity">
            <Button variant="outline-secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={submittingBooking} className="btn-primary-gradient">
              {submittingBooking ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Booking (RTK Mutation)...
                </>
              ) : (
                'Confirm Appointment'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientBooking;
