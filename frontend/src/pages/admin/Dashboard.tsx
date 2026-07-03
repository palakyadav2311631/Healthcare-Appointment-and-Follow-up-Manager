import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboardStats().then((d) => setStats(d.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Total Patients</h3><p className="text-3xl font-bold text-blue-600">{stats?.totalPatients || 0}</p></div>
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Total Doctors</h3><p className="text-3xl font-bold text-green-600">{stats?.totalDoctors || 0}</p></div>
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Total Appointments</h3><p className="text-3xl font-bold text-purple-600">{stats?.totalAppointments || 0}</p></div>
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Today</h3><p className="text-3xl font-bold text-orange-600">{stats?.todayAppointments || 0}</p></div>
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Pending</h3><p className="text-3xl font-bold text-yellow-600">{stats?.pendingAppointments || 0}</p></div>
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Completed</h3><p className="text-3xl font-bold text-green-600">{stats?.completedAppointments || 0}</p></div>
        <div className="bg-white rounded-lg shadow p-6"><h3 className="text-gray-500 text-sm">Cancelled</h3><p className="text-3xl font-bold text-red-600">{stats?.cancelledAppointments || 0}</p></div>
      </div>
    </div>
  );
};

export default AdminDashboard;
