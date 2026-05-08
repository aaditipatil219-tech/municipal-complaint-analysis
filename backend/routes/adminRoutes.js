const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');
const Budget = require('../models/Budget');
const WorkAssignment = require('../models/WorkAssignment');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

// Create or update fiscal year budget
router.post('/budget', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { fiscalYear, totalBudget, allocations } = req.body;

    let budget = await Budget.findOne({ fiscalYear });
    if (budget) {
      budget.totalBudget = totalBudget;
      budget.allocations = allocations;
    } else {
      budget = new Budget({ fiscalYear, totalBudget, allocations });
    }

    await budget.save();
    res.status(201).json({ message: 'Budget updated successfully', budget });
  } catch (error) {
    console.error('Budget update error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get budget summary and analytics
router.get('/budget/analytics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const currentBudget = await Budget.findOne({ status: 'active' })
      .sort('-createdAt');

    if (!currentBudget) {
      return res.status(404).json({ message: 'No active budget found' });
    }

    // Calculate spending analytics
    const analytics = {
      totalBudget: currentBudget.totalBudget,
      totalSpent: currentBudget.getTotalSpent(),
      totalRemaining: currentBudget.getTotalRemaining(),
      spendingPercentage: currentBudget.getSpendingPercentage(),
      categoryBreakdown: currentBudget.allocations.map(a => ({
        category: a.category,
        allocated: a.amount,
        spent: a.spent,
        remaining: a.amount - a.spent,
        spendingPercentage: (a.spent / a.amount) * 100
      }))
    };

    // Get monthly spending trend
    const monthlySpending = await WorkAssignment.aggregate([
      {
        $match: {
          status: 'completed',
          completedAt: { $exists: true }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$completedAt' },
            month: { $month: '$completedAt' }
          },
          totalSpent: { $sum: '$paymentDetails.totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Get spending by complaint type
    const spendingByType = await Complaint.aggregate([
      {
        $match: {
          status: 'Resolved'
        }
      },
      {
        $group: {
          _id: '$type',
          totalCost: { $sum: '$budget.actualCost' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      analytics,
      monthlySpending,
      spendingByType
    });
  } catch (error) {
    console.error('Budget analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Assign work to worker
router.post('/assign-work', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { complaintId, workerId, baseAmount, expectedCompletionDate } = req.body;
    console.log('Assign-work request received:', { complaintId, workerId, baseAmount, expectedCompletionDate, by: req.user && req.user._id });

    // Validate completion date
    const completionDate = new Date(expectedCompletionDate);
    if (isNaN(completionDate.getTime()) || completionDate < new Date()) {
      return res.status(400).json({ message: 'Invalid completion date. Must be a future date.' });
    }

    // Validate complaint and worker
    const [complaint, worker] = await Promise.all([
      Complaint.findById(complaintId),
      User.findById(workerId)
    ]);

    if (!complaint) {
      console.log('Assignment failed: complaint not found', complaintId);
      return res.status(404).json({ message: 'Complaint not found' });
    }
    if (!worker || worker.role !== 'worker') {
      console.log('Assignment failed: worker not found or not a worker', workerId, worker && worker.role);
      return res.status(404).json({ message: 'Worker not found' });
    }
    if (worker.workStatus && worker.workStatus !== 'available') {
      console.log('Assignment failed: worker not available', workerId, 'workStatus=', worker.workStatus);
      return res.status(400).json({ message: 'Worker is not available' });
    }
    // Set worker status to available if it's null
    if (worker.workStatus === null) {
      worker.workStatus = 'available';
    }

    // Create work assignment
    const assignment = new WorkAssignment({
      complaintId,
      workerId,
      assignedBy: req.user._id,
      workType: complaint.type,
      expectedCompletionDate,
      paymentDetails: {
        baseAmount,
        totalAmount: baseAmount
      }
    });

    // Update complaint and worker status
    complaint.status = 'In Progress';
    complaint.workAssignment = assignment._id;
    worker.workStatus = 'assigned';
    worker.performanceMetrics.totalAssignments += 1;
    
    // Send email to worker about new assignment
    const { sendEmail } = require('../utils/emailService');
    await sendEmail(
      worker.email,
      'New Work Assignment',
      `You have been assigned to handle a new complaint.\n\nComplaint Type: ${complaint.type}\nLocation: ${complaint.location}\nExpected Completion: ${expectedCompletionDate}`,
      `<h2>New Work Assignment</h2>
      <p>You have been assigned to handle a new complaint.</p>
      <p><strong>Complaint Type:</strong> ${complaint.type}</p>
      <p><strong>Location:</strong> ${complaint.location}</p>
      <p><strong>Expected Completion:</strong> ${expectedCompletionDate}</p>`
    );

    // Save all changes
    await Promise.all([
      assignment.save(),
      complaint.save(),
      worker.save()
    ]);

    res.status(201).json({
      message: 'Work assigned successfully',
      assignment
    });
  } catch (error) {
    console.error('Assign work error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify completed work and process payment
router.post('/verify-work/:assignmentId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { verificationNotes } = req.body;
    const assignment = await WorkAssignment.findById(req.params.assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    if (assignment.status !== 'completed') {
      return res.status(400).json({ message: 'Assignment not ready for verification' });
    }

    // Update assignment
    assignment.status = 'verified';
    assignment.verifiedAt = new Date();
    assignment.adminNotes = verificationNotes;
    assignment.paymentDetails.status = 'paid';
    assignment.paymentDetails.paidAt = new Date();

    // Update complaint
    const complaint = await Complaint.findById(assignment.complaintId);
    complaint.status = 'Resolved';
    complaint.resolutionDate = new Date();
    complaint.budget.actualCost = assignment.paymentDetails.totalAmount;

    // Update worker
    const worker = await User.findById(assignment.workerId);
    worker.workStatus = 'available';
    worker.performanceMetrics.totalEarnings += assignment.paymentDetails.totalAmount;

    // Update budget transactions
    const currentBudget = await Budget.findOne({ status: 'active' });
    if (currentBudget) {
      currentBudget.transactions.push({
        type: 'expense',
        category: complaint.budget.category,
        amount: assignment.paymentDetails.totalAmount,
        description: `Payment for complaint #${complaint._id}`,
        relatedWorkAssignment: assignment._id
      });
      await currentBudget.save();
    }

    // Award points to user if not already awarded
    if (complaint.pointsStatus === 'pending') {
      const user = await User.findById(complaint.userId);
      user.points += complaint.pointsAwarded;
      complaint.pointsStatus = 'awarded';
      await user.save();
    }

    // Save all changes
    await Promise.all([
      assignment.save(),
      complaint.save(),
      worker.save()
    ]);

    res.json({
      message: 'Work verified and payment processed',
      assignment
    });
  } catch (error) {
    console.error('Verify work error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get worker performance analytics
router.get('/worker-analytics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    // Get all workers with their metrics
    const workers = await User.find({ role: 'worker' })
      .select('name workRole workStatus email performanceMetrics');

    // Get completion statistics
    const completionStats = await WorkAssignment.aggregate([
      {
        $match: { status: 'completed' }
      },
      {
        $group: {
          _id: '$workerId',
          avgCompletionTime: { $avg: { $subtract: ['$completedAt', '$assignedAt'] } },
          totalEarlyCompletions: {
            $sum: {
              $cond: [
                { $gt: ['$paymentDetails.earlyCompletionBonus', 0] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    // Combine worker data with completion stats
    const workerAnalytics = workers.map(worker => {
      const stats = completionStats.find(s => s._id.equals(worker._id)) || {};
      return {
        _id: worker._id, // include _id for frontend compatibility
        workerId: worker._id,
        name: worker.name,
        role: worker.workRole,
        status: worker.workStatus,
        email: worker.email,
        metrics: worker.performanceMetrics,
        avgCompletionTimeHours: stats.avgCompletionTime ? stats.avgCompletionTime / (1000 * 60 * 60) : 0,
        totalEarlyCompletions: stats.totalEarlyCompletions || 0,
        efficiency: worker.performanceMetrics.completedAssignments > 0
          ? (worker.performanceMetrics.earlyCompletions / worker.performanceMetrics.completedAssignments) * 100
          : 0
      };
    });

    res.json(workerAnalytics);
  } catch (error) {
    console.error('Worker analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;