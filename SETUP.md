# Setup Instructions

## Quick Start Guide

### 1. Install Dependencies

#### Backend
```bash
cd backend
npm install
```

#### Frontend
```bash
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env` file in the `backend` folder:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/complaint-db?retryWrites=true&w=majority
JWT_SECRET=your_very_secure_secret_key_here_change_in_production
PORT=5000
NODE_ENV=development
```

**Important:** Replace the MongoDB connection string with your own from MongoDB Atlas (free tier works fine).

### 3. Create Uploads Directory

The uploads directory should already exist. If not:

```bash
cd backend
mkdir uploads
```

### 4. Start the Application

#### Terminal 1 - Backend
```bash
cd backend
npm start
```
Server will run on `http://localhost:5000`

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```
Application will run on `http://localhost:3000`

### 5. Access the Application

Open your browser and go to: `http://localhost:3000`

## First Steps After Launch

1. **Create an Admin Account**: 
   - Go to Signup
   - Select "Admin" role
   - Register with your email

2. **Create a Citizen Account**:
   - Signup with role "Citizen"
   - Register your first complaint

3. **Test the System**:
   - As Citizen: Create complaints, upload images
   - As Admin: View dashboard, update status, check analytics

## Default Accounts (for testing)

You can create these accounts after first launch:

**Citizen Account:**
- Email: citizen@test.com
- Password: test1234

**Admin Account:**
- Email: admin@test.com
- Password: admin1234

**Note:** These are just examples. Create your own accounts.

## MongoDB Atlas Setup (If needed)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (Free M0 tier)
4. Click "Connect" → Choose "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database password
7. Replace `<dbname>` with `complaint-db` or your preferred database name

## Troubleshooting

### Backend won't start
- Check if MongoDB connection string is correct
- Ensure port 5000 is not in use
- Check `.env` file exists and has correct format

### Frontend won't start
- Check if port 3000 is available
- Run `npm install` again in frontend folder
- Clear node_modules and reinstall

### Images not uploading
- Ensure uploads directory exists in backend folder
- Check file permissions on uploads directory
- Verify Multer configuration in complaintRoutes.js

### CORS errors
- Ensure backend CORS is enabled (already configured in server.js)
- Check that you're accessing frontend from correct port

## Building for Production

### Backend
The backend can be deployed to platforms like:
- Render
- Heroku
- Railway
- DigitalOcean

Update the frontend API URLs to point to your production backend.

### Frontend
```bash
cd frontend
npm run build
```

Deploy the `dist` folder to:
- Vercel
- Netlify
- AWS Amplify

## Testing the Complete Flow

1. **Signup as Citizen** → Login
2. **Register a complaint** with image
3. **Check priority** is automatically calculated
4. **Login as Admin** → View all complaints
5. **Update status** to "In Progress"
6. **Update status** to "Resolved"
7. **Login as Citizen** → Submit feedback
8. **View analytics** in Admin Dashboard

## Feature Checklist

✅ JWT Authentication
✅ User Signup/Login
✅ Citizen & Admin Roles
✅ Complaint Registration
✅ Image Upload (Multer)
✅ Automatic Priority Scoring
✅ Admin Dashboard
✅ Filter & Search
✅ Status Updates
✅ Analytics Charts
✅ Citizen Feedback
✅ Geolocation Support
✅ Edit/Delete Complaints

Enjoy your Municipal Complaint Management System! 🎉

