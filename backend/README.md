# Event Ticket Booking System — Backend

A RESTful backend application for managing event information, user authentication, ticket bookings and booking cancellations. Built using Node.js, Express, TypeScript and MongoDB, the backend provides secure API endpoints and reliable business logic for the Event Ticket Booking System.

## 🚀 Features

### Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Authentication middleware.
- Role-based access control.
- Administrator-only event management operations.

### Event Management
- Create, retrieve, update and delete events.
- Retrieve individual event details.
- Search and filter events.
- Validate event information.
- Maintain ticket availability.
- Restrict event management to authorized administrators.

### Ticket Booking
- Book one or multiple tickets.
- Validate ticket availability.
- Calculate total prices on the backend.
- Prevent bookings for past events.
- Store booking information in MongoDB.
- Prevent overselling through conditional inventory updates.

### Booking Management
- Retrieve bookings belonging to the authenticated user.
- Cancel eligible bookings.
- Validate booking ownership.
- Prevent duplicate cancellation.
- Prevent cancellation after the event starts.
- Restore available ticket inventory after successful cancellation.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Type safety |
| MongoDB | Database |
| Mongoose | Database modeling and queries |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Jest | Unit testing |
| Supertest | API integration testing |

## 📁 Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── database.ts
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

*Refer to the actual repository for the complete implementation and file structure.*

## ⚙️ Installation and Setup

### Prerequisites

- Node.js (LTS version recommended).
- npm.
- MongoDB local installation or MongoDB Atlas account.

### 1. Navigate to the backend directory

```bash
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Replace the placeholder values with your actual configuration.

**Security:** Never commit your `.env` file or expose database credentials and JWT secrets.

### 4. Start the development server

```bash
npm run dev
```

The backend will typically run at:

```text
http://localhost:5000
```

### 5. Verify the server

Open the health endpoint:

```text
http://localhost:5000/api/health
```

A successful response confirms that the API server is responding. Database connectivity should also be checked separately.

## 🔗 API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |

### Event APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | Retrieve events |
| GET | `/events/:id` | Retrieve event details |
| POST | `/events` | Create an event (ADMIN) |
| PUT | `/events/:id` | Update an event (ADMIN) |
| DELETE | `/events/:id` | Delete an event (ADMIN) |

### Booking APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings` | Create a ticket booking |
| GET | `/bookings/my-bookings` | Retrieve current user's bookings |
| DELETE | `/bookings/:bookingId` | Cancel an eligible booking |

### Health API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API health |

All endpoints are relative to the `/api` base URL.

Protected endpoints require a valid JWT access token in the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🗄️ Database Models

The backend uses MongoDB with Mongoose models.

### User
Stores user account information, including:
- Name.
- Email.
- Hashed password.
- User role.
- Timestamps.

### Event
Stores event information, including:
- Event title and description.
- Unique event code.
- Category.
- Venue and city.
- Event date and timings.
- Ticket price.
- Total seats.
- Available seats.
- Optional event image.
- Timestamps.

### Booking
Stores ticket booking information, including:
- User reference.
- Event reference.
- Number of tickets.
- Total booking price.
- Booking date.
- Booking status.
- Timestamps.

## 🔐 Security and Data Integrity

The backend incorporates the following security and reliability measures:

- Password hashing before storage.
- JWT-based authentication.
- Role-based authorization.
- Request validation.
- Server-side price calculation.
- Booking ownership verification.
- Ticket availability validation.
- Conditional inventory updates to prevent overselling.
- Cancellation status validation.
- Environment-based configuration.

## 🧪 Testing

The backend uses Jest for automated testing and Supertest for HTTP integration testing.

Run the test suite:

```bash
npm test
```

Run the TypeScript build:

```bash
npm run build
```

Run the development server:

```bash
npm run dev
```

For available scripts, check:

```bash
npm run
```

Testing covers the implemented authentication, authorization, event management, booking and cancellation functionality.

Refer to `documents/Test_Report.md` in the project root for the actual test results.

## 🏗️ Application Architecture

The backend follows a layered architecture:

1. **Routes:** Define API endpoints.
2. **Middleware:** Handle authentication, authorization and request processing.
3. **Controllers:** Handle HTTP requests and responses.
4. **Services:** Implement business logic.
5. **Models:** Define MongoDB data structures.
6. **Validators:** Validate incoming request data.
7. **Configuration:** Manage database and application settings.

This separation improves maintainability, testability and code organization.

## 🔒 Error Handling

The API validates incoming requests and returns appropriate HTTP status codes for successful operations and failures.

Common scenarios include:
- Invalid input.
- Missing authentication.
- Insufficient permissions.
- Resource not found.
- Insufficient ticket availability.
- Unauthorized booking cancellation.
- Invalid booking state.
- Database or server errors.

## 👨‍💻 Project Information

**Project:** Event Ticket Booking System  
**Backend:** Node.js, Express.js and TypeScript  
**Database:** MongoDB  
**Authentication:** JWT and bcrypt  
**Validation:** Zod  
**Testing:** Jest and Supertest

For complete project setup, frontend integration, architecture details and additional documentation, refer to the main repository README and the `documents/` directory.