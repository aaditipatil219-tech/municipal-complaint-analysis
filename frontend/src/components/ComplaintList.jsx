import React, { useState } from 'react';
import axios from 'axios';

const ComplaintList = ({ 
  complaints, 
  onEdit, 
  onDelete, 
  onUpdate, 
  showEdit, 
  isAdmin, 
  onUpdateStatus,
  workers = [],
  assigning = {},
  onAssignOpen,
  onAssignChange,
  onAssignWorker
}) => {
  const [expandedId, setExpandedId] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const handleDelete = async (complaintId) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await axios.delete(`/api/complaints/${complaintId}`);
        onDelete(complaintId);
      } catch (error) {
        alert('Failed to delete complaint');
      }
    }
  };

  const handleSubmitFeedback = async (e, complaintId) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await axios.post(`/api/complaints/${complaintId}/feedback`, feedback);
      onUpdate();
      alert('Feedback submitted successfully!');
      setFeedback({ rating: 5, comment: '' });
    } catch (error) {
      alert('Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-orange-100 text-orange-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {complaints.map(complaint => (
        <div key={complaint._id} className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{complaint.type}</h3>
                <p className="text-sm text-gray-500">{new Date(complaint.date).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                  {complaint.status}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(complaint.priorityLevel)}`}>
                  {complaint.priorityLevel} Priority (Score: {complaint.priorityScore})
                </span>
              </div>
            </div>

            <p className="text-gray-700 mb-2">{complaint.description}</p>
            <p className="text-sm text-gray-600 mb-4">📍 Location: {complaint.location}</p>

            {complaint.imageUrl && (
              <div className="mb-4">
                <img
                  src={`http://localhost:5000${complaint.imageUrl}`}
                  alt="Complaint"
                  className="max-w-md h-auto rounded-lg"
                />
              </div>
            )}

            {complaint.userId && complaint.userId.name && (
              <p className="text-sm text-gray-500 mb-4">
                Submitted by: {complaint.userId.name}
              </p>
            )}

            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                {showEdit && complaint.status === 'Pending' && (
                  <>
                    <button
                      onClick={() => onEdit(complaint)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(complaint._id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>

              {isAdmin && (
                <div className="flex gap-2 items-center">
                  {complaint.status === 'Pending' && (
                    <button
                      onClick={() => { onAssignOpen && onAssignOpen(complaint._id); setExpandedId(complaint._id); }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Assign Worker
                    </button>
                  )}
                  <select
                    value={complaint.status}
                    onChange={(e) => onUpdateStatus(complaint._id, e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              )}

              {/* Worker Assignment Form */}
              {isAdmin && expandedId === complaint._id && complaint.status === 'Pending' && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Worker
                      </label>
                      <select
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        value={assigning[complaint._id]?.workerId || ''}
                        onChange={(e) => onAssignChange && onAssignChange(complaint._id, 'workerId', e.target.value)}
                      >
                        <option value="">-- Select a worker --</option>
                        {workers
                          .filter((w) => w.workStatus !== 'assigned') // Only show available workers
                          .map((worker) => {
                            const name = worker.name || worker._id || 'Unnamed';
                            const roleKey = worker.workRole || worker.role || worker.role || 'general';
                            const domainMap = {
                              water_supply: 'Water Supply Expert',
                              road_maintenance: 'Road Maintenance Engineer',
                              electrical: 'Electrical Engineer',
                              sanitation: 'Sanitation Worker',
                              sewage: 'Sewage Maintenance',
                              general: 'General Worker',
                            };
                            const domain = domainMap[roleKey] || (roleKey.charAt(0).toUpperCase() + roleKey.slice(1));

                            return (
                              <option key={worker._id} value={worker._id}>
                                {name} — {domain}
                              </option>
                            );
                          })}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Amount (₹)
                      </label>
                      <input
                        type="number"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        value={assigning[complaint._id]?.baseAmount || 500}
                        onChange={(e) => onAssignChange && onAssignChange(complaint._id, 'baseAmount', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expected Completion Date
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        value={assigning[complaint._id]?.expectedCompletionDate || ''}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => onAssignChange && onAssignChange(complaint._id, 'expectedCompletionDate', e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => {
                          const data = assigning[complaint._id];
                          if (!data?.workerId) {
                            alert('Please select a worker');
                            return;
                          }
                          onAssignWorker && onAssignWorker(complaint._id);
                          setExpandedId(null);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                      >
                        Confirm Assignment
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Expand for feedback form */}
            {complaint.status === 'Resolved' && !complaint.citizenFeedback && !isAdmin && (
              <div className="mt-4 pt-4 border-t">
                <button
                  onClick={() => setExpandedId(expandedId === complaint._id ? null : complaint._id)}
                  className="text-blue-600 hover:underline text-sm"
                >
                  {expandedId === complaint._id ? 'Cancel Feedback' : 'Provide Feedback'}
                </button>
                
                {expandedId === complaint._id && (
                  <form onSubmit={(e) => handleSubmitFeedback(e, complaint._id)} className="mt-4">
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rating
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={feedback.rating}
                        onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
                        className="w-full"
                      />
                      <div className="text-center text-sm text-gray-600">
                        {feedback.rating} / 5 stars
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Comment
                      </label>
                      <textarea
                        rows="3"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        value={feedback.comment}
                        onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                        placeholder="How was the resolution experience?"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submittingFeedback}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm disabled:bg-gray-400"
                    >
                      {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {complaint.citizenFeedback && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  <strong>Your Feedback:</strong> {complaint.citizenFeedback.rating}/5 stars
                </p>
                {complaint.citizenFeedback.comment && (
                  <p className="text-sm text-gray-600 italic mt-1">
                    "{complaint.citizenFeedback.comment}"
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ComplaintList;

