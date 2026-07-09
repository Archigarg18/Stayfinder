# FindMyPG - Complete Setup Guide

A comprehensive PG (Paying Guest) finding system with user authentication, PG management, and booking functionality.

## 🚀 Features

### For Users
- **User Registration & Login** - Create account and sign in
- **Browse PGs** - View available PG listings with details
- **Book PGs** - Book accommodations directly through the platform
- **View Bookings** - See all booking history

### For Owners
- **Owner Registration & Login** - Register as a PG owner
- **Owner Dashboard** - Manage your PG listings and view statistics
- **Add PGs** - List new PG properties with detailed descriptions
- **Manage Properties** - Edit and delete your PG listings

### General Features
- **Responsive Design** - Works on all devices
- **Clean UI** - Simple, professional interface with solid colors
- **Real-time Updates** - Live data updates
- **Secure Authentication** - Password hashing and secure login

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 19** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client
- **Lucide React** - Icons

## 📦 Installation

### Prerequisites
- Node.js (v18 or later)
- MySQL (v8.0 or later)
- Bun package manager

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
bun install
```

3. Create `.env` file:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=findmypg
```

4. Set up database:
```bash
# Create database and tables
mysql -u root -p < sql/db.sql
```

5. Start the server:
```bash
bun run start
# or
npm start
```

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
bun install
```

3. Start development server:
```bash
bun run dev
```

4. Open browser at `http://localhost:5173`

## 🗄️ Database Schema

### Tables
- **users** - User accounts and profiles
- **owners** - PG owner accounts
- **pgs** - PG property listings
- **bookings** - User bookings and reservations

## 📱 Usage

### For Users
1. **Register/Login** - Create account or sign in
2. **Browse PGs** - View available accommodations
3. **Book PG** - Select and book your preferred PG
4. **View Bookings** - Check your booking history

### For Owners
1. **Register/Login** - Create owner account
2. **Dashboard** - View your PG statistics
3. **Add PGs** - List new properties
4. **Manage** - Edit or delete listings

## 🌐 API Endpoints

### User Routes (`/api/users`)
- `POST /register` - User registration
- `POST /login` - User login
- `GET /` - Get all users

### Owner Routes (`/api/owners`)
- `POST /register` - Owner registration
- `POST /login` - Owner login
- `POST /pg` - Add new PG
- `GET /pgs` - Get all PGs
- `GET /:ownerId/pgs` - Get owner's PGs
- `GET /` - Get all owners

### Booking Routes (`/api/bookings`)
- `POST /` - Create booking
- `GET /` - Get all bookings

## 🎨 Design Philosophy

- **Clean & Professional** - Solid colors, no gradients
- **User-Friendly** - Intuitive navigation and interactions
- **Responsive** - Mobile-first design approach
- **Accessible** - High contrast and proper focus states
- **Consistent** - Unified design language throughout


## 🆘 Support

For support, create an issue in the repository.

---

**Happy PG Hunting! 🏠**