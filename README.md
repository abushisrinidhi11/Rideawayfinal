# RideAway - Vehicle Rental Platform

A production-ready MERN stack vehicle rental platform with role-based access, real-time chat, booking workflow, payments, and admin moderation.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Socket.io-client
- **Backend:** Node.js, Express, MongoDB, Mongoose, Socket.IO
- **Security:** Helmet, Rate Limiting, Mongo Sanitize, XSS Clean, JWT
- **Payments:** Razorpay (real) + Simulated (testing)
- **Images:** ImageKit
- **Email:** Nodemailer
- **Deployment:** Docker, Docker Compose

## Quick Start

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- ImageKit account (for image uploads)
- Razorpay account (optional, for real payments)

### Environment Setup

**Server** (`server/.env`):
```
NODE_ENV=development
PORT=4000
MONGO_URI=mongodb://localhost:27017/rideaway
JWT_SECRET=your-super-secret-jwt-key
CLIENT_URL=http://localhost:5173

# ImageKit
IMAGEKIT_PUBLIC_KEY=xxx
IMAGEKIT_PRIVATE_KEY=xxx
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-id

# Razorpay (optional)
RAZORPAY_KEY_ID=xxx
RAZORPAY_KEY_SECRET=xxx

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Client** (`client/.env`):
```
VITE_API_URL=http://localhost:4000
```

### Install & Run

```bash
# Server
cd server
npm install
npm run dev

# Client (new terminal)
cd client
npm install
npm run dev
```

### Docker

```bash
docker-compose up --build
```

### Seed Database

```bash
cd server
node utils/seed.js
```

Default test accounts:
- **Admin:** `admin@rideaway.com` / `password123`
- **Owners:** `owner1@rideaway.com` - `owner10@rideaway.com` / `password123`
- **Renters:** `renter1@rideaway.com` - `renter20@rideaway.com` / `password123`

## API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| POST | `/api/auth/verify` | Submit verification docs |

### Vehicles
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/cars` | Public |
| GET | `/api/cars/:id` | Public |
| POST | `/api/cars` | Owner/Admin |
| GET | `/api/cars/my` | Owner |
| PATCH | `/api/cars/:id/toggle` | Owner |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my` | Renter bookings |
| GET | `/api/bookings/owner` | Owner bookings |
| GET | `/api/bookings/:id` | Booking details |
| PATCH | `/api/bookings/:id/approve` | Owner approve |
| PATCH | `/api/bookings/:id/reject` | Owner reject |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payment/create-order` | Razorpay order |
| POST | `/api/payment/verify` | Verify payment |
| POST | `/api/payment/simulate` | Simulated payment |
| GET | `/api/payment/history` | Payment history |

### Real-time
| Event | Direction | Description |
|-------|-----------|-------------|
| `send_message` | Client → Server | Send chat message |
| `new_message` | Server → Client | Receive message |
| `typing` | Client → Server | Typing indicator |
| `notification` | Server → Client | Real-time notification |

## Project Structure

```
rideaway/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/       # Reusable UI
│   │   ├── pages/           # Route pages
│   │   ├── hooks/           # Custom hooks
│   │   ├── context/         # AuthContext
│   │   └── api/axios.js     # API client
│   └── Dockerfile
├── server/                  # Node.js backend
│   ├── controllers/         # Business logic
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API routes
│   ├── middleware/          # Auth, security, errors
│   ├── utils/               # Email, seed, helpers
│   ├── socket.js            # Socket.IO setup
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Security Features

- Helmet HTTP headers
- Rate limiting (100 req/15min, 10 auth/15min)
- MongoDB sanitization
- XSS protection
- JWT authentication with role validation
- Ownership validation on all mutations
- CORS configured for production

## Production Checklist

- [x] Security middleware
- [x] Error handling
- [x] Socket.IO real-time
- [x] Email templates
- [x] Docker setup
- [x] Database seeder
- [x] Environment validation
- [ ] SSL/TLS certificates
- [ ] CDN for static assets
- [ ] Log aggregation (Winston/ELK)
- [ ] Monitoring (PM2/New Relic)

## License

MIT
