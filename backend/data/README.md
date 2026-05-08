# Dataset Directory

**Put your CSV or JSON datasets here!**

## Adding Your Teacher's Dataset

1. Place your dataset file here (e.g., `complaints-dataset.csv`)
2. Run the seed script: `node scripts/seedDataset.js`
3. The system will automatically use your dataset for prioritization

## File Format

### CSV Format:
```csv
type,description,location,priorityScore,priorityLevel,keywords,weightedValue
Water Leakage,severe water leakage causing flooding,Ward 5,9,High,"severe|flooding|leakage",1.2
```

### JSON Format:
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

## How It Works

- **Without dataset**: System uses rule-based prioritization (works fine!)
- **With your dataset**: System uses hybrid approach (dataset + rules)
- **Automatic**: System checks for dataset and selects best method

