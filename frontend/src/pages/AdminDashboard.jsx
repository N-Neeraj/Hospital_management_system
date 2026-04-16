import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { appointmentService } from '../services/api';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCw } from 'lucide-react';

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await appointmentService.getAllAppointments();
      setAppointments(data);
    } catch (err) {
      console.error("Failed to fetch appointments", err);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await appointmentService.updateStatus(id, status);
      fetchAppointments();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const filteredAppointments = appointments.filter(app => filter === 'all' || app.status === filter);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-indigo-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/dashboard')}
                className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
                title="Back to Gateway"
              >
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-xl font-bold text-white">Hospital Admin Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-white">Admin: {user.name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-indigo-600 bg-white rounded-md hover:bg-gray-100 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white px-4 py-5 border-b border-gray-200 sm:px-6 rounded-t-lg shadow">
          <div className="flex items-center justify-between flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-4">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">Manage Appointments</h3>
                <p className="mt-1 text-sm text-gray-500">View, approve, or reject patient appointments.</p>
              </div>
              <button 
                onClick={fetchAppointments}
                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-all transform hover:rotate-180 duration-500"
                title="Refresh Appointments"
              >
                <RotateCw size={20} />
              </button>
            </div>
            <div className="ml-4 mt-4 flex-shrink-0 flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Filter by Status:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="mt-1 block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="bg-white shadow rounded-b-lg overflow-hidden border-t border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAppointments.length > 0 ? filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{app.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.patient_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.patient_phone}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.doctor_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(app.appointment_date + 'Z'), 'PPpp')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(app.status)}`}>
                        {app.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {app.status === 'pending' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleUpdateStatus(app.id, 'confirmed')}
                            className="bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1 rounded transition"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(app.id, 'cancelled')}
                            className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1 rounded transition"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">No appointments found matching the criteria.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
