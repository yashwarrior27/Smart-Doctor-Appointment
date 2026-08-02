import React, { useState, useMemo } from 'react';
import { Row, Col, Form, Button, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { useCreateDoctorAvailabilityMutation } from '../../Services/apiSlice';

const DoctorAvailability = ({ onScheduleCreated }) => {
  const [formData, setFormData] = useState({
    doctorId: '',
    availabilityDate: '',
    startTime: '09:00',
    endTime: '12:00',
    slotDuration: '30'
  });

  const [createAvailability, { isLoading }] = useCreateDoctorAvailabilityMutation();

  // Minimum date restriction (Tomorrow)
  const minDate = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }, []);

  // Live slot preview breakdown
  const previewSlots = useMemo(() => {
    const { startTime, endTime, slotDuration } = formData;
    if (!startTime || !endTime || !slotDuration) return [];

    const timeToMins = (t) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };

    const minsToTime = (mins) => {
      const h = Math.floor(mins / 60).toString().padStart(2, '0');
      const m = (mins % 60).toString().padStart(2, '0');
      return `${h}:${m}`;
    };

    try {
      const start = timeToMins(startTime);
      const end = timeToMins(endTime);
      const dur = Number(slotDuration);

      if (end <= start || isNaN(start) || isNaN(end) || !dur) return [];

      const slots = [];
      let current = start;

      while (current + dur <= end) {
        slots.push({
          start: minsToTime(current),
          end: minsToTime(current + dur)
        });
        current += dur;
      }
      return slots;
    } catch {
      return [];
    }
  }, [formData.startTime, formData.endTime, formData.slotDuration]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.doctorId || isNaN(formData.doctorId) || Number(formData.doctorId) <= 0) {
      toast.error('Please enter a valid numeric Doctor ID');
      return;
    }

    if (!formData.availabilityDate) {
      toast.error('Please select an availability date');
      return;
    }

    if (formData.availabilityDate < minDate) {
      toast.error('Availability date must be a future date (starting tomorrow)');
      return;
    }

    if (previewSlots.length === 0) {
      toast.error('End time must be strictly after start time to generate slots');
      return;
    }

    try {
      const payload = {
        doctorId: Number(formData.doctorId),
        availabilityDate: formData.availabilityDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        slotDuration: Number(formData.slotDuration)
      };

      const result = await createAvailability(payload).unwrap();
      toast.success(result.message || `Created schedule with ${previewSlots.length} slots!`);

      if (onScheduleCreated) {
        onScheduleCreated(Number(formData.doctorId), formData.availabilityDate);
      }
    } catch (err) {
      toast.error(err?.data?.message || err?.message || 'Failed to create availability schedule');
    }
  };

  return (
    <div className="glass-card mb-5">
      <div className="glass-card-header d-flex align-items-center justify-content-between">
        <div>
          <h4 className="fw-bold mb-1 text-white">
            <i className="bi bi-calendar-plus text-info me-2"></i>
            Doctor Slots Availability Setup
          </h4>
          <p className="text-muted small mb-0">Define shift windows and automated time interval breakdown</p>
        </div>

      </div>

      <div className="glass-card-body">
        <Form onSubmit={handleSubmit}>
          <Row className="g-4 mb-4">
            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label>
                  Doctor ID (Numeric only) <span className="text-danger">*</span>
                </Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-person-badge"></i>
                  </span>
                  <Form.Control
                    type="number"
                    name="doctorId"
                    placeholder="e.g. 101"
                    value={formData.doctorId}
                    onChange={handleChange}
                    required
                    min="1"
                  />
                </div>
                <Form.Text className="text-muted small">Enter your numeric doctor registration ID</Form.Text>
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label>
                  Availability Date (Future Date) <span className="text-danger">*</span>
                </Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-calendar-event"></i>
                  </span>
                  <Form.Control
                    type="date"
                    name="availabilityDate"
                    min={minDate}
                    value={formData.availabilityDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                <Form.Text className="text-muted small">Restricted to tomorrow or future dates</Form.Text>
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label>
                  Slot Duration <span className="text-danger">*</span>
                </Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-hourglass-split"></i>
                  </span>
                  <Form.Select name="slotDuration" value={formData.slotDuration} onChange={handleChange}>
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </Form.Select>
                </div>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Start Time <span className="text-danger">*</span>
                </Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-clock"></i>
                  </span>
                  <Form.Control
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  End Time (Must be &gt; Start time) <span className="text-danger">*</span>
                </Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-clock-history"></i>
                  </span>
                  <Form.Control
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>
            </Col>
          </Row>

          {/* Live calculation breakdown preview */}
          <div className="p-3 mb-4 rounded-3 border border-secondary border-opacity-25 bg-dark-opacity">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="text-info small fw-bold text-uppercase tracking-wider">
                <i className="bi bi-lightning-charge-fill me-1"></i>
                Live Calculation: {previewSlots.length} Slots Generated
              </span>
              <Badge bg="info" className="text-dark font-mono">
                {formData.slotDuration} mins / slot
              </Badge>
            </div>

            {previewSlots.length > 0 ? (
              <div className="d-flex flex-wrap gap-2">
                {previewSlots.map((slot, index) => (
                  <div
                    key={index}
                    className="px-3 py-2 rounded border border-info border-opacity-30 bg-info bg-opacity-10 text-info small font-mono fw-semibold shadow-sm"
                  >
                    {slot.start} &ndash; {slot.end}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">Select valid start and end times to see generated slots preview</p>
            )}
          </div>

          <Button type="submit" disabled={isLoading} className="btn-primary-gradient w-100 py-3 fs-6">
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Publishing...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle-fill me-2"></i>
                Publish Availability Schedule
              </>
            )}
          </Button>
        </Form>
      </div>
    </div>
  );
};

export default DoctorAvailability;
