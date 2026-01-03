# Scalable REST API with Authentication & Role-Based Access

A complete full-stack application with secure backend APIs and React frontend for task management.

## 🚀 Features

### Backend (Primary Focus)
- ✅ User registration & login with JWT authentication
- ✅ Password hashing using bcrypt
- ✅ Role-based access control (user vs admin)
- ✅ CRUD operations for tasks
- ✅ API versioning (/api/v1/)
- ✅ Input validation & sanitization
- ✅ Error handling middleware
- ✅ API documentation with Swagger
- ✅ MongoDB database with proper schema design
- ✅ Security middleware (helmet, CORS, rate limiting)

### Frontend (Supportive)
- ✅ React.js application
- ✅ User registration & login UI
- ✅ Protected dashboard with JWT handling
- ✅ Task CRUD operations
- ✅ Error/success message handling
- ✅ Role-based UI elements

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

## 🛠️ Installation & Setup

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Environment Configuration:**
The `.env` file is already configured with:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/scalable_api
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
BCRYPT_ROUNDS=12
```

4. **Start MongoDB:**
```bash
# If using local MongoDB
mongod
```

5. **Run the backend:**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the frontend:**
```bash
npm start
```

The application will be available at:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- API Documentation: http://localhost:5000/api-docs

## 🏗️ Project Structure

```
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── tasks.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── utils/
│   │   └── jwt.js
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── Dockerfile
│   └── postman_collection.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.js
│   └── package.json
├── docker-compose.yml
├── README.md
├── SCALABILITY.md
└── .gitignore
```

## 🚀 Quick Start

1. **Clone and setup backend:**
```bash
cd backend
npm install
npm run dev
```

2. **Setup frontend (new terminal):**
```bash
cd frontend
npm install
npm start
```

3. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs

## 🐳 Docker Deployment

```bash
# Run the entire stack
docker-compose up -d

# Or build and run individually
cd backend && docker build -t task-api .
docker run -p 5000:5000 task-api
```

## 📚 API Documentation

Complete API documentation is available at `/api-docs` when the backend is running, or import the `postman_collection.json` file into Postman.

## 🔒 Security Features

- JWT Authentication with secure token handling
- Password hashing using bcrypt
- Input validation with Joi schemas
- Rate limiting and CORS protection
- Role-based access control

## 📈 Scalability

See `SCALABILITY.md` for detailed architecture notes and scaling strategies.

## 📝 Sample Users

### Admin User
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "admin"
}
```

### Regular User
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "user123",
  "role": "user"
}
```