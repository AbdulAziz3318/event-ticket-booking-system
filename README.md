# EventHub — Event Ticket Booking System

EventHub is a full-stack event discovery and ticket-booking application. Users can browse upcoming events, create an account, book tickets, and manage their bookings. Administrators can create and manage events and seat inventory.

## Features

- Browse upcoming events and search by event title, description, venue, or city.
- Filter events by category; the API also supports city and date-range filters.
- Register and sign in with JWT-based authentication.
- Book one or more tickets, with availability and total price checked by the backend.
- View and cancel your bookings. Cancellation is restricted to before the event starts.
- Use an administrator dashboard to create, edit, and delete events and review event capacity.
- Responsive React interface for event discovery, login, registration, booking, and administration.

New accounts receive the `USER` role. There is no public administrator registration flow; administrator access must be provisioned through a controlled database administration process.

## Technology

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Axios, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express 5, TypeScript |
| Database | MongoDB with Mongoose |
| Authentication | bcrypt password hashing and signed JWTs |
| Validation | Zod |
| Backend tests | Jest, ts-jest, Supertest |

## Application Structure

```text
backend/
  src/
    config/        MongoDB connection
    controllers/   HTTP request handlers
    middleware/    JWT authentication and admin authorization
    models/        User, Event, and Booking schemas
    routes/        Authentication, event, and booking routes
    services/      Business logic
    validators/    Zod request schemas
  tests/
    unit/
    integration/
frontend/
  src/
    context/       Shared authentication state
    lib/           Axios API client
    types/         Shared TypeScript types
    App.tsx        Navigation, routes, and application pages
    index.css      Application styles
docs/              Setup, API, architecture, security, and test notes
```

The frontend uses a shared authentication context and React Router. The backend separates routes, controllers, validation, services, and Mongoose models.

## Frontend Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Upcoming event discovery, search, category filter, and booking dialog |
| `/login` | Public | Sign in |
| `/register` | Public | Create a user account |
| `/bookings` | Signed-in users | View bookings and cancel eligible bookings |
| `/admin` | Administrators | Manage events and view event/seat summaries |

Authentication tokens and user information are stored in browser `localStorage`; the Axios client attaches the token as a Bearer authorization header to API requests.

## Backend API

Local API base URL: `http://localhost:5000/api`

Protected endpoints require:

```http
Authorization: Bearer <token>
```

### Health

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/health` | Public |

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/auth/register` | Public |
| `POST` | `/auth/login` | Public |

Registration validates name, email, and password, hashes the password, creates a `USER` account, and returns a JWT. Login returns a JWT and public user information. Invalid email/password combinations use a generic authentication error.

### Events

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/events` | Public |
| `GET` | `/events/:id` | Public |
| `POST` | `/events` | `ADMIN` |
| `PUT` | `/events/:id` | `ADMIN` |
| `DELETE` | `/events/:id` | `ADMIN` |

The event list supports `search`, `category`, `city`, `fromDate`, `toDate`, `page`, and `limit` query parameters. Results are ordered by event date and include pagination metadata.

### Bookings

All booking endpoints require authentication.

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/bookings` | Signed-in users |
| `GET` | `/bookings/my-bookings` | Signed-in users |
| `DELETE` | `/bookings/:bookingId` | Booking owner |

Booking requests contain an event ID and a positive integer ticket count. The backend checks event timing and availability, reserves seats, and calculates the authoritative total price. Cancellation restores seats only when the booking belongs to the user, remains confirmed, and the event has not started.

## Data Models

- **User:** name, unique email, password hash, role (`USER` or `ADMIN`), and timestamps.
- **Event:** title, description, unique event code, category, venue, city, event date and times, ticket price, total and available seats, optional image, and timestamps.
- **Booking:** user and event references, ticket count, total price, booking date, status (`CONFIRMED` or `CANCELLED`), and timestamps.

Event codes are normalized to uppercase. Event and booking validation is enforced by request validators and database schemas. Seat reservation and cancellation update available inventory in the backend.

## Local Development

### Prerequisites

- Node.js and npm
- MongoDB connection string (MongoDB Atlas or a compatible MongoDB instance)

### 1. Configure and run the backend

From the repository root:

```sh
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=<long-random-secret>
```

`MONGODB_URI` and `JWT_SECRET` are required. `PORT` is optional and defaults to `5000`.

Start the development server:

```sh
npm run dev
```

The backend connects to MongoDB before listening. The health endpoint is available at `http://localhost:5000/api/health`.

### 2. Configure and run the frontend

Open a second terminal from the repository root:

```sh
cd frontend
npm install
```

Create `frontend/.env` if the API is not at the default URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start Vite:

```sh
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). Keep both development servers running while using the application.

## Build and Test Commands

Run backend commands from `backend/`:

```sh
npm test
npm run build
npm start
```

Run frontend commands from `frontend/`:

```sh
npm run build
npm run lint
npm run preview
```

The backend Jest configuration discovers tests under `backend/tests/`. The frontend package currently defines build, lint, development, and preview scripts; it does not define a test script.

## Security and Configuration

- Keep `.env` files, MongoDB credentials, and JWT secrets private; do not commit real credentials.
- Passwords are hashed with bcrypt and are not included in the public user response.
- JWTs expire after one day and are verified by authentication middleware.
- Event create/update/delete endpoints require the `ADMIN` role.
- Booking ownership, event availability, cancellation eligibility, and prices are checked by the backend.
- Configure MongoDB network access and database users with least privilege.

## Additional Documentation

- [Setup guide](docs/Setup_Guide.md)
- [API documentation](docs/API_Documentation.md)
- [Architecture documentation](docs/Architecture_Documentation.md)
- [Security review](docs/Security_Review.md)
- [Test report](docs/Test_Report.md)