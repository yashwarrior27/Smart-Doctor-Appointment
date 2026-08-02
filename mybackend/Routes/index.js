exports.configureRoutes = (app) => {  
  app.get('/api', async (req, res) => {
    return res.status(200).json({ status: true, message: 'Smart Doctor API Server is working....' });
  });

  app.use('/api/v1/doctor', require('./Apis/Doctor.Route'));
  app.use('/api/v1/appointment', require('./Apis/Appointment.Route'));

  app.use('/api/doctors', require('./Apis/Doctor.Route'));
  app.use('/api/appointments', require('./Apis/Appointment.Route'));
};