# Dataset Management for Priority Scoring

## Overview

The priority system supports **three modes**:
1. **Rule-Based** (Default): Uses predefined rules - works without any dataset
2. **Dataset-Based**: Uses training data from your datasets
3. **Hybrid**: Combines rules + dataset for best accuracy

## Adding Your Dataset

### Option 1: Add Your CSV File

1. Place your CSV file in the `backend/data/` directory
2. Format should be:
   ```csv
   type,description,location,priorityScore,priorityLevel,keywords,weightedValue
   Water Leakage,severe water leakage causing flooding,Ward 5,9,High,"severe|flooding|leakage",1.2
   ```

3. Run the import script:
   ```bash
   node scripts/importCSV.js
   ```

### Option 2: Add Your JSON File

1. Place your JSON file in the `backend/data/` directory
2. Format:
   ```json
   [
     {
       "type": "Water Leakage",
       "description": "severe water leakage causing flooding",
       "location": "Ward 5",
       "priorityScore": 9,
       "priorityLevel": "High",
       "keywords": ["severe", "flooding", "leakage"],
       "weightedValue": 1.2
     }
   ]
   ```

3. Update `seedDataset.js` to load your file

### Option 3: Use Sample Dataset

The system includes a sample dataset with 7 entries.

To seed it:
```bash
node scripts/seedDataset.js
```

## Dataset Fields

- **type**: Complaint type (Water Leakage, Pothole, etc.)
- **description**: Example complaint description
- **location**: Location string
- **priorityScore**: Numeric score (0-15)
- **priorityLevel**: High, Medium, or Low
- **keywords**: Array of important keywords
- **weightedValue**: Weight for this entry (1.0 = normal)

## Priority Calculation

The system automatically:
1. Checks if dataset exists in MongoDB
2. If yes → Uses hybrid approach (60% dataset + 40% rules)
3. If no → Uses pure rule-based approach

**Your website will work perfectly even without any dataset!**

## Viewing Dataset

To see what's in the dataset:
```bash
# In MongoDB shell
db.prioritydatasets.find().pretty()
```

## Updating Dataset

Add new entries directly to MongoDB:
```javascript
use complaint-db
db.prioritydatasets.insertOne({
  type: "Water Leakage",
  description: "your example",
  location: "Ward 5",
  priorityScore: 8,
  priorityLevel: "High",
  keywords: ["urgent", "leakage"],
  weightedValue: 1.1
})
```

## Where to Put Your Teacher's Dataset

1. If it's a CSV file → Put in `backend/data/your-dataset.csv`
2. If it's JSON → Put in `backend/data/your-dataset.json`
3. Update the import script to read your file format
4. Run the seed script

The system will automatically pick it up!

