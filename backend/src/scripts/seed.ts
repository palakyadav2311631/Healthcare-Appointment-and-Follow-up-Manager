import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User';
import DoctorProfile from '../models/DoctorProfile';
import Appointment from '../models/Appointment';
import { UserRole, AppointmentStatus } from '../types';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare-appointment-manager';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await DoctorProfile.deleteMany({});
    await Appointment.deleteMany({});
    console.log('Cleared existing data');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@healthcare.com',
      password: 'admin123',
      role: UserRole.ADMIN,
    });
    console.log(`Admin created: ${admin.email}`);

    const doctorUser = await User.create({
      name: 'Sarah Johnson',
      email: 'doctor@test.com',
      password: 'doctor123',
      role: UserRole.DOCTOR,
      phone: '+1-555-0101',
    });

    const doctorProfile = await DoctorProfile.create({
      userId: doctorUser._id,
      specialization: 'Cardiology',
      qualification: 'MD, FACC - Cardiology Specialist',
      experience: 12,
      workingHours: {
        monday: { start: '09:00', end: '17:00' },
        tuesday: { start: '09:00', end: '17:00' },
        wednesday: { start: '09:00', end: '17:00' },
        thursday: { start: '09:00', end: '17:00' },
        friday: { start: '09:00', end: '15:00' },
      },
      slotDuration: 30,
    });
    console.log(`Doctor created: ${doctorUser.email} (${doctorProfile.specialization})`);

    const doctorUser2 = await User.create({
      name: 'Michael Chen',
      email: 'doctor2@test.com',
      password: 'doctor123',
      role: UserRole.DOCTOR,
      phone: '+1-555-0102',
    });

    await DoctorProfile.create({
      userId: doctorUser2._id,
      specialization: 'Dermatology',
      qualification: 'MD, Board Certified Dermatologist',
      experience: 8,
      workingHours: {
        monday: { start: '10:00', end: '18:00' },
        tuesday: { start: '10:00', end: '18:00' },
        wednesday: { start: '10:00', end: '18:00' },
        thursday: { start: '10:00', end: '18:00' },
        friday: { start: '10:00', end: '16:00' },
        saturday: { start: '10:00', end: '14:00' },
      },
      slotDuration: 30,
    });
    console.log(`Doctor created: ${doctorUser2.email} (Dermatology)`);

    const doctorUser3 = await User.create({
      name: 'Emily Davis',
      email: 'doctor3@test.com',
      password: 'doctor123',
      role: UserRole.DOCTOR,
      phone: '+1-555-0103',
    });

    await DoctorProfile.create({
      userId: doctorUser3._id,
      specialization: 'Orthopedics',
      qualification: 'MD, MS Orthopedics',
      experience: 15,
      workingHours: {
        monday: { start: '08:00', end: '16:00' },
        tuesday: { start: '08:00', end: '16:00' },
        wednesday: { start: '08:00', end: '16:00' },
        thursday: { start: '08:00', end: '16:00' },
        friday: { start: '08:00', end: '14:00' },
      },
      slotDuration: 45,
    });
    console.log(`Doctor created: ${doctorUser3.email} (Orthopedics)`);

    const patient = await User.create({
      name: 'John Smith',
      email: 'patient@test.com',
      password: 'patient123',
      role: UserRole.PATIENT,
      phone: '+1-555-0201',
    });
    console.log(`Patient created: ${patient.email}`);

    const patient2 = await User.create({
      name: 'Alice Williams',
      email: 'patient2@test.com',
      password: 'patient123',
      role: UserRole.PATIENT,
      phone: '+1-555-0202',
    });
    console.log(`Patient created: ${patient2.email}`);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    await Appointment.create({
      patientId: patient._id,
      doctorId: doctorUser._id,
      doctorProfileId: doctorProfile._id,
      date: dateStr,
      startTime: '10:00',
      endTime: '10:30',
      status: AppointmentStatus.SCHEDULED,
      symptoms: 'Chest pain and shortness of breath when climbing stairs',
      preVisitSummary: {
        urgencyLevel: 'High',
        chiefComplaint: 'Chest pain with exertion and dyspnea',
        suggestedQuestions: [
          'Should I undergo stress testing?',
          'What are the possible cardiac causes?',
          'Should I limit physical activity until the appointment?',
        ],
        rawResponse: '{"urgencyLevel":"High","chiefComplaint":"Chest pain with exertion and dyspnea","suggestedQuestions":["Should I undergo stress testing?","What are the possible cardiac causes?","Should I limit physical activity until the appointment?"]}',
      },
    });

    await Appointment.create({
      patientId: patient2._id,
      doctorId: doctorUser._id,
      doctorProfileId: doctorProfile._id,
      date: dateStr,
      startTime: '11:00',
      endTime: '11:30',
      status: AppointmentStatus.SCHEDULED,
      symptoms: 'Irregular heartbeat and dizziness',
      preVisitSummary: {
        urgencyLevel: 'High',
        chiefComplaint: 'Palpitations with dizziness',
        suggestedQuestions: [
          'Do I need a Holter monitor?',
          'Could this be atrial fibrillation?',
          'Should I avoid caffeine?',
        ],
        rawResponse: '{"urgencyLevel":"High","chiefComplaint":"Palpitations with dizziness","suggestedQuestions":["Do I need a Holter monitor?","Could this be atrial fibrillation?","Should I avoid caffeine?"]}',
      },
    });

    console.log('Sample appointments created');
    console.log('\n--- Seed Complete ---');
    console.log('Admin:    admin@healthcare.com / admin123');
    console.log('Doctor:   doctor@test.com / doctor123');
    console.log('Patient:  patient@test.com / patient123');
    console.log('Patient2: patient2@test.com / patient123\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
