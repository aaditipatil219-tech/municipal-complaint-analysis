# 📊 Dataset Integration Guide

## Overview

Your system now supports **dataset-based prioritization**. You can add your teacher's dataset OR the system will work perfectly fine without it using rule-based prioritization.

## 🚀 Quick Start

### Option 1: Use Without Dataset (Simplest)
The system **works perfectly** without any dataset!
- Just set up MongoDB and run the app
- Priority is calculated using intelligent rules
- No dataset needed!

### Option 2: Add Your Teacher's Dataset

#### Step 1: Prepare Your Dataset
Place your CSV or JSON file in `backend/data/`

If you have a CSV, format it like this:
```csv
type,description,location,priorityScore,priorityLevel,keywords,weightedValue
Water Leakage,severe leakage,Ward 5,9,High,"urgent|severe",1.2
```

If you have JSON:
```json
[{
  "type": "Water Leakage",
  "description": "severe leakage",
  "location": "Ward 5",
  "priorityScore": 9,
  "priorityLevel": "High",
  "keywords": ["urgent", "severe"],
  "weightedValue": 1.2
}]
```

#### Step 2: Import Your Dataset
```bash
# For CSV files
npm run import-csv backend/data/your-dataset.csv

# Or use sample dataset
npm run seed
```

#### Step 3: That's It!
The system automatically detects your dataset and uses it for prioritization.

## 📁 File Structure

```
backend/
├── data/                          ← Put your datasets here
│   ├── example-dataset.csv       ← Example CSV format
│   ├── example-dataset.json      ← Example JSON format
│   └── README.md                 ← Instructions
├── scripts/
│   ├── seedDataset.js            ← Seeds sample data
│   ├── importCSV.js              ← Imports your CSV
│   └── README.md                 ← How to use scripts
└── utils/
    └── priorityEngine.js         ← Priority calculation logic
```

## 🔧 How Priority Calculation Works

### Without Dataset (Default)
System uses rule-based scoring:
- Type importance (Water Leakage = +4 points)
- Urgent keywords (+2 points)
- Location frequency (+3 points)
- User's open complaints (+2 points)

### With Your Dataset (Automatic)
System uses hybrid approach:
- 60% dataset-based similarity matching
- 40% rule-based scoring
- Automatically activated if dataset exists

## 🎯 Where to Add Your Datasets

### Recommended: `backend/data/` folder
```
backend/
  └── data/
      ├── your-teacher-dataset.csv     ← Put here!
      └── another-dataset.json         ← Or here!
```

### Then Import:
```bash
cd backend
npm run import-csv data/your-teacher-dataset.csv
```

## 📊 Viewing Your Dataset

After importing, check your dataset:

### Via Admin Dashboard
The system has a dataset management page (for future enhancement)

### Via MongoDB
```bash
# In MongoDB shell
use complaint-db
db.prioritydatasets.find().pretty()
```

### Via API
```bash
# Get all entries (Admin only)
GET http://localhost:5000/api/dataset

# Get statistics
GET http://localhost:5000/api/dataset/stats
```

## 🧪 Testing with Sample Dataset

```bash
# 1. Start MongoDB and connect
# 2. Run seed script
cd backend
npm run seed

# 3. Check if imported
# Look for "Successfully inserted X records"
```

## 📝 Dataset Fields Explained

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `type` | String | Complaint type | "Water Leakage" |
| `description` | String | Complaint description | "severe water leakage" |
| `location` | String | Location | "Ward 5" |
| `priorityScore` | Number | Score (0-15) | 9 |
| `priorityLevel` | String | Low/Medium/High | "High" |
| `keywords` | Array | Important keywords | ["urgent", "severe"] |
| `weightedValue` | Number | Weight (0.5-2.0) | 1.2 |

## 💡 Tips for Your Teacher's Dataset

1. **More examples = Better accuracy**
2. **Include various scenarios** (high, medium, low priority)
3. **Keywords matter** - Add relevant keywords to help matching
4. **weightedValue** - Use 1.2+ for important examples

## ✅ What Works Without Dataset

- ✅ User authentication
- ✅ Complaint registration
- ✅ Image upload
- ✅ Priority calculation (rule-based)
- ✅ Admin dashboard
- ✅ Citizen dashboard
- ✅ Status updates
- ✅ Feedback system
- ✅ Analytics

**Everything works without dataset!**

## 🎓 Example Scenarios

### Scenario 1: No Dataset
```bash
# Just run the app
npm start
# Priority = Rule-based ✅
```

### Scenario 2: Your Teacher's Dataset
```bash
# 1. Put CSV in backend/data/
# 2. Import it
npm run import-csv data/teacher-dataset.csv
# 3. Run app
npm start
# Priority = Hybrid (Dataset + Rules) ✅
```

### Scenario 3: Sample Dataset
```bash
npm run seed
npm start
# Uses example dataset for learning ✅
```

## 🔍 How to Verify Dataset is Working

1. Create a complaint
2. Check the complaint's `priorityMethod` field in database
3. If shows "hybrid" or "dataset-based" → Dataset is working!
4. If shows "rule-based" → No dataset, using rules (still works!)

## 📞 Need Help?

Check:
- `backend/data/README.md` - Dataset directory guide
- `backend/scripts/README.md` - Script usage
- This file - Overview and quick start

---

**Remember**: The website works perfectly even without any dataset. Your dataset makes it smarter! 🚀

