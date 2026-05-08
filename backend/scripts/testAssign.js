require('dotenv').config();
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');

(async () => {
  try {
    const API = 'http://localhost:5001';

    console.log('Signing up admin...');
    const adminResp = await (await fetch(`${API}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Admin Test', email: 'admin_test@example.local', password: 'password123', role: 'admin' })
    })).json();
    console.log('Admin signup response:', adminResp);
    const adminToken = adminResp.token;

    console.log('Signing up worker...');
    const workerResp = await (await fetch(`${API}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Worker Test', email: 'worker_test@example.local', password: 'password123', role: 'worker', workRole: 'sanitation' })
    })).json();
    console.log('Worker signup response:', workerResp);
    const workerId = workerResp.user?.id || workerResp.user?._id || workerResp.userId || workerResp.id || (workerResp.user && workerResp.user.id);

    console.log('Signing up citizen...');
    const citizenResp = await (await fetch(`${API}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Citizen Test', email: 'citizen_test@example.local', password: 'password123', role: 'citizen' })
    })).json();
    console.log('Citizen signup response:', citizenResp);
    const citizenId = citizenResp.user?.id || citizenResp.user?._id || citizenResp.userId || citizenResp.id;

    // connect to mongoose to create complaint directly (avoid multipart)
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Creating complaint in DB...');
    const complaint = new Complaint({
      userId: citizenId,
      type: 'Garbage Overflow',
      description: 'Test garbage overflow complaint',
      location: 'Test Location',
      budget: { category: 'sanitation' }
    });
    await complaint.save();
    console.log('Created complaint:', complaint._id);

    // Try assigning via API
    console.log('Attempting to assign worker via API...');
    const assignResp = await (await fetch(`${API}/api/admin/assign-work`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ complaintId: complaint._id.toString(), workerId: workerId, baseAmount: 500, expectedCompletionDate: new Date(Date.now()+3*24*3600*1000) })
    })).json();

    console.log('Assign response:', assignResp);

    process.exit(0);
  } catch (err) {
    console.error('Test script error:', err);
    process.exit(1);
  }
})();
