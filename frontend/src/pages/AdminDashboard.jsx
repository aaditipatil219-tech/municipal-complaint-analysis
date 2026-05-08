import React, { useState, useEffect } from "react";
import axios from "axios";
import ComplaintList from "../components/ComplaintList";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [assigning, setAssigning] = useState({});
  const [filter, setFilter] = useState({ status: "", type: "", priority: "" });
  const [loading, setLoading] = useState(true);

  // ✅ Fetch workers
  const fetchWorkers = async () => {
    try {
      const resp = await axios.get("/api/admin/worker-analytics");
      const normalized = (resp.data || []).map((w) => ({
        ...w,
        workRole: w.workRole || w.role,
        workStatus: w.workStatus || w.status,
      }));
      setWorkers(normalized);
      console.log("✅ Fetched workers:", normalized);
    } catch (err) {
      console.error("❌ Error fetching workers:", err);
    }
  };

  // ✅ Fetch complaints
  const fetchComplaints = async () => {
    try {
      const response = await axios.get("/api/complaints");
      setComplaints(response.data || []);
      console.log("✅ Complaints fetched:", response.data);
    } catch (error) {
      console.error("❌ Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const response = await axios.get("/api/complaints/analytics/summary");
      setAnalytics(response.data || {});
      console.log("✅ Analytics fetched:", response.data);
    } catch (error) {
      console.error("❌ Error fetching analytics:", error);
    }
  };

  // ✅ Update complaint status
  const handleUpdateStatus = async (complaintId, status) => {
    try {
      await axios.put(`/api/complaints/${complaintId}/status`, { status });
      await Promise.all([fetchComplaints(), fetchAnalytics()]);
      console.log(`✅ Complaint ${complaintId} updated to ${status}`);
    } catch (error) {
      console.error("❌ Error updating status:", error);
    }
  };

  // ✅ Assignment form open/change/submit
  const handleAssignOpen = (complaintId) => {
    setAssigning((prev) => ({
      ...prev,
      [complaintId]: {
        workerId: "",
        baseAmount: 500,
        expectedCompletionDate: new Date().toISOString().slice(0, 10),
      },
    }));
  };

  const handleAssignChange = (complaintId, field, value) => {
    setAssigning((prev) => ({
      ...prev,
      [complaintId]: { ...prev[complaintId], [field]: value },
    }));
  };

  const handleAssignSubmit = async (complaintId) => {
    try {
      const data = assigning[complaintId];
      if (!data || !data.workerId) {
        alert("Please select a worker before assigning!");
        return;
      }

      await axios.post("/api/admin/assign-work", {
        complaintId,
        workerId: data.workerId,
        baseAmount: Number(data.baseAmount),
        expectedCompletionDate: data.expectedCompletionDate,
      });

      setAssigning((prev) => {
        const copy = { ...prev };
        delete copy[complaintId];
        return copy;
      });

      await Promise.all([fetchComplaints(), fetchAnalytics(), fetchWorkers()]);
      console.log("✅ Assignment successful:", data);
    } catch (err) {
      console.error("❌ Error during assignment:", err);
      alert(err.response?.data?.message || "Assignment failed!");
    }
  };

  // ✅ Load initial data
  useEffect(() => {
    Promise.all([fetchComplaints(), fetchAnalytics(), fetchWorkers()]);
  }, []);

  // ✅ Filter complaints
  const filteredComplaints = complaints.filter((complaint) => {
    if (filter.status && complaint.status !== filter.status) return false;
    if (filter.type && complaint.type !== filter.type) return false;
    if (filter.priority && complaint.priorityLevel !== filter.priority)
      return false;
    return true;
  });

  // ✅ Chart data
  const chartData =
    analytics &&
    analytics.complaintsByType &&
    analytics.complaintsByPriority
      ? {
          byType: {
            labels: analytics.complaintsByType.map((item) => item._id),
            datasets: [
              {
                label: "Complaints by Type",
                data: analytics.complaintsByType.map((item) => item.count),
                backgroundColor: [
                  "rgba(54, 162, 235, 0.6)",
                  "rgba(255, 99, 132, 0.6)",
                  "rgba(255, 206, 86, 0.6)",
                  "rgba(75, 192, 192, 0.6)",
                  "rgba(153, 102, 255, 0.6)",
                  "rgba(255, 159, 64, 0.6)",
                ],
              },
            ],
          },
          byPriority: {
            labels: analytics.complaintsByPriority.map((item) => item._id),
            datasets: [
              {
                label: "Complaints by Priority",
                data: analytics.complaintsByPriority.map((item) => item.count),
                backgroundColor: [
                  "rgba(255, 99, 132, 0.6)",
                  "rgba(255, 206, 86, 0.6)",
                  "rgba(75, 192, 192, 0.6)",
                ],
              },
            ],
          },
        }
      : null;

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );

  // ✅ MAIN RETURN
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

      {/* ✅ Statistics */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-2xl font-bold text-blue-600">
              {analytics.totalComplaints}
            </div>
            <div className="text-gray-600">Total Complaints</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-2xl font-bold text-yellow-600">
              {analytics.pendingCount}
            </div>
            <div className="text-gray-600">Pending</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-2xl font-bold text-purple-600">
              {analytics.inProgressCount}
            </div>
            <div className="text-gray-600">In Progress</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-2xl font-bold text-green-600">
              {analytics.resolvedCount}
            </div>
            <div className="text-gray-600">Resolved</div>
          </div>
        </div>
      )}

      {/* ✅ Charts */}
      {chartData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Complaints by Type</h3>
            <Bar data={chartData.byType} />
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Priority Distribution</h3>
            <Doughnut data={chartData.byPriority} />
          </div>
        </div>
      )}

      {/* ✅ Filters */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={filter.status}
              onChange={(e) =>
                setFilter({ ...filter, status: e.target.value })
              }
            >
              <option value="">All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
            >
              <option value="">All</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Garbage Overflow">Garbage Overflow</option>
              <option value="Pothole">Pothole</option>
              <option value="Streetlight Issue">Streetlight Issue</option>
              <option value="Sewage Problem">Sewage Problem</option>
              <option value="Road Damage">Road Damage</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={filter.priority}
              onChange={(e) =>
                setFilter({ ...filter, priority: e.target.value })
              }
            >
              <option value="">All</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>
      </div>

      {/* ✅ Complaints List */}
      <div>
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          All Complaints ({filteredComplaints.length})
        </h2>

        <ComplaintList
          complaints={filteredComplaints}
          onUpdateStatus={handleUpdateStatus}
          isAdmin={true}
          workers={workers}
          assigning={assigning}
          onAssignWorker={handleAssignSubmit}
          onAssignOpen={handleAssignOpen}
          onAssignChange={handleAssignChange}
        />

        {filteredComplaints.length === 0 && (
          <div className="bg-gray-100 p-8 rounded-lg text-center text-gray-600">
            No complaints found.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
