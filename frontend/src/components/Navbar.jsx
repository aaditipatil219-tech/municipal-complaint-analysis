import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/dashboard" className="text-xl font-bold">
              Municipal Complaint System
            </Link>
          </div>
          
          {isAuthenticated && (
            <div className="flex items-center space-x-4">
              <span className="text-sm">
                Welcome, {user?.name} ({user?.role})
              </span>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded transition"
                >
                  Admin Dashboard
                </Link>
              )}
                {user?.role === 'worker' ? (
                  <Link
                    to="/worker"
                    className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded transition"
                  >
                    Worker Dashboard
                  </Link>
                ) : (
              <Link
                to="/dashboard"
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded transition"
              >
                My Complaints
              </Link>
                )}
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

