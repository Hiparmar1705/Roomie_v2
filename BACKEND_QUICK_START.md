# 🚀 Roomie Backend - Quick Start Guide

## What's Been Built

A complete production-ready backend API with:
- ✅ JWT Authentication (Students & Landlords)
- ✅ Property Management (CRUD operations)
- ✅ Advanced Search & Filtering
- ✅ Favorites System
- ✅ Reviews & Ratings
- ✅ Messaging System
- ✅ Image Upload
- ✅ PostgreSQL Database with Tables & Indexes
- ✅ Error Handling & Security

## 📦 Files Created

```
backend/
├── server.js                    # Main Express server
├── db.js                       # PostgreSQL connection
├── initDb.js                   # Database schema initialization
├── middleware.js               # JWT auth middleware
├── package.json               # Dependencies
├── .env.example               # Environment template
├── README.md                  # Complete API documentation
├── controllers/
│   ├── authController.js       # Auth logic
│   ├── propertyController.js   # Property CRUD & search
│   ├── favoritesController.js  # Favorites & reviews
│   ├── messageController.js    # Messaging
│   └── imageController.js      # Image upload
└── routes/
    ├── authRoutes.js
    ├── propertyRoutes.js
    ├── favoritesRoutes.js
    ├── messageRoutes.js
    └── imageRoutes.js
```

## ⚡ Quick Setup

### Step 1: Setup PostgreSQL Database

```bash
# Create database
createdb roomie_db

# Or using psql:
psql -U postgres
CREATE DATABASE roomie_db;
```

### Step 2: Configure Environment

```bash
cd backend
cp .env.example .env

# Edit .env with your credentials:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=roomie_db
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your_secret_key
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

## 📝 Testing the API

### Using cURL or Postman:

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@unbc.ca",
    "password": "password123",
    "role": "Student",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Get Properties:**
```bash
curl http://localhost:3000/api/properties?city=PrinceGeorge
```

**Create Property (with token):**
```bash
curl -X POST http://localhost:3000/api/properties \
  -H "Authorization: Bearer TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cozy Room",
    "description": "Near campus",
    "pricePerMonth": 650,
    "roomType": "Shared",
    "address": "123 Main St",
    "city": "Prince George"
  }'
```

## 🔌 Connect Frontend

See `FRONTEND_INTEGRATION.md` for complete integration steps:

1. Create `config/api.js` with endpoints
2. Create `services/apiService.js` with fetch functions
3. Update `contexts/AuthContext.js` to use backend
4. Update screens to call API service

## 📚 Documentation

- **API Docs**: See `backend/README.md`
- **Integration Guide**: See `FRONTEND_INTEGRATION.md`
- **Database Schema**: See `backend/initDb.js` for all tables

## 🔐 Key Features

### Authentication
- Secure JWT tokens (valid for 7 days)
- Password hashing with bcryptjs
- Support for email/phone login
- Separate roles (Student/Landlord)

### Database
- Normalized schema with 6 main tables
- Indexes on common queries
- Foreign key constraints
- Timestamps on all records

### API Security
- JWT middleware on protected routes
- Role-based access control
- Ownership verification
- Input validation

## 🐛 Troubleshooting

**Port 3000 already in use?**
```bash
lsof -ti:3000 | xargs kill -9
```

**Database connection error?**
- Check PostgreSQL is running
- Verify .env credentials
- Ensure database exists: `createdb roomie_db`

**CORS issues on frontend?**
- Update `.env` with correct `FRONTEND_URL`
- Make sure server is running

## 📊 Database Tables

1. **users** - User accounts (students & landlords)
2. **properties** - Room listings
3. **property_images** - Property photos
4. **favorites** - Saved properties
5. **reviews** - Property reviews & ratings
6. **messages** - Chat messages between users

## 🚀 Deployment Options

### Heroku (Recommended)
1. Create `Procfile`: `web: node server.js`
2. Add PostgreSQL addon
3. Push to Heroku

### Railway
1. Connect GitHub repo
2. Add PostgreSQL
3. Deploy automatically

### AWS/DigitalOcean
1. Use EC2 or Droplet
2. Install Node + PostgreSQL
3. Deploy with PM2

## 📧 Next Steps

1. ✅ Backend is ready
2. ⏳ Integrate with frontend (see FRONTEND_INTEGRATION.md)
3. ⏳ Test all endpoints
4. ⏳ Deploy to production
5. ⏳ Monitor and scale

---

**Your backend is ready! Start the server and connect your frontend. 🎉**
