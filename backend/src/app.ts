import express from 'express';
import cors from 'cors';
import env from './config/env';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import doctorRoutes from './routes/doctorRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import adminRoutes from './routes/adminRoutes';
import { startBackgroundJobs } from './jobs/scheduler';
import User from './models/User';
import DoctorProfile from './models/DoctorProfile';
import Appointment from './models/Appointment';
import { UserRole, AppointmentStatus } from './types';

const app = express();

app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

app.post('/api/seed', async (_req, res) => {
  try {
    await seedDatabase();
    res.json({ message: 'Database seeded successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Seed failed', error: error.message });
  }
});

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error', error: env.NODE_ENV === 'development' ? err.message : undefined });
});

async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  console.log('Seeding database...');

  const admin = await User.create({ name: 'Admin User', email: 'admin@healthcare.com', password: 'admin123', role: UserRole.ADMIN });

  const doctorUser = await User.create({ name: 'Sarah Johnson', email: 'doctor@test.com', password: 'doctor123', role: UserRole.DOCTOR, phone: '+1-555-0101' });
  const docProfile = await DoctorProfile.create({
    userId: doctorUser._id, specialization: 'Cardiology', qualification: 'MD, FACC - Cardiology Specialist', experience: 12,
    workingHours: { monday: { start: '09:00', end: '17:00' }, tuesday: { start: '09:00', end: '17:00' }, wednesday: { start: '09:00', end: '17:00' }, thursday: { start: '09:00', end: '17:00' }, friday: { start: '09:00', end: '15:00' } },
    slotDuration: 30,
  });

  const doctorUser2 = await User.create({ name: 'Michael Chen', email: 'doctor2@test.com', password: 'doctor123', role: UserRole.DOCTOR, phone: '+1-555-0102' });
  await DoctorProfile.create({
    userId: doctorUser2._id, specialization: 'Dermatology', qualification: 'MD, Board Certified Dermatologist', experience: 8,
    workingHours: { monday: { start: '10:00', end: '18:00' }, tuesday: { start: '10:00', end: '18:00' }, wednesday: { start: '10:00', end: '18:00' }, thursday: { start: '10:00', end: '18:00' }, friday: { start: '10:00', end: '16:00' }, saturday: { start: '10:00', end: '14:00' } },
    slotDuration: 30,
  });

  const patient = await User.create({ name: 'John Smith', email: 'patient@test.com', password: 'patient123', role: UserRole.PATIENT, phone: '+1-555-0201' });
  const patient2 = await User.create({ name: 'Alice Williams', email: 'patient2@test.com', password: 'patient123', role: UserRole.PATIENT, phone: '+1-555-0202' });

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split('T')[0];

  await Appointment.create({
    patientId: patient._id, doctorId: doctorUser._id, doctorProfileId: docProfile._id,
    date: dateStr, startTime: '10:00', endTime: '10:30', status: AppointmentStatus.SCHEDULED,
    symptoms: 'Chest pain and shortness of breath when climbing stairs',
    preVisitSummary: { urgencyLevel: 'High', chiefComplaint: 'Chest pain with exertion and dyspnea', suggestedQuestions: ['Should I undergo stress testing?', 'What are the possible cardiac causes?', 'Should I limit physical activity until the appointment?'], rawResponse: '{}' },
  });

  console.log('Database seeded: admin@healthcare.com/admin123, doctor@test.com/doctor123, patient@test.com/patient123');
}

async function start() {
  await connectDB();
  await seedDatabase();
  startBackgroundJobs();

  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });
}

start().catch(console.error);

export default app;
