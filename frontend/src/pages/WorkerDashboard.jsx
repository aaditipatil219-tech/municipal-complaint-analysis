import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const WorkerDashboard = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [metrics, setMetrics] = useState({
    totalAssignments: 0,
    completedAssignments: 0,
    earlyCompletions: 0,
    totalEarnings: 0
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAssignments();
    fetchMetrics();
  }, []);

  const fetchAssignments = async () => {
    try {
      const response = await axios.get('/api/worker/assignments');
      setAssignments(response.data);
    } catch (err) {
      setError('Failed to fetch assignments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await axios.get('/api/worker/performance');
      setMetrics(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleUploadPhoto = async (assignmentId) => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('completionPhoto', selectedFile);

    try {
      await axios.post(`/api/worker/assignments/${assignmentId}/complete`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchAssignments(); // Refresh assignments
      setSelectedFile(null);
    } catch (err) {
      setError('Failed to upload photo');
      console.error(err);
    }
  };

  const markCompleted = async (assignmentId) => {
    try {
      await axios.put(`/api/worker/assignments/${assignmentId}/complete`);
      fetchAssignments(); // Refresh assignments
      fetchMetrics(); // Refresh metrics
    } catch (err) {
      setError('Failed to mark assignment as completed');
      console.error(err);
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Worker Dashboard</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Total Assignments</h3>
          <p className="text-3xl font-bold text-blue-600">{metrics.totalAssignments}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Completed</h3>
          <p className="text-3xl font-bold text-green-600">{metrics.completedAssignments}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Early Completions</h3>
          <p className="text-3xl font-bold text-purple-600">{metrics.earlyCompletions}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700">Total Earnings</h3>
          <p className="text-3xl font-bold text-yellow-600">₹{metrics.totalEarnings}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Current Assignments</h2>
          {assignments.length === 0 ? (
            <p className="text-gray-500">No current assignments</p>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment) => (
                <div key={assignment._id} className="border rounded-lg p-4">
                  <h3 className="font-semibold text-lg">{assignment.complaint.type}</h3>
                  <p className="text-gray-600 mb-2">{assignment.complaint.description}</p>
                  <p className="text-sm text-gray-500 mb-2">Location: {assignment.complaint.location}</p>
                  <p className="text-sm text-gray-500 mb-4">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                  
                  {!assignment.completed && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        <button
                          onClick={() => handleUploadPhoto(assignment._id)}
                          className="px-4 py-2 text-sm text-blue-700 bg-blue-50 rounded-full hover:bg-blue-100"
                        >
                          Upload Photo
                        </button>
                      </div>
                      <button
                        onClick={() => markCompleted(assignment._id)}
                        className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Mark as Completed
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;