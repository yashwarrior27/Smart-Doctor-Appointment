import React, { useState } from 'react';
import { Container, Nav, Navbar, Badge } from 'react-bootstrap';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import DoctorAvailability from './DoctorAvailability';
import PatientBooking from './PatientBooking';

const Index = () => {
  const [activeTab, setActiveTab] = useState('booking'); // 'availability' | 'booking'
  const [latestDoctorId, setLatestDoctorId] = useState(null);
  const [latestDate, setLatestDate] = useState(null);

  const handleScheduleCreated = (doctorId, date) => {
    setLatestDoctorId(doctorId);
    setLatestDate(date);
    setActiveTab('booking');
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />

      {/* Navbar Header */}
      <Navbar expand="lg" className="app-navbar py-3 sticky-top">
        <Container>
          <Navbar.Brand className="d-flex align-items-center gap-2 text-white fw-bold fs-4">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 text-white shadow"
              style={{
                width: 40,
                height: 40,
                background: 'linear-gradient(135deg, #2563eb, #0284c7)'
              }}
            >
              <i className="bi bi-heart-pulse-fill fs-5"></i>
            </div>
            <span>
              SmartDoctor <span className="text-info font-normal">Portal</span>
            </span>
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-navbar-nav" className="border-0 text-white" />

          <Navbar.Collapse id="main-navbar-nav" className="justify-content-end">
            <Nav className="portal-nav-tabs">
              <Nav.Link
                className={activeTab === 'booking' ? 'active' : ''}
                onClick={() => setActiveTab('booking')}
              >
                <i className="bi bi-calendar2-check"></i> Patient Booking Portal
              </Nav.Link>

              <Nav.Link
                className={activeTab === 'availability' ? 'active' : ''}
                onClick={() => setActiveTab('availability')}
              >
                <i className="bi bi-gear-wide-connected"></i> Doctor Availability Setup
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Main Content Area */}
      <main className="flex-grow-1 py-5">
        <Container>
          {/* Hero Banner */}
          <div className="text-center mb-5">

            <h1 className="fw-extrabold display-5 text-white mb-3">
              Doctor Appointment &amp; Slot Management
            </h1>
            <p className="text-muted fs-5 mx-auto" style={{ maxWidth: 700 }}>
              Seamless doctor shift schedule setup with automated time interval breakdown and real-time patient appointment booking.
            </p>
          </div>

          {/* Active Tab View */}
          {activeTab === 'availability' ? (
            <DoctorAvailability onScheduleCreated={handleScheduleCreated} />
          ) : (
            <PatientBooking initialDoctorId={latestDoctorId} initialDate={latestDate} />
          )}
        </Container>
      </main>

      {/* Footer */}
      <footer className="py-4 border-top border-secondary border-opacity-25 bg-dark-opacity text-center text-muted small">
        <Container>
          <p className="mb-0">
            Smart Doctor Appointment Availability &amp; Booking System
          </p>
        </Container>
      </footer>
    </div>
  );
};

export default Index;
