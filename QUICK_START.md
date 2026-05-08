# 🚀 Quick Start Guide

## For Students Using This Project

### ✅ Step 1: Setup (5 minutes)

```bash
# Backend
cd backend
npm install

# Create .env file
# Add your MongoDB connection string:
MONGO_URI=mongodb+srv://...
JWT_SECRET=any_secret_here
PORT=5000

# Frontend
cd ../frontend
npm install
```

### ✅ Step 2: Run the Application

**Terminal 1 (Backend):**
```bash
cd backend
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Visit: `http://localhost:3000`

**That's it! It works! 🎉**

---

## 📊 Adding Your Teacher's Dataset (Optional)

### Where to Put Your Dataset

**Location:** `backend/data/your-teacher-dataset.csv`

### Quick Import

```bash
cd backend

# Import your CSV file
npm run import-csv data/your-teacher-dataset.csv

# Or use sample dataset
npm run seed
```

### Dataset Format (CSV)

```csv
type,description,location,priorityScore,priorityLevel,keywords,weightedValue
Water Leakage,severe leakage,Ward 5,9,High,"urgent|severe",1.2
Pothole,large pothole,Main Street,8,High,"dangerous|accident",1.1
```

That's it! The system automatically uses your dataset.

---

## 🎯 What Works Without Dataset?

**Everything!** The system has built-in rule-based prioritization:

✅ User signup/login
✅ Register complaints
✅ Upload images
✅ Priority calculation (automatic!)
✅ Admin dashboard
✅ View all complaints
✅ Status updates
✅ Analytics
✅ Citizen feedback

**No dataset needed for full functionality!**

---

## 🔑 Need Help?

1. **Dataset Guide**: See `DATASET_GUIDE.md`
2. **Setup Guide**: See `SETUP.md`
3. **Main README**: See `README.md`

---

## 🎓 For Your Project Presentation

### Key Points to Mention:

1. **Priority System**: 
   - Rule-based (default)
   - Dataset-based (optional)
   - Hybrid approach (best)

2. **Features**:
   - JWT Authentication
   - Image Upload
   - Real-time Updates
   - Analytics Dashboard
   - Citizen Feedback

3. **Tech Stack**: MERN (MongoDB, Express, React, Node.js)

4. **Innovation**: Automatically switches between rule-based and dataset-based prioritization!

---

## 📝 Example Dataset Structure

Your teacher might give you data like this:

**CSV Format:**
```csv
ComplaintType,Description,Location,PriorityScore,Level
Water Leakage,Severe flooding,City Center,9,High
Garbage,Bin overflow,Suburb,5,Medium
```

Just put it in `backend/data/` and import:
```bash
npm run import-csv data/your-file.csv
```

---

**Remember**: Website works perfectly even WITHOUT dataset! 🚀

