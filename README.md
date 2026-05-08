# Municipal Complaint Analysis and Prioritization System

A full-stack MERN application for managing municipal complaints with automatic priority analysis and AI-powered categorization.

## 🚀 Features

- **User Authentication** - JWT-based authentication with role-based access (Citizen/Admin)
- **Complaint Management** - Register, view, edit, and delete complaints
- **Image Upload** - Upload images with complaints using Multer
- **Automatic Priority Analysis** - Rule-based priority scoring system
- **Admin Dashboard** - View, filter, and manage all complaints
- **Analytics** - Visual charts showing complaint statistics
- **Citizen Feedback** - Submit ratings and comments after resolution
- **Real-time Updates** - Dynamic status updates and notifications

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- npm or yarn

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd mini_project
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
MONGO_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/complaint-db?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

Create the uploads directory:

```bash
mkdir uploads
```

### 3. (Optional) Add Your Teacher's Dataset

If you have a dataset for prioritization:

```bash
# Place your CSV/JSON in backend/data/ folder
# Then run one of these:
npm run seed              # Use sample dataset
npm run import-csv path  # Import your own CSV
```

Start the backend server:

```bash
npm start
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔑 Environment Variables

### Backend (.env)

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

## 📊 Priority Scoring System

The system supports **TWO modes** for prioritization:

### 🔵 Mode 1: Rule-Based (Default - Works without any dataset!)
Priority scores calculated using intelligent rules:

1. **Type-based Priority** (1-4 points)
   - Water Leakage: +4
   - Sewage Problem: +4
   - Pothole: +3
   - Road Damage: +3
   - Streetlight Issue: +2
   - Garbage Overflow: +2

2. **Urgent Keywords** (+2 points)
   - Keywords: urgent, accident, severe, dangerous, critical, emergency, immediate

3. **Multiple Complaints from Same Location** (+3 points max)

4. **Old Unresolved Complaints** (+2 points)

### 🟢 Mode 2: Dataset-Based (Optional - Add your teacher's dataset!)
For even smarter prioritization:

1. **Add your dataset** in `backend/data/` folder
2. **Run**: `npm run seed` or `npm run import-csv data/your-file.csv`
3. **System automatically** uses hybrid approach (60% dataset + 40% rules)

See `DATASET_GUIDE.md` for detailed instructions!

### Priority Levels

- **High**: Score ≥ 8
- **Medium**: Score 5-7
- **Low**: Score 0-4

## 👥 User Roles

### Citizen
- Register complaints
- Upload images
- View own complaints
- Edit/Delete pending complaints
- Submit feedback on resolved complaints

### Admin
- View all complaints
- Filter by status, type, and priority
- Update complaint status
- View analytics and reports
- See complaint images

## 🛠️ Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- Multer
- CORS

### Frontend
- React.js
- React Router
- Axios
- Tailwind CSS
- Chart.js / react-chartjs-2
- Vite

## 📁 Project Structure

```
mini_project/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Complaint.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── complaintRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ComplaintForm.jsx
│   │   │   └── ComplaintList.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🚦 Usage

1. **Sign Up**: Create an account as Citizen or Admin
2. **Login**: Access your dashboard
3. **Citizens**: Register complaints, upload images, track status
4. **Admin**: View all complaints, update status, view analytics
5. **Analytics**: Charts showing complaint distribution and trends

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected API routes with middleware
- Role-based access control
- File upload validation

## 📝 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### Complaints
- `POST /api/complaints` - Create complaint
- `GET /api/complaints` - Get all complaints (user's own or all for admin)
- `GET /api/complaints/:id` - Get single complaint
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint
- `PUT /api/complaints/:id/status` - Update status (Admin)
- `POST /api/complaints/:id/feedback` - Submit feedback
- `GET /api/complaints/analytics/summary` - Get analytics (Admin)

## 🎨 Features in Detail

### Complaint Form
- Type selection dropdown
- Text description
- Location input with auto-detect geolocation
- Image upload with validation

### Admin Dashboard
- Real-time analytics charts
- Filter by status, type, priority
- Update complaint status
- View all complaints with details

### Citizen Dashboard
- Personal complaint tracking
- Edit/Delete pending complaints
- Submit feedback on resolved issues
- Image viewing

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Developed as a complete MERN stack mini project for Municipal Complaint Management.

---

## 🎯 Quick Start Commands

```bash
# Backend
cd backend
npm install
npm start

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Access the application at: `http://localhost:3000`

