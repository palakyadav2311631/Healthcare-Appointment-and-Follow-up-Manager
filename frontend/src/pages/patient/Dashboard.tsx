import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import { Appointment } from '../../types';

const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await appointmentService.getMyAppointments({ status: 'scheduled' });
        setAppointments(data.appointments.slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch appointments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Upcoming</h3>
          <p className="text-3xl font-bold text-blue-600">
            {appointments.filter((a) => a.status === 'scheduled' || a.status === 'confirmed').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Completed</h3>
          <p className="text-3xl font-bold text-green-600">
            {appointments.filter((a) => a.status === 'completed').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Cancelled</h3>
          <p className="text-3xl font-bold text-red-600">
            {appointments.filter((a) => a.status === 'cancelled').length}
          </p>
        </div>
      </div>

      <div className="flex space-x-4 mb-6">
        <Link to="/patient/book" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Book New Appointment
        </Link>
        <Link to="/patient/appointments" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
          View All Appointments
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">Recent Appointments</h2>
        </div>
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading...</div>
        ) : appointments.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No appointments yet.</div>
        ) : (
          <div className="divide-y">
            {appointments.map((apt) => (
              <div key={apt._id} className="px-6 py-4 flex justify-between items-center">
                <div>
                  <p className="font-medium">{(apt.doctorId as any)?.name || 'Doctor'}</p>
                  <p className="text-sm text-gray-500">{apt.date} at {apt.startTime}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  apt.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                  apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                  apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>{apt.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
