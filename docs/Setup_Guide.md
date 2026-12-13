
# Event Ticket Booking System — Setup Guide

## 1. Prerequisites

Install:

- Node.js (compatible with the project's package configuration).
- npm.
- Git.
- Visual Studio Code.
- MongoDB Atlas account.

## 2. Clone the Repository

```powershell
git clone https://github.com/AbdulAziz3318/event-ticket-booking-system.git

cd event-ticket-booking-system
```

## 3. Backend Setup

```powershell
cd backend
npm install
```

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Replace the placeholders with your own local configuration.

Start the backend:

```powershell
npm run dev
```

Expected local API address:

`http://localhost:5000`

Health endpoint:

`http://localhost:5000/api/health`

## 4. Frontend Setup

Open a second terminal from the project root.

```powershell
cd frontend
npm install
```

Create the frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL printed by Vite. It is commonly:

`http://localhost:5173`

## 5. Running Both Applications

Keep both terminals running:

Terminal 1: Backend

Terminal 2: Frontend

The frontend communicates with the backend through the configured API URL.

## 6. Testing

Backend:

```powershell
cd backend
npm test
npm run build
```

Frontend:

```powershell
cd frontend
npm test
npm run build
```

Use the actual scripts defined in each package.json.

## 7. Database Setup

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Configure network access.
4. Copy the connection URI.
5. Set the URI in `backend/.env`.
6. Start the backend.
7. Verify that the database connection succeeds.

Do not publish database credentials.

## 8. Administrator Account

New registrations should receive the USER role.

For local assessment testing, create or promote an administrator account using a controlled database administration procedure.

Never add public administrator registration to the application.

## 9. Troubleshooting

### MongoDB connection failure

Check:
- MongoDB URI.
- Database username and password.
- Network access rules.
- Database cluster status.

### Frontend cannot connect to backend

Check:
- Backend is running.
- Frontend API URL is correct.
- CORS configuration.
- Browser console and network errors.

### Events are not displayed

Check:
- Events exist in MongoDB.
- The events API returns records.
- Event dates satisfy the upcoming-event filter.
- Frontend API configuration is correct.

### Authentication fails

Check:
- Backend JWT configuration.
- Login credentials.
- Token expiration.
- Authorization header.

## 10. Important Security Note

Never commit `.env` files or share real database credentials, JWT secrets or account passwords.
