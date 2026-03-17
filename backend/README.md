# Roomie Backend API Documentation

A complete backend API for the Roomie room rental marketplace application built with Node.js, Express, and PostgreSQL.

## 🚀 Features

- **User Authentication**: JWT-based login and registration for Students and Landlords
- **Property Management**: Create, read, update, delete properties with full CRUD operations
- **Search & Filtering**: Advanced search by title, price, city, and room type with pagination
- **Favorites**: Save and manage favorite properties
- **Reviews & Ratings**: Leave reviews and ratings for properties
- **Messaging System**: Real-time messaging between users
- **Image Upload**: Upload multiple images for properties
- **User Profiles**: Complete user profile management

## 📋 Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🔧 Installation & Setup

### 1. Create `.env` File

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=roomie_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_key_here
PORT=3000
```

### 2. Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE roomie_db;
```

### 3. Install Dependencies

```bash
cd backend
npm install
```

### 4. Start the Server

**Development** (with auto-reload):
```bash
npm run dev
```

**Production**:
```bash
npm start
```

The server will start on `http://localhost:3000` and automatically initialize the database schema.

## 📚 API Endpoints

### Authentication (`/api/auth`)

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "student@unbc.ca",
  "phone": "2501234567",
  "password": "securePassword123",
  "role": "Student",
  "firstName": "John",
  "lastName": "Doe"
}

Response: { user, token }
```

#### Login
```
POST /api/auth/login
{
  "identifier": "student@unbc.ca",  // email or phone
  "password": "securePassword123",
  "role": "Student"
}

Response: { user, token }
```

#### Get Current User (Protected)
```
GET /api/auth/me
Headers: Authorization: Bearer {token}

Response: { id, email, phone, role, first_name, last_name, bio, is_verified }
```

#### Update Profile (Protected)
```
PUT /api/auth/profile
Headers: Authorization: Bearer {token}
{
  "firstName": "Jane",
  "lastName": "Smith",
  "bio": "Looking for a cozy room",
  "phone": "2501234567"
}

Response: { message, user }
```

### Properties (`/api/properties`)

#### Get All Properties (with filters)
```
GET /api/properties?search=UNBC&city=PrinceGeorge&priceMin=600&priceMax=1200&roomType=Shared&page=1&limit=10

Response: { properties: [], pagination: { page, limit, total, pages } }
```

#### Get Property by ID
```
GET /api/properties/:propertyId

Response: { id, title, description, price_per_month, images: [], reviews: [] }
```

#### Create Property (Protected - Landlords Only)
```
POST /api/properties
Headers: Authorization: Bearer {token}
{
  "title": "Cozy Room near UNBC",
  "description": "Beautiful furnished room",
  "pricePerMonth": 650,
  "roomType": "Shared",
  "bedrooms": 1,
  "bathrooms": 1,
  "squareFeet": 200,
  "address": "123 Main St",
  "city": "Prince George",
  "postalCode": "V2N 2S4",
  "amenities": ["WiFi", "Parking", "Laundry"]
}

Response: { message, property }
```

#### Update Property (Protected - Owner Only)
```
PUT /api/properties/:propertyId
Headers: Authorization: Bearer {token}
{
  "price": 700,
  "isAvailable": false,
  // ... other fields
}

Response: { message, property }
```

#### Delete Property (Protected - Owner Only)
```
DELETE /api/properties/:propertyId
Headers: Authorization: Bearer {token}

Response: { message }
```

#### Get Landlord's Properties (Protected)
```
GET /api/properties/landlord/my-properties
Headers: Authorization: Bearer {token}

Response: { properties: [] }
```

### Favorites & Reviews

#### Add to Favorites (Protected)
```
POST /api/favorites/:propertyId
Headers: Authorization: Bearer {token}

Response: { message, favorite }
```

#### Remove from Favorites (Protected)
```
DELETE /api/favorites/:propertyId
Headers: Authorization: Bearer {token}

Response: { message }
```

#### Get User Favorites (Protected)
```
GET /api/favorites
Headers: Authorization: Bearer {token}

Response: { favorites: [] }
```

#### Add Review (Protected)
```
POST /api/reviews/:propertyId
Headers: Authorization: Bearer {token}
{
  "rating": 5,
  "comment": "Great place!"
}

Response: { message, review }
```

#### Get Property Reviews
```
GET /api/reviews/:propertyId

Response: { reviews: [], averageRating: 4.5 }
```

#### Delete Review (Protected - Author Only)
```
DELETE /api/reviews/:reviewId
Headers: Authorization: Bearer {token}

Response: { message }
```

### Messages (`/api/messages`)

#### Send Message (Protected)
```
POST /api/messages/send
Headers: Authorization: Bearer {token}
{
  "receiverId": 2,
  "propertyId": 1,
  "messageText": "Is this room still available?"
}

Response: { message, data }
```

#### Get Conversation (Protected)
```
GET /api/messages/conversation/:userId
Headers: Authorization: Bearer {token}

Response: { messages: [] }
```

#### Get All Conversations (Protected)
```
GET /api/messages/conversations
Headers: Authorization: Bearer {token}

Response: { conversations: [] }
```

#### Get Unread Count (Protected)
```
GET /api/messages/unread
Headers: Authorization: Bearer {token}

Response: { unreadCount }
```

### Images (`/api/images`)

#### Upload Property Images (Protected - Owner Only)
```
POST /api/images/property/:propertyId
Headers: Authorization: Bearer {token}
         Content-Type: multipart/form-data

Form Data:
  images: [file1.jpg, file2.png, ...]

Response: { message, images: [] }
```

#### Get Property Images
```
GET /api/images/property/:propertyId

Response: { images: [] }
```

#### Delete Image (Protected - Owner Only)
```
DELETE /api/images/:imageId
Headers: Authorization: Bearer {token}

Response: { message }
```

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Tokens are valid for 7 days by default. After expiration, users must login again.

## 📁 Database Schema

### Users Table
- id, email, phone, password, role, first_name, last_name, profile_picture_url, bio, is_verified, timestamps

### Properties Table
- id, landlord_id, title, description, price_per_month, room_type, bedrooms, bathrooms, square_feet, address, city, postal_code, latitude, longitude, amenities, is_available, timestamps

### Property Images Table
- id, property_id, image_url, is_primary, created_at

### Favorites Table
- id, user_id, property_id, created_at

### Reviews Table
- id, property_id, reviewer_id, rating, comment, timestamps

### Messages Table
- id, sender_id, receiver_id, property_id, message_text, is_read, created_at

## 🛡️ Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Secure token-based authentication
- **CORS**: Cross-origin resource sharing configured
- **File Upload Validation**: Type and size checking
- **SQL Injection Protection**: Parameterized queries
- **Authorization Checks**: Role and ownership verification

## 📂 Project Structure

```
backend/
├── server.js              # Main server file
├── db.js                  # Database connection
├── initDb.js              # Database initialization
├── middleware.js          # Auth middleware and utilities
├── package.json           # Dependencies
├── .env.example           # Environment template
├── controllers/           # Business logic
│   ├── authController.js
│   ├── propertyController.js
│   ├── favoritesController.js
│   ├── messageController.js
│   └── imageController.js
├── routes/                # API routes
│   ├── authRoutes.js
│   ├── propertyRoutes.js
│   ├── favoritesRoutes.js
│   ├── messageRoutes.js
│   └── imageRoutes.js
└── uploads/               # Uploaded images (created at runtime)
```

## 🚀 Deployment

### Heroku
1. Create a Heroku account and install CLI
2. Create `Procfile`:
   ```
   web: node server.js
   ```
3. Add PostgreSQL to your Heroku app
4. Deploy:
   ```bash
   git push heroku main
   ```

### Railway / Other Platforms
1. Connect your repository
2. Set environment variables
3. PostgreSQL will be created automatically
4. Deploy!

## 🐛 Troubleshooting

### Database Connection Error
- Check PostgreSQL is running
- Verify credentials in `.env`
- Ensure database exists

### Port Already in Use
```bash
# Change PORT in .env or kill the process
lsof -ti:3000 | xargs kill -9
```

### CORS Issues
- Update `FRONTEND_URL` in `.env`

## 📝 Sample Requests with cURL

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@unbc.ca",
    "password": "pass123",
    "role": "Student",
    "firstName": "John"
  }'
```

### Get Properties
```bash
curl http://localhost:3000/api/properties?city=PrinceGeorge&priceMax=1000
```

## 📧 Support

For issues and questions, refer to the main Roomie project documentation.

---

**Happy coding with Roomie! 🏠**
