const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  fiscalYear: {
    type: String,
    required: true,
    unique: true
  },
  totalBudget: {
    type: Number,
    required: true
  },
  allocations: [{
    category: {
      type: String,
      enum: ['sanitation', 'electrical', 'road_maintenance', 'water_supply', 'sewage'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    spent: {
      type: Number,
      default: 0
    }
  }],
  transactions: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['allocation', 'expense', 'adjustment'],
      required: true
    },
    category: {
      type: String,
      enum: ['sanitation', 'electrical', 'road_maintenance', 'water_supply', 'sewage'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    description: String,
    relatedWorkAssignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkAssignment'
    }
  }],
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update spent amount when adding transactions
budgetSchema.pre('save', function(next) {
  if (this.isModified('transactions')) {
    // Recalculate spent amounts for each category
    const spentByCategory = {};
    this.transactions.forEach(t => {
      if (t.type === 'expense') {
        spentByCategory[t.category] = (spentByCategory[t.category] || 0) + t.amount;
      }
    });
    
    // Update allocations spent amounts
    this.allocations.forEach(a => {
      a.spent = spentByCategory[a.category] || 0;
    });
  }
  this.updatedAt = new Date();
  next();
});

// Get remaining budget for a category
budgetSchema.methods.getRemainingBudget = function(category) {
  const allocation = this.allocations.find(a => a.category === category);
  if (!allocation) return 0;
  return allocation.amount - allocation.spent;
};

// Get total spent amount
budgetSchema.methods.getTotalSpent = function() {
  return this.allocations.reduce((total, a) => total + a.spent, 0);
};

// Get total remaining budget
budgetSchema.methods.getTotalRemaining = function() {
  return this.totalBudget - this.getTotalSpent();
};

// Get spending percentage
budgetSchema.methods.getSpendingPercentage = function() {
  return (this.getTotalSpent() / this.totalBudget) * 100;
};

module.exports = mongoose.model('Budget', budgetSchema);