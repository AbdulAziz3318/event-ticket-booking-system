
# Event Ticket Booking System — Architecture Documentation

## 1. Project Overview

The Event Ticket Booking System is a full-stack web application that allows users to discover events, book tickets and manage their bookings.

Administrators can create, update and manage events and ticket inventory.

The application uses a React frontend, an Express and Node.js backend, and MongoDB Atlas for persistent data storage.

## 2. Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- React Context API

Additional form and testing libraries should be listed here only if they are installed and used in the final application.

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB Atlas
- Mongoose
- JWT
- bcrypt
- Zod
- Jest
- ts-jest
- Supertest

### Development Tools
- Visual Studio Code
- Git
- GitHub
- PowerShell
- Postman or equivalent API testing tools

## 3. High-Level Architecture

```text
             USER / ADMIN
                  |
                  v
          React Frontend
          (Vite + TypeScript)
                  |
                  v
             Axios API
                  |
                  v
          Express REST API
                  |
       -----------------------
       |          |          |
       v          v          v
   Auth API    Event API  Booking API
       |          |          |
       -----------------------
                  |
                  v
           Service Layer
                  |
                  v
          Mongoose Models
                  |
                  v
            MongoDB Atlas
```

## 4. Frontend Architecture

The frontend is responsible for:
- Rendering application pages.
- Handling user interaction.
- Managing authentication state.
- Communicating with backend APIs.
- Displaying event information.
- Supporting booking and cancellation workflows.
- Showing loading, success and error states.

Axios is used for HTTP communication with the backend.

React Context API is used for shared authentication state.

## 5. Backend Architecture

The backend follows a layered architecture.

### Routes
Define API endpoints and connect them to middleware and controllers.

### Controllers
Handle HTTP requests and responses.

### Services
Contain business logic, including authentication, event operations, booking and cancellation.

### Models
Define MongoDB document structures using Mongoose.

### Middleware
Handles authentication and role-based authorization.

### Validators
Validate incoming request data using Zod.

## 6. Database Design

### User

Stores:
- Name
- Email
- Password hash
- Role
- Created and updated timestamps

Roles:
- USER
- ADMIN

### Event

Stores:
- Title
- Description
- Event code
- Category
- Venue
- City
- Event date
- Start and end times
- Ticket price
- Total seats
- Available seats
- Optional image
- Created and updated timestamps

### Booking

Stores:
- User reference
- Event reference
- Ticket quantity
- Total price
- Booking date
- Booking status
- Created and updated timestamps

Confirm the exact final Booking schema before submission. Include additional snapshot fields here only if they exist in the implementation.

## 7. Authentication Workflow

1. User submits registration details.
2. Backend validates the request.
3. Password is hashed.
4. User is stored in MongoDB.
5. Backend issues a JWT.
6. User logs in with credentials.
7. Backend verifies the credentials.
8. Authenticated requests use the JWT.
9. Middleware verifies the token and permissions.

## 8. Booking Workflow

1. User selects an event.
2. User chooses a ticket quantity.
3. Frontend sends the event ID and ticket quantity.
4. Backend validates the user and request.
5. Backend retrieves the event and checks availability.
6. Backend calculates the total price.
7. Seat inventory is updated.
8. Booking is stored.
9. Booking confirmation is returned.

## 9. Cancellation Workflow

1. Authenticated user requests cancellation.
2. Backend checks booking ownership.
3. Backend verifies booking status.
4. Backend checks whether the event has started.
5. Booking status changes to CANCELLED.
6. Reserved seats are restored.
7. Updated booking information is returned.

## 10. Security Architecture

Security measures include:
- bcrypt password hashing.
- JWT-based authentication.
- Role-based authorization.
- Backend request validation.
- Booking ownership verification.
- Server-side ticket price calculation.
- Environment-based configuration.

## 11. Deployment Architecture

The application is designed to support:
- MongoDB Atlas for database hosting.
- Render or another Node.js host for the backend.
- Vercel or another static host for the frontend.

Actual deployment URLs should be added only after successful deployment and verification.
