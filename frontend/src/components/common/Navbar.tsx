import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated, isPatient, isDoctor, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-white shadow-md border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-bold text-blue-600">
              HealthcareApp
            </Link>
            {isPatient && (
              <>
                <Link to="/patient/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                <Link to="/patient/book" className="text-gray-600 hover:text-blue-600">Book Appointment</Link>
                <Link to="/patient/appointments" className="text-gray-600 hover:text-blue-600">My Appointments</Link>
              </>
            )}
            {isDoctor && (
              <>
                <Link to="/doctor/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                <Link to="/doctor/appointments" className="text-gray-600 hover:text-blue-600">Appointments</Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link to="/admin/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                <Link to="/admin/doctors" className="text-gray-600 hover:text-blue-600">Manage Doctors</Link>
              </>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">
              {user?.name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded-md hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
