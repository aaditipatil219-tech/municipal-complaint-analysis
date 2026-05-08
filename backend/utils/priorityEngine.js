const Complaint = require('../models/Complaint');
const PriorityDataset = require('../models/PriorityDataset');
const mlBridge = require('./mlBridge');

// Rule-based priority calculation (works without dataset)
const calculateRuleBasedPriority = async (complaint) => {
  let score = 0;
  const description = complaint.description.toLowerCase();

  // Rule 1: Type-based priority
  const typeScores = {
    'Water Leakage': 4,
    'Sewage Problem': 4,
    'Pothole': 3,
    'Streetlight Issue': 2,
    'Road Damage': 3,
    'Garbage Overflow': 2,
    'Other': 1
  };
  score += typeScores[complaint.type] || 1;

  // Rule 2: Urgent keywords
  const urgentKeywords = ['urgent', 'accident', 'severe', 'dangerous', 'critical', 'emergency', 'immediate'];
  if (urgentKeywords.some(keyword => description.includes(keyword))) {
    score += 2;
  }

  // Rule 3: Multiple complaints from same location
  const locationCount = await Complaint.countDocuments({ 
    location: complaint.location,
    status: { $in: ['Pending', 'In Progress'] }
  });
  if (locationCount > 1) {
    score += Math.min(locationCount - 1, 3);
  }

  // Rule 4: Old unresolved complaints
  const userOpenComplaints = await Complaint.countDocuments({
    userId: complaint.userId,
    status: { $in: ['Pending', 'In Progress'] }
  });
  if (userOpenComplaints > 1) {
    score += 2;
  }

  return score;
};

// Dataset-based priority calculation
const calculateDatasetBasedPriority = async (complaint) => {
  try {
    // If an external ML model is configured, try it first.
    try {
      const mlScore = await mlBridge.predictScore(complaint);
      if (typeof mlScore === 'number') {
        complaint.priorityMethod = 'dataset-based-ml';
        return Math.max(0, Math.min(15, Math.round(mlScore)));
      }
    } catch (err) {
      // ML bridge not available or failed; fall back to dataset rules below.
      // Log at debug level to avoid noisy startup errors.
      console.debug('ML bridge predict failed or not configured:', err.message || err);
    }
    // Find similar complaints in the dataset
    const similarComplaints = await PriorityDataset.find({
      type: complaint.type
    });

    if (similarComplaints.length === 0) {
      // No dataset data, fallback to rules
      return await calculateRuleBasedPriority(complaint);
    }

    let score = 0;
    const description = complaint.description.toLowerCase();
    const location = complaint.location.toLowerCase();

    // Calculate average priority from similar dataset entries
    let totalScore = 0;
    let totalWeight = 0;

    for (const datasetItem of similarComplaints) {
      let relevance = 0;

      // Check keyword matches
      if (datasetItem.keywords && datasetItem.keywords.length > 0) {
        const matchingKeywords = datasetItem.keywords.filter(keyword =>
          description.includes(keyword.toLowerCase()) || location.includes(keyword.toLowerCase())
        ).length;
        relevance += matchingKeywords / datasetItem.keywords.length;
      }

      // Check description similarity
      const descriptionWords = datasetItem.description.toLowerCase().split(' ');
      const matchCount = descriptionWords.filter(word => 
        description.includes(word) && word.length > 3
      ).length;
      relevance += matchCount / descriptionWords.length;

      totalScore += datasetItem.priorityScore * (1 + relevance * datasetItem.weightedValue);
      totalWeight += 1 + relevance * datasetItem.weightedValue;
    }

    score = totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;

    // Additional rules for fine-tuning
    const urgentKeywords = ['urgent', 'accident', 'severe', 'dangerous', 'critical', 'emergency'];
    if (urgentKeywords.some(keyword => description.includes(keyword))) {
      score += 2;
    }

    // Location frequency
    const locationCount = await Complaint.countDocuments({ 
      location: complaint.location,
      status: { $in: ['Pending', 'In Progress'] }
    });
    if (locationCount > 1) {
      score += Math.min(locationCount - 1, 2);
    }

    return Math.max(0, Math.min(15, score)); // Cap between 0-15
  } catch (error) {
    console.error('Error in dataset-based priority:', error);
    return await calculateRuleBasedPriority(complaint);
  }
};

// Hybrid approach: combines rules and dataset
const calculateHybridPriority = async (complaint) => {
  const ruleScore = await calculateRuleBasedPriority(complaint);
  const datasetScore = await calculateDatasetBasedPriority(complaint);
  
  // Weighted average (60% dataset if available, 40% rules)
  const weightedScore = (datasetScore * 0.6) + (ruleScore * 0.4);
  return Math.round(weightedScore);
};

// Main priority calculation function (auto-selects best method)
const calculatePriorityScore = async (complaint) => {
  try {
    // Check if dataset has data
    const datasetCount = await PriorityDataset.countDocuments();
    
    if (datasetCount === 0) {
      // No dataset, use rule-based
      const score = await calculateRuleBasedPriority(complaint);
      complaint.priorityMethod = 'rule-based';
      return score;
    }

    // Has dataset, use hybrid approach
    const score = await calculateHybridPriority(complaint);
    complaint.priorityMethod = 'hybrid';
    return score;
  } catch (error) {
    console.error('Error calculating priority:', error);
    const score = await calculateRuleBasedPriority(complaint);
    complaint.priorityMethod = 'rule-based';
    return score;
  }
};

const determinePriorityLevel = (score) => {
  if (score >= 8) return 'High';
  if (score >= 5) return 'Medium';
  return 'Low';
};

module.exports = {
  calculatePriorityScore,
  determinePriorityLevel,
  calculateRuleBasedPriority,
  calculateDatasetBasedPriority,
  calculateHybridPriority
};

