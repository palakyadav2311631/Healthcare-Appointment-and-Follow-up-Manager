import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { doctorService } from '../../services/doctorService';
import { DoctorProfile, Appointment } from '../../types';

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [stats, setStats] = useState({ today: 0, upcoming: 0, completed: 0 });

  useEffect(() => {
    const fetch = async () => {
      try {
        const profileData = await doctorService.getMyProfile();
        setProfile(profileData.doctor);
      } catch (err) {
        console.error('Failed to load profile');
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await doctorService.getMyAppointments();
        const appointments: Appointment[] = data.appointments;
        const today = new Date().toISOString().split('T')[0];
        setStats({
          today: appointments.filter((a: Appointment) => a.date === today).length,
          upcoming: appointments.filter((a: Appointment) => a.status === 'scheduled' || a.status === 'confirmed').length,
          completed: appointments.filter((a: Appointment) => a.status === 'completed').length,
        });
      } catch (err) {}
    };
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Doctor Dashboard</h1>
      <p className="text-gray-500 mb-6">Welcome, Dr. {user?.name}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">Today's Appointments</h3>
          <p className="text-3xl font-bold text-blue-600">{stats.today}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">Upcoming</h3>
          <p className="text-3xl font-bold text-yellow-600">{stats.upcoming}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">Completed</h3>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
      </div>

      {profile && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-2">Your Profile</h2>
          <p><strong>Specialization:</strong> {profile.specialization}</p>
          <p><strong>Qualification:</strong> {profile.qualification}</p>
          <p><strong>Experience:</strong> {profile.experience} years</p>
          <p><strong>Slot Duration:</strong> {profile.slotDuration} min</p>
        </div>
      )}

      <Link to="/doctor/appointments" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
        View Appointments
      </Link>
    </div>
  );
};

export default DoctorDashboard;
