# 🚗 RideAway - Vehicle Rental Platform

<div align="center">

![RideAway](https://img.shields.io/badge/RideAway-Vehicle%20Rental-blue)
![MERN](https://img.shields.io/badge/Stack-MERN-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

**A production-ready, full-featured vehicle rental platform built with the MERN stack**

[Features](#-features) • [Architecture](#-architecture) • [API Docs](#-api-documentation) • [Installation](#-installation) • [Demo](#-demo)

</div>

---

## 🌟 Overview

RideAway is a comprehensive vehicle rental platform that connects vehicle owners with renters. Built with modern web technologies, it features role-based access control, real-time messaging, intelligent recommendations, advanced analytics, and enterprise-grade security.

### Key Highlights

- 🎯 **Role-Based Access** - Admin, Owner, and Renter roles with dedicated dashboards
- 💬 **Real-Time Communication** - Socket.IO powered chat and notifications
- 🤖 **AI-Powered Recommendations** - Smart vehicle suggestions using collaborative filtering
- 📊 **Advanced Analytics** - Revenue forecasting, demand heatmaps, and location insights
- 🔐 **Enterprise Security** - Rate limiting, JWT auth, input sanitization, and OWASP protection
- ⚡ **High Performance** - Trie-based search, Redis caching, and optimized database queries
- 📱 **Responsive Design** - Beautiful UI with Tailwind CSS and Framer Motion

---

## ✨ Features

### 🔐 Authentication & Authorization

**Purpose**: Secure user authentication with role-based access control

**How it Works**:
- JWT-based authentication with refresh tokens
- Role-based access (Admin, Owner, Renter)
- OTP-based login option
- Password reset functionality
- Owner verification with document upload

**User Benefits**:
- Secure account management
- Role-specific dashboards and features
- Easy password recovery

**Technical Highlights**:
- JWT token validation middleware
- bcrypt password hashing
- Role-based route protection
- Document verification workflow

---

### 🚗 Vehicle Management

**Purpose**: Comprehensive vehicle listing and management system

**How it Works**:
- Owners can list vehicles with detailed specifications
- Multi-category image uploads with ImageKit
- Document management (RC, Insurance, PUC)
- Availability calendar and blackout dates
- Real-time availability checking

**User Benefits**:
- Detailed vehicle information
- High-quality image galleries
- Transparent availability
- Document verification for trust

**Technical Highlights**:
- Mongoose schema with 20+ fields
- Geospatial indexing for location search
- Full-text search with weighted rankings
- ImageKit CDN integration

---

### 📅 Booking System

**Purpose**: End-to-end booking workflow with approval process

**How it Works**:
- Renter requests booking with date range
- Owner receives notification for approval
- Payment integration with Razorpay
- Booking status tracking (pending → approved → active → completed)
- Cancellation and refund handling

**User Benefits**:
- Flexible booking options
- Owner approval control
- Secure payment processing
- Clear status tracking

**Technical Highlights**:
- Saga pattern for distributed transactions
- BullMQ for async job processing
- Date conflict detection
- Expiring booking system

---

### 💳 Payment Processing

**Purpose**: Secure payment integration with multiple options

**How it Works**:
- Razorpay integration for real payments
- Simulated payment for testing
- Payment history tracking
- Refund processing

**User Benefits**:
- Multiple payment options
- Secure transactions
- Payment history access
- Easy refunds

**Technical Highlights**:
- Razorpay order creation and verification
- Payment status tracking
- Refund workflow integration
- Payment analytics

---

### 💬 Real-Time Chat

**Purpose**: In-app communication between users

**How it Works**:
- Socket.IO real-time messaging
- Typing indicators
- Message read receipts
- Chat session management

**User Benefits**:
- Instant communication
- No need for external apps
- Real-time notifications

**Technical Highlights**:
- Socket.IO event handling
- Chat session persistence
- Message history
- Real-time notifications

---

### 🤖 AI Recommendations

**Purpose**: Intelligent vehicle suggestions

**How it Works**:
- Collaborative filtering engine
- Content-based recommendations
- Similar vehicle matching
- User behavior tracking

**User Benefits**:
- Personalized suggestions
- Discovery of relevant vehicles
- Improved user experience

**Technical Highlights**:
- Collaborative filtering algorithms
- Content-based filtering
- User preference learning
- Recommendation analytics

---

### 📊 Analytics Dashboard

**Purpose**: Comprehensive analytics for all user roles

**How it Works**:
- Revenue forecasting for owners
- Demand heatmaps by location
- Booking analytics
- User behavior tracking
- Performance metrics

**User Benefits**:
- Data-driven decisions
- Revenue optimization
- Location insights
- Performance monitoring

**Technical Highlights**:
- Recharts for data visualization
- Aggregation pipelines
- Time-series analysis
- Custom analytics services

---

### 🎫 Support Tickets

**Purpose**: Customer support system

**How it Works**:
- Ticket creation and tracking
- Priority-based handling
- Admin ticket management
- Status updates

**User Benefits**:
- Easy issue reporting
- Track ticket progress
- Priority support

**Technical Highlights**:
- Ticket status workflow
- Priority classification
- Admin dashboard integration
- Email notifications

---

### 🔍 Advanced Search

**Purpose**: Fast and intelligent vehicle search

**How it Works**:
- Trie-based autocomplete
- Full-text search
- Geospatial radius search
- Multi-filter support

**User Benefits**:
- Fast search results
- Intelligent suggestions
- Location-based filtering
- Multi-criteria search

**Technical Highlights**:
- Trie data structure for autocomplete
- MongoDB text search
- Geospatial queries
- Search result caching

---

## ⚡ Performance Features

### 🚀 Code Splitting
- React.lazy() for lazy-loaded components
- Route-based code splitting
- Reduced initial bundle size

### 💾 Caching Strategy
- Redis-based caching with Upstash
- Search result caching
- API response caching
- Session management

### 🔍 Optimized Queries
- MongoDB compound indexes
- Query optimization
- Pagination for large datasets
- Projection to limit returned fields

### 📦 Data Structures
- Trie for fast autocomplete
- BST for efficient searching
- Priority queues for job processing
- Graph for location relationships

### ⏱️ Async Processing
- BullMQ for background jobs
- Queue-based email sending
- Async notification processing
- Scheduled task execution

---

## 📈 Scalability Features

### 🏗 Modular Architecture
- Separation of concerns (Controllers, Services, Models)
- Reusable components
- Service layer abstraction
- Middleware pipeline

### 🔄 Microservice Ready
- Queue-based job processing
- Service isolation
- Independent scaling capability
- Event-driven architecture

### 📊 Horizontal Scaling
- Stateless API design
- Redis for distributed state
- Load balancer compatible
- Container-ready with Docker

### 🗄 Database Optimization
- Indexed queries
- Connection pooling
- Read replica support
- Sharding capability

---

## 🔐 Security Features

### 🛡️ Authentication
- JWT token-based auth
- Refresh token rotation
- Role-based access control
- Protected routes

### 🚦 Rate Limiting
- Distributed rate limiting with Redis
- Endpoint-specific limits
- Exponential backoff
- IP and user-based tracking

### 🔒 Input Validation
- MongoDB injection prevention
- XSS protection with xss-clean
- Helmet for HTTP headers
- Request size limits

### 👤 Ownership Verification
- Resource ownership checks
- Booking access validation
- Vehicle ownership verification
- Admin override capability

### 🔐 Data Protection
- Password hashing with bcrypt
- Environment variable protection
- CORS configuration
- Secure file uploads

---

## 🏗 Architecture

### Frontend Architecture

```
┌─────────────────────────────────────────┐
│           React Application              │
├─────────────────────────────────────────┤
│  Context Layer                          │
│  ├── AuthContext                        │
│  ├── ThemeContext                       │
│  └── CompareContext                     │
├─────────────────────────────────────────┤
│  Component Layer                        │
│  ├── Pages (39 routes)                  │
│  ├── Components (57 reusable)           │
│  └── Analytics Components (8)            │
├─────────────────────────────────────────┤
│  API Layer                              │
│  └── Axios with interceptors            │
└─────────────────────────────────────────┘
```

### Backend Architecture

```
┌─────────────────────────────────────────┐
│          Express Server                 │
├─────────────────────────────────────────┤
│  Middleware Layer                      │
│  ├── Security (Helmet, Rate Limiting)   │
│  ├── Authentication (JWT)              │
│  ├── Error Handling                     │
│  └── Request Validation                 │
├─────────────────────────────────────────┤
│  Route Layer (22 routes)                │
├─────────────────────────────────────────┤
│  Controller Layer (20 controllers)      │
├─────────────────────────────────────────┤
│  Service Layer                          │
│  ├── Business Logic                     │
│  ├── External Integrations              │
│  └── Data Processing                    │
├─────────────────────────────────────────┤
│  Data Layer                             │
│  ├── Models (23 Mongoose schemas)       │
│  ├── MongoDB                           │
│  └── Redis (Upstash)                   │
└─────────────────────────────────────────┘
```

### Request Flow

```
User → React Component → API Call → Express Middleware →
Route → Controller → Service → Model → MongoDB →
Response → Controller → Route → Middleware → React → UI Update
```

---

## 🛠 Tech Stack

### 🎨 Frontend

- **React 18** - UI library with hooks
- **Vite** - Build tool and dev server
- **React Router 6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS
- **Framer Motion** - Animation library
- **Recharts** - Data visualization
- **Socket.io-client** - Real-time communication
- **Axios** - HTTP client
- **Lucide React** - Icon library
- **Leaflet & React-Leaflet** - Maps
- **ImageKitio-react** - Image optimization

### ⚙ Backend

- **Node.js 20** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time communication
- **BullMQ** - Job queue system
- **Redis (Upstash)** - Caching and rate limiting
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Nodemailer** - Email sending
- **Razorpay** - Payment gateway
- **Winston** - Logging
- **Google Generative AI** - AI assistant

### 🔧 DevOps & Tools

- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Git** - Version control
- **GitHub Actions** - CI/CD
- **PM2** - Process management
- **Jest** - Testing framework
- **Cypress** - E2E testing

---

## 📂 Project Structure

```
rideaway/
├── client/                          # React Frontend
│   ├── src/
│   │   ├── api/                    # API client configuration
│   │   ├── components/             # Reusable UI components (57)
│   │   │   ├── analytics/         # Analytics components (8)
│   │   │   └── __tests__/         # Component tests
│   │   ├── context/                # React Context providers
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── pages/                  # Page components (39)
│   │   ├── styles/                 # Global styles
│   │   ├── App.jsx                 # Main app component
│   │   └── main.jsx                # Entry point
│   ├── public/                     # Static assets
│   ├── .env                        # Environment variables
│   ├── Dockerfile                  # Docker configuration
│   ├── nginx.conf                  # Nginx configuration
│   ├── package.json                # Dependencies
│   ├── vite.config.js              # Vite configuration
│   ├── tailwind.config.js          # Tailwind configuration
│   └── jest.config.js              # Jest configuration
├── server/                         # Node.js Backend
│   ├── config/                     # Configuration files
│   │   ├── upstashRedis.js         # Redis configuration
│   │   ├── gracefulShutdown.js    # Shutdown handler
│   │   └── imagekit.js             # ImageKit configuration
│   ├── controllers/                # Business logic (20)
│   ├── middleware/                 # Express middleware
│   │   ├── auth.js                # Authentication middleware
│   │   ├── security.js            # Security middleware
│   │   ├── rateLimiter.js         # Rate limiting
│   │   └── errorHandler.js        # Error handling
│   ├── models/                     # Mongoose schemas (23)
│   ├── processors/                 # Queue processors (7)
│   ├── queues/                     # BullMQ queues (9)
│   ├── routes/                     # API routes (22)
│   ├── scripts/                    # Utility scripts (41)
│   ├── services/                   # Business services
│   │   ├── garbageCollector/      # Cleanup services (11)
│   │   ├── recommendation/        # Recommendation engines (4)
│   │   ├── saga/                  # Saga pattern (3)
│   │   ├── search/                # Search services
│   │   ├── cacheService.js        # Caching service
│   │   ├── performanceMonitor.js  # Performance monitoring
│   │   └── queueProcessor.js      # Queue processing
│   ├── utils/                      # Utility functions
│   │   ├── dataStructures/        # Custom data structures (10)
│   │   ├── email.js               # Email utilities
│   │   ├── logger.js              # Logging
│   │   ├── seed.js                # Database seeder
│   │   └── gemini.js              # AI integration
│   ├── workers/                    # Background workers (7)
│   ├── jobs/                       # Scheduled jobs
│   ├── uploads/                    # User uploads
│   ├── logs/                       # Application logs
│   ├── .env                        # Environment variables
│   ├── Dockerfile                  # Docker configuration
│   ├── ecosystem.config.js        # PM2 configuration
│   ├── index.js                    # Server entry point
│   ├── socket.js                   # Socket.IO configuration
│   └── package.json                # Dependencies
├── .github/                        # GitHub workflows
│   └── workflows/
│       ├── ci.yml                  # CI pipeline
│       └── deploy.yml              # Deployment pipeline
├── .gitignore                      # Git ignore rules
├── docker-compose.yml              # Docker orchestration
├── package.json                    # Root dependencies
└── README.md                       # This file
```

---

## 🔌 API Documentation

### Authentication APIs

#### POST `/api/auth/register`
Register a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "renter"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": { "id": "...", "name": "...", "email": "...", "role": "..." }
}
```

#### POST `/api/auth/login`
Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/me`
Get current authenticated user (Protected)

#### PUT `/api/auth/profile`
Update user profile (Protected)

#### POST `/api/auth/verify`
Submit verification documents (Protected)

---

### Vehicle APIs

#### GET `/api/cars`
Get all vehicles with optional filters

**Query Params:** `location`, `brand`, `vehicleType`, `minPrice`, `maxPrice`, `fuelType`, `transmission`, `seats`

#### GET `/api/cars/:id`
Get vehicle details by ID

#### POST `/api/cars`
Create new vehicle listing (Owner/Admin only)

#### PUT `/api/cars/:id`
Update vehicle details (Owner only)

#### DELETE `/api/cars/:id`
Delete vehicle (Owner only)

#### PATCH `/api/cars/:id/toggle`
Toggle vehicle availability (Owner only)

#### GET `/api/cars/search/autocomplete`
Autocomplete search suggestions

---

### Booking APIs

#### POST `/api/bookings`
Create new booking request (Protected)

**Request Body:**
```json
{
  "car": "vehicle_id",
  "pickupDate": "2024-01-01",
  "returnDate": "2024-01-05",
  "pickupLocation": "Location"
}
```

#### GET `/api/bookings/my`
Get current user's bookings (Protected)

#### GET `/api/bookings/owner`
Get bookings for owner's vehicles (Owner only)

#### GET `/api/bookings/:id`
Get booking details (Protected)

#### PATCH `/api/bookings/:id/approve`
Approve booking (Owner only)

#### PATCH `/api/bookings/:id/reject`
Reject booking (Owner only)

#### PUT `/api/bookings/:id/cancel`
Cancel booking (Protected)

---

### Payment APIs

#### POST `/api/payment/create-order`
Create Razorpay order (Protected)

#### POST `/api/payment/verify`
Verify payment (Protected)

#### POST `/api/payment/simulate`
Simulate payment for testing (Protected)

#### GET `/api/payment/history`
Get payment history (Protected)

---

### Chat APIs

#### GET `/api/chats`
Get all chat sessions (Protected)

#### POST `/api/chats`
Create new chat session (Protected)

#### GET `/api/chats/:chatId/messages`
Get chat messages (Protected)

---

### Analytics APIs

#### GET `/api/analytics-dashboard/overview`
Get dashboard analytics (Protected)

#### GET `/api/location-analytics`
Get location-based analytics (Admin only)

#### GET `/api/owner-analytics`
Get owner analytics (Owner only)

---

### Support Ticket APIs

#### POST `/api/support-tickets`
Create support ticket (Protected)

#### GET `/api/support-tickets`
Get user's tickets (Protected)

#### GET `/api/support-tickets/:ticketId`
Get ticket details (Protected)

---

## 🗄 Database Design

### User Model
- **Fields:** name, email, phone, password, role, avatar, isVerified, verificationStatus, verificationDocuments
- **Indexes:** email (unique), role, createdAt
- **Relationships:** References in Car, Booking, Chat

### Car Model
- **Fields:** owner, name, brand, model, year, registrationNumber, vehicleType, pricePerDay, deposit, fuelType, seats, transmission, mileage, engineCapacity, color, location, coordinates, description, features, images, documents, availability settings
- **Indexes:** location, brand, vehicleType, available, owner, pricePerDay, geospatial (coordinates), text search
- **Relationships:** References User (owner), referenced by Booking

### Booking Model
- **Fields:** renter, owner, car, pickupLocation, pickupDate, returnDate, days, rentalAmount, deposit, tax, platformFee, totalAmount, status, paymentStatus, paymentMethod, razorpayOrderId, expiresAt, cancellation details
- **Indexes:** renter, owner, status, car, compound indexes for common queries
- **Relationships:** References User (renter, owner), Car

### Payment Model
- **Fields:** booking, user, amount, currency, status, paymentMethod, transactionId, createdAt
- **Indexes:** booking, user, status, createdAt

### Notification Model
- **Fields:** user, type, title, message, isRead, relatedId, createdAt
- **Indexes:** user, isRead, createdAt

### SupportTicket Model
- **Fields:** user, subject, description, priority, status, category, messages, createdAt
- **Indexes:** user, status, priority, createdAt

---

## 🚀 Installation

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Redis (Upstash recommended)
- ImageKit account (for image uploads)
- Razorpay account (optional, for real payments)

### Environment Setup

**Server** (`server/.env`):
```env
NODE_ENV=development
PORT=4000
MONGO_URI=mongodb://localhost:27017/rideaway
JWT_SECRET=your-super-secret-jwt-key
CLIENT_URL=http://localhost:5173

# ImageKit
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-id

# Razorpay (optional)
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# Upstash Redis (optional but recommended)
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Google AI (optional)
GOOGLE_AI_API_KEY=your_api_key
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:4000
```

### Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Seed Database

```bash
cd server
node utils/seed.js
```

**Default Test Accounts:**
- **Admin:** `admin@rideaway.com` / `password123`
- **Owners:** `owner1@rideaway.com` - `owner10@rideaway.com` / `password123`
- **Renters:** `renter1@rideaway.com` - `renter20@rideaway.com` / `password123`

---

## ▶ Running Locally

### Development Mode

```bash
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
cd client
npm run dev
```

Access the application at `http://localhost:5173`

### Production Mode

```bash
# Build client
cd client
npm run build

# Start server
cd ../server
npm start
```

### Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Stop services
docker-compose down
```

---

## 🧪 Testing

```bash
# Run client tests
cd client
npm test

# Run client tests with coverage
npm run test:ci

# Run E2E tests with Cypress
npx cypress open
```

---

## 🔮 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Advanced fraud detection
- [ ] Machine learning pricing optimization
- [ ] Multi-language support
- [ ] Advanced reporting
- [ ] Integration with ride-sharing APIs
- [ ] Vehicle maintenance tracking
- [ ] Insurance integration
- [ ] Loyalty program
- [ ] Referral system

---

## 👨‍💻 Developer

**Abushi Srinidhi**

- GitHub: [@abushisrinidhi11](https://github.com/abushisrinidhi11)
- Project: [RideAway](https://github.com/abushisrinidhi11/Rideawayfinal)

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by leading rental platforms
- Open-source libraries and communities

---

<div align="center">

**⭐ If you find this project helpful, please consider giving it a star!**

Made with ❤️ by Abushi Srinidhi

</div>
