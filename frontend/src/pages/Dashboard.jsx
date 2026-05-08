import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ComplaintForm from '../components/ComplaintForm';
import ComplaintList from '../components/ComplaintList';

const Dashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/complaints');
      setComplaints(response.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintCreated = (newComplaint) => {
    setComplaints([newComplaint, ...complaints]);
    setShowForm(false);
  };

  const handleComplaintUpdated = (updatedComplaint) => {
    setComplaints(complaints.map(c => c._id === updatedComplaint._id ? updatedComplaint : c));
    setEditingComplaint(null);
  };

  const handleComplaintDeleted = (complaintId) => {
    setComplaints(complaints.filter(c => c._id !== complaintId));
  };

  const handleEdit = (complaint) => {
    setEditingComplaint(complaint);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingComplaint(null);
  };

  const myComplaints = complaints.filter(c => c.status !== 'Resolved');
  const resolvedComplaints = complaints.filter(c => c.status === 'Resolved');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Complaints Dashboard</h1>
          <p className="text-gray-600">Welcome, {user?.name}!</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-600">Points</div>
          <div className="text-2xl font-bold text-blue-600">{user?.points || 0}</div>
          <div className="mt-2 flex space-x-2">
            <button
              className="px-3 py-1 bg-green-600 text-white rounded"
              onClick={async () => {
                try {
                  // Redeem 10 points => ₹100 by default
                  const pointsToRedeem = 10;
                  const resp = await axios.post('/api/auth/redeem', { points: pointsToRedeem });
                  // Refresh profile
                  const profile = await axios.get('/api/auth/profile');
                  localStorage.setItem('user', JSON.stringify(profile.data));
                  window.location.reload();
                  alert(`Redeemed ${resp.data.pointsRedeemed} points for ₹${resp.data.amount}`);
                } catch (err) {
                  alert(err.response?.data?.message || 'Redeem failed');
                }
              }}
            >
              Redeem 10 pts
            </button>
          </div>
        </div>
      </div>
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Register New Complaint
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="mb-8">
          <ComplaintForm
            onComplaintCreated={handleComplaintCreated}
            onComplaintUpdated={handleComplaintUpdated}
            onCancel={handleCancel}
            editingComplaint={editingComplaint}
          />
        </div>
      )}

      {!showForm && (
        <>
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Active Complaints</h2>
            <ComplaintList
              complaints={myComplaints}
              onEdit={handleEdit}
              onDelete={handleComplaintDeleted}
              onUpdate={fetchComplaints}
              showEdit={true}
            />
            {myComplaints.length === 0 && (
              <div className="bg-gray-100 p-8 rounded-lg text-center text-gray-600">
                No active complaints. Click "Register New Complaint" to create one.
              </div>
            )}
          </div>

          {resolvedComplaints.length > 0 && (
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">Resolved Complaints</h2>
              <ComplaintList
                complaints={resolvedComplaints}
                onEdit={handleEdit}
                onDelete={handleComplaintDeleted}
                onUpdate={fetchComplaints}
                showEdit={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;

