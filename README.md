# Meeting Room Booking & Approval Portal

A MongoDB-backed internal company web application for meeting room booking with approval workflow. Built with React frontend and Node.js/Express backend.

## 🎯 Features

- **User Authentication**: Email + password (hashed with bcrypt)
- **Role-Based Access**: Employee (default) and HOD (manually assigned)
- **Room Management**: Pre-seeded meeting rooms with capacity information
- **Booking System**: Request bookings with date, time, duration, and purpose
- **Approval Workflow**: HODs can approve or reject pending bookings
- **Overlap Validation**: Prevents double-booking of rooms
- **Real-time Availability**: Check room availability based on approved bookings
- **Modern React UI**: Responsive, enterprise-grade interface

## 🧱 Tech Stack

- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT tokens + bcrypt password hashing

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas connection string)
- npm or yarn

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/meeting_room_booking
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

For MongoDB Atlas, use:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/meeting_room_booking
```

### 3. Seed Meeting Rooms

Run the seeding script to populate the database with pre-configured meeting rooms:

```bash
npm run seed
```

This will create:
- Conference Room – Alpha (Capacity: 10)
- Conference Room – Beta (Capacity: 8)
- Meeting Room – Gamma (Capacity: 6)
- Meeting Room – Delta (Capacity: 4)

### 4. Start the Application

#### Development Mode (Recommended)

This runs both the backend server and React dev server with hot reload:

```bash
npm run dev
```

- Backend API: `http://localhost:3000`
- React Frontend: `http://localhost:5173`

The React dev server is configured to proxy API requests to the backend.

#### Production Mode

1. Build the React app:
```bash
npm run build
```

2. Start the server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 👥 User Roles

### Employee (Default)
- Created via public signup
- Automatically assigned `role = EMPLOYEE`
- Can:
  - View available rooms
  - Request room bookings
  - View their own bookings

### HOD (Privileged)
- Role must be assigned manually in MongoDB
- Can:
  - View pending booking requests
  - Approve or reject bookings
  - View full room schedule

## 🔐 Assigning HOD Role

To assign HOD role to a user, connect to MongoDB and update the user document:

```javascript
// Using MongoDB shell or MongoDB Compass
db.users.updateOne(
  { email: "hod@company.com" },
  { $set: { role: "HOD" } }
)
```

Or using Mongoose in Node.js:
```javascript
const User = require('./models/User');
await User.updateOne(
  { email: "hod@company.com" },
  { role: "HOD" }
);
```

## 📁 MongoDB Collections

### users
```javascript
{
  "_id": ObjectId,
  "fullName": "string",
  "email": "string (unique)",
  "department": "string",
  "role": "EMPLOYEE | HOD",
  "passwordHash": "string",
  "createdAt": ISODate
}
```

**Indexes:**
- `email` (unique)
- `role`

### meeting_rooms
```javascript
{
  "_id": ObjectId,
  "name": "string",
  "capacity": number,
  "isActive": boolean
}
```

### bookings
```javascript
{
  "_id": ObjectId,
  "userId": ObjectId (ref: User),
  "roomId": ObjectId (ref: MeetingRoom),
  "purpose": "string",
  "date": "YYYY-MM-DD",
  "startTime": "HH:mm",
  "endTime": "HH:mm",
  "durationMinutes": number,
  "status": "PENDING | APPROVED | REJECTED",
  "approvedBy": ObjectId | null (ref: User),
  "createdAt": ISODate
}
```

**Indexes:**
- `roomId + date` (compound)
- `status`
- `userId`

## 🔄 API Endpoints

### Authentication
- `POST /api/auth/signup` - Employee signup
- `POST /api/auth/login` - User login

### Rooms
- `GET /api/rooms` - Get all active rooms
- `GET /api/rooms/:id` - Get room by ID

### Bookings
- `POST /api/bookings` - Create booking (Employee, status = PENDING)
- `GET /api/bookings/my-bookings` - Get user's bookings
- `GET /api/bookings/pending` - Get pending bookings (HOD only)
- `PATCH /api/bookings/:id/approve` - Approve booking (HOD only)
- `PATCH /api/bookings/:id/reject` - Reject booking (HOD only)
- `GET /api/bookings/availability/:roomId/:date` - Get room availability
- `GET /api/bookings/schedule/:date` - Get full schedule (HOD only)

## 🎨 UI Features

- **Enterprise-grade Design**: Modern, clean React interface
- **Role-based Dashboards**: Separate views for Employees and HODs
- **Status Badges**: 
  - 🟡 Pending (Yellow)
  - 🟢 Approved (Green)
  - 🔴 Rejected (Red)
- **Responsive Layout**: Works on desktop and mobile devices
- **Real-time Updates**: Booking status updates immediately
- **React Router**: Client-side routing with protected routes

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based route protection
- Input validation and sanitization
- Overlap validation to prevent double-booking

## 📝 Business Logic

### Booking Creation
- Only logged-in users can create bookings
- All new bookings start with `status = PENDING`
- End time is automatically calculated from start time + duration
- Overlap validation checks against approved bookings only

### Approval Logic
- Only users with `role = HOD` can approve/reject
- On approval: `status → APPROVED`, `approvedBy` is set
- On rejection: `status → REJECTED`, `approvedBy` is set
- Overlap validation runs again during approval

## 🚫 Out of Scope

- Role assignment UI (must be done manually in MongoDB)
- Email notifications
- Admin dashboard UI
- Calendar sync
- Booking cancellation by employees

## 📦 Project Structure

```
meeting-room-booking-portal/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   └── auth.js              # Authentication & authorization
├── models/
│   ├── User.js              # User model
│   ├── MeetingRoom.js       # Meeting room model
│   └── Booking.js           # Booking model
├── routes/
│   ├── auth.js              # Auth routes
│   ├── rooms.js             # Room routes
│   └── bookings.js          # Booking routes
├── scripts/
│   └── seedRooms.js         # Database seeding
├── src/
│   ├── components/
│   │   ├── employee/        # Employee dashboard components
│   │   ├── hod/             # HOD dashboard components
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── EmployeeDashboard.jsx
│   │   └── HODDashboard.jsx
│   ├── context/
│   │   └── AuthContext.jsx  # Auth state management
│   ├── utils/
│   │   └── api.js           # API helper functions
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # React entry point
│   └── index.css            # Global styles
├── server.js                # Express server
├── vite.config.js           # Vite configuration
├── package.json
└── README.md
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally, or
- Verify MongoDB Atlas connection string in `.env`
- Check network connectivity
- See `MONGODB_SETUP.md` for detailed setup instructions

### React Build Issues
- Make sure all dependencies are installed: `npm install`
- Clear node_modules and reinstall if needed
- Check that Node.js version is 16+

### Authentication Issues
- Clear browser localStorage if experiencing login issues
- Verify JWT_SECRET is set in `.env`
- Check browser console for errors

### Booking Overlap Errors
- System only checks against `APPROVED` bookings
- `PENDING` bookings don't block new requests
- HOD approval includes final overlap check

## 📄 License

ISC

## 👨‍💻 Development

For development with hot reload:
```bash
npm run dev
```

This runs:
- Backend server on port 3000 (with nodemon)
- React dev server on port 5173 (with Vite)

The React dev server proxies API requests to the backend automatically.

---

**Built with React, MongoDB, Express, and modern web technologies for enterprise use.**
