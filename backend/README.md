# Hotel Reservation System - Backend API

**CS6003ES Advanced Software Engineering Coursework**  
**Students:** E218795, E264661, E265534  
**Module Leader:** Ms. Iresha Jayarathne

---

## 📋 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Business Rules](#business-rules)
- [Deployment](#deployment)

---

## 🎯 Overview

The Hotel Reservation System is a comprehensive web-based application designed to manage hotel operations including:

- Customer reservations (with and without credit card)
- Check-in/check-out processes
- Room and property management
- Automated billing and no-show handling
- Travel company block bookings
- Residential suite reservations (weekly/monthly)
- Comprehensive reporting (occupancy, revenue, projections)

### Key Features

✅ **Automated Operations**
- Auto-cancellation of unguaranteed reservations at 7:00 PM
- No-show billing at 7:00 PM daily
- Night audit reports

✅ **Flexible Booking Options**
- Direct customer bookings
- Walk-in reservations
- Travel company block bookings (3+ rooms)
- Residential suites (weekly/monthly rates)

✅ **Comprehensive Billing**
- Multiple payment methods (Cash, Credit Card, Stripe)
- Additional service charges (Restaurant, Room Service, Laundry, etc.)
- Late checkout charges
- Travel company invoicing

✅ **Role-Based Access Control**
- Customer
- Reservation Clerk
- Manager
- Admin

---

## 🏗️ System Architecture

### Architectural Pattern
The system follows a **3-tier MVC (Model-View-Controller) architecture**:

```
┌─────────────────┐
│   Frontend      │  React SPA (separate repository)
│   (Vercel)      │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│   Backend API   │  Node.js + Express.js
│   (Render)      │  ├─ Controllers
│                 │  ├─ Models (Mongoose)
│                 │  ├─ Middleware
│                 │  ├─ Routes
│                 │  └─ Utils/Services
└────────┬────────┘
         │ MongoDB Driver
         ▼
┌─────────────────┐
│   Database      │  MongoDB Atlas
│   (Cloud)       │
└─────────────────┘
```

### Communication Flow

1. **Client → Backend:** REST API calls with JWT authentication
2. **Backend → Database:** Mongoose ODM for data operations
3. **Backend → External Services:** 
   - Stripe for payments
   - Nodemailer for email notifications
   - Node-schedule for automated tasks

---

## 💻 Technology Stack

### Core Technologies

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Runtime** | Node.js | 18.x+ | JavaScript runtime |
| **Framework** | Express.js | 4.18.x | Web application framework |
| **Database** | MongoDB | 8.x | NoSQL database |
| **ODM** | Mongoose | 8.x | Object modeling |
| **Authentication** | JWT | 9.x | Token-based auth |
| **Password** | bcryptjs | 2.4.x | Password hashing |
| **Validation** | Joi | 17.x | Schema validation |
| **Logging** | Winston | 3.x | Application logging |
| **Scheduling** | node-schedule | 2.x | Cron-like scheduling |
| **Email** | Nodemailer | 6.x | Email service |
| **Payments** | Stripe | 14.x | Payment processing |

### Development Tools

- **Testing:** Jest, Supertest, MongoDB Memory Server
- **Code Quality:** ESLint, Prettier
- **Development:** Nodemon, Cross-env
- **Documentation:** Postman

---

## 📁 Project Structure

```
backend/
├── Config/                 # Configuration files
│   └── config.js
├── Constants/              # Enums and constants
│   └── enums.js
├── Controllers/            # Request handlers
│   ├── authController.js
│   ├── customerController.js
│   ├── paymentController.js
│   ├── propertyController.js
│   ├── reservationController.js
│   ├── roomController.js
│   ├── serviceController.js
│   ├── travelCompanyController.js
│   └── travelCompanyReservationController.js
├── Middleware/             # Custom middleware
│   ├── authMiddleware.js
│   ├── authorizationMiddleware.js
│   ├── errorMiddleware.js
│   └── validationMiddleware.js
├── Models/                 # Mongoose schemas
│   ├── Customer.js
│   ├── Payment.js
│   ├── Property.js
│   ├── Reservation.js
│   ├── ReservationRoom.js
│   ├── Room.js
│   ├── RoomType.js
│   ├── Service.js
│   ├── TravelCompany.js
│   ├── TravelCompanyReservation.js
│   └── User.js
├── Routes/                 # API route definitions
│   ├── authRoutes.js
│   ├── customerRoutes.js
│   ├── paymentRoutes.js
│   ├── propertyRoutes.js
│   ├── reservationRoutes.js
│   ├── roomRoutes.js
│   ├── serviceRoutes.js
│   ├── travelCompanyRoutes.js
│   └── travelCompanyReservationRoutes.js
├── Services/               # Business logic services
│   ├── emailService.js
│   ├── paymentService.js
│   ├── reportService.js
│   └── schedulerService.js
├── Tests/                  # Test suites
│   ├── integration/
│   │   ├── auth.test.js
│   │   ├── reservation.test.js
│   │   └── payment.test.js
│   ├── unit/
│   │   ├── helpers.test.js
│   │   └── models.test.js
│   └── setup.js
├── Utils/                  # Utility functions
│   ├── db.js
│   ├── helpers.js
│   ├── logger.js
│   └── seedDatabase.js
├── logs/                   # Application logs
├── .env                    # Environment variables (local)
├── config.json             # Environment configurations
├── package.json
├── server.js               # Entry point
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** v18.x or higher
- **MongoDB** Atlas account (or local MongoDB)
- **npm** or **yarn**
- **Git**

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd backend/backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

Update `config.json` with your MongoDB credentials:

```json
{
  "dev": {
    "MONGO_URI": "your_mongodb_connection_string",
    "JWT_SECRET": "your_jwt_secret_key",
    "PORT": 5000
  },
  "test": {
    "MONGO_URI": "your_test_mongodb_connection_string",
    "JWT_SECRET": "your_test_jwt_secret",
    "PORT": 5001
  }
}
```

### Step 4: Create Logs Directory

```bash
mkdir logs
```

---

## ▶️ Running the Application

### Development Mode (with auto-restart)

```bash
npm run start:dev
```

### Production Mode

```bash
npm start
```

### Test Mode

```bash
npm run start:test
```

The server will start on the configured port (default: 5000).

**Base URL:** `http://localhost:5000`

---

## 🧪 Testing

### Run All Tests with Coverage

```bash
npm test
```

### Run Specific Test Suites

```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Watch mode (for TDD)
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Coverage Goals

- **Unit Tests:** 90%+ coverage
- **Integration Tests:** All critical user journeys
- **Test Database:** MongoDB Memory Server (in-memory)

---

## 📚 API Documentation

### Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

### Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### API Endpoints Summary

#### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |

#### Customers

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/customers` | Get all customers | Yes |
| GET | `/api/customers/:id` | Get customer by ID | Yes |
| POST | `/api/customers` | Create customer | Yes |
| PUT | `/api/customers/:id` | Update customer | Yes |
| DELETE | `/api/customers/:id` | Delete customer | Yes (Admin) |

#### Properties

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/properties` | Get all properties | Yes |
| GET | `/api/properties/:id` | Get property by ID | Yes |
| POST | `/api/properties` | Create property | Yes (Admin) |
| PUT | `/api/properties/:id` | Update property | Yes (Admin) |

#### Rooms

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/rooms` | Get all rooms | Yes |
| GET | `/api/rooms/:id` | Get room by ID | Yes |
| GET | `/api/rooms/available` | Check availability | Yes |
| POST | `/api/rooms` | Create room | Yes (Admin/Clerk) |
| PUT | `/api/rooms/:id` | Update room | Yes (Admin/Clerk) |

#### Reservations

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/reservations` | Get all reservations | Yes |
| GET | `/api/reservations/:id` | Get reservation | Yes |
| POST | `/api/reservations` | Create reservation | Yes |
| PUT | `/api/reservations/:id` | Update reservation | Yes |
| DELETE | `/api/reservations/:id` | Cancel reservation | Yes |
| POST | `/api/reservations/:id/checkin` | Check-in guest | Yes (Clerk) |
| POST | `/api/reservations/:id/checkout` | Check-out guest | Yes (Clerk) |

#### Payments

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/payments` | Get all payments | Yes (Admin/Clerk) |
| GET | `/api/payments/:id` | Get payment | Yes |
| POST | `/api/payments` | Process payment | Yes |
| POST | `/api/payments/:id/refund` | Refund payment | Yes (Admin/Clerk) |

#### Services

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/services` | Get all services | Yes |
| POST | `/api/services` | Add service charge | Yes (Clerk) |
| DELETE | `/api/services/:id` | Remove service | Yes (Clerk) |

#### Travel Companies

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/travelcompanies` | Get all companies | Yes |
| POST | `/api/travelcompanies` | Create company | Yes (Admin) |
| POST | `/api/travelcompanyreservations` | Block booking | Yes (Clerk) |

---

## 📜 Business Rules

### Reservation Rules

1. **Unguaranteed Reservations**
   - Automatically cancelled at 7:00 PM if not checked in
   - No credit card required at booking

2. **Guaranteed Reservations**
   - Credit card authorization taken at booking
   - Protected from auto-cancellation

3. **No-Show Policy**
   - Guests not checked in by 7:00 PM are marked as NO_SHOW
   - Billing record created automatically
   - First night charged to credit card on file

4. **Late Checkout**
   - Standard checkout time: 11:00 AM
   - Late checkout results in additional night charge

### Travel Company Rules

- Minimum 3 rooms required for block booking
- Minimum 1 night stay
- Discounted rates apply
- Direct billing to travel company

### Residential Suite Rules

- Minimum 1 week booking
- Weekly or monthly rate plans
- Proration for partial periods

---

## 🚢 Deployment

### Deployment Checklist

- [ ] Update `config.json` with production MongoDB URI
- [ ] Set strong JWT secret
- [ ] Configure Stripe production keys
- [ ] Set up SMTP for email notifications
- [ ] Enable CORS for frontend domain
- [ ] Set up SSL/TLS certificates
- [ ] Configure environment variables on hosting platform
- [ ] Set up database backups
- [ ] Configure logging and monitoring
- [ ] Test all API endpoints

### Recommended Hosting

- **Backend:** Render, Heroku, AWS EC2
- **Database:** MongoDB Atlas
- **Frontend:** Vercel, Netlify

### Environment Variables (Production)

```bash
NODE_ENV=production
MONGO_URI=<production_mongodb_uri>
JWT_SECRET=<strong_secret_key>
STRIPE_SECRET_KEY=<stripe_production_key>
SMTP_HOST=<smtp_server>
SMTP_PORT=587
SMTP_USER=<email_username>
SMTP_PASS=<email_password>
```

---

## 👥 Contributors

- **E218795** - H.A.M.S.L.B. Bokalawela
- **E264661** - M.A.D.T. Perera
- **E265534** - R.W Pasindu Chathuranga Rajakaruna

---

## 📄 License

ISC License - Academic Project for ESOFT Metro Campus

---

## 📧 Support

For questions or issues, contact: E218795@esoft.academy

---

**Last Updated:** October 2025
