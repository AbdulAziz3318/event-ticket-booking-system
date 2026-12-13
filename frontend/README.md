# Event Ticket Booking System — Frontend

A responsive and user-friendly event ticket booking application built with React, TypeScript and Vite. The frontend provides an intuitive interface for users to discover events, book tickets and manage reservations, while administrators can manage events through a dedicated dashboard.

## 🚀 Features

### User Features
- User registration and secure login.
- Browse available and upcoming events.
- View event details and ticket availability.
- Book multiple tickets.
- View personal booking history.
- Cancel eligible bookings.
- Responsive interface for desktop, tablet and mobile devices.

### Administrator Features
- Dedicated administrator dashboard.
- Create, update and delete events.
- Manage event information and ticket inventory.
- Monitor event availability.

### User Interface
- Modern and professional design.
- Responsive layouts.
- Interactive ticket-themed authentication pages.
- Cursor-responsive animated ticket characters.
- Consistent navigation and reusable UI components.
- Loading, error, success and empty states.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based UI development |
| TypeScript | Type safety and maintainability |
| Vite | Development server and build tooling |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side navigation |
| Axios | Backend API communication |
| Lucide React | Icons |

## 📁 Project Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*The structure above represents the intended organization; refer to the actual repository for the complete file listing.*

## ⚙️ Installation and Setup

### Prerequisites
- Node.js (LTS version recommended).
- npm.
- Running Event Ticket Booking System backend.

### 1. Navigate to the frontend directory

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Update the API URL if your backend uses a different address.

### 4. Start the development server

```bash
npm run dev
```

Open the URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 🏗️ Production Build

Generate an optimized production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## 🔗 Backend Integration

The frontend communicates with the Express and TypeScript backend through REST APIs.

Main API modules include:

- Authentication
- Event management
- Ticket booking
- Booking history
- Booking cancellation

The frontend uses the configured API base URL to communicate with the backend.

## 🔐 Authentication

- JWT-based authentication.
- Secure authenticated API requests.
- Role-based user interface access.
- Protected application routes.
- Session information managed through the authentication context.

## 🧪 Testing and Quality

The frontend should be verified through:

- Production build.
- Authentication workflows.
- Event listing and details.
- Ticket booking.
- Booking cancellation.
- Administrator event management.
- Responsive layout testing.
- API error and loading-state verification.

Run the available scripts using:

```bash
npm run
```

Use the test commands configured in `package.json`.

## 📱 Responsive Design

The application is designed to provide a consistent experience across:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile devices.

## 🔒 Environment and Security

- Keep environment variables out of version control.
- Do not expose backend secrets in frontend code.
- Configure the production API URL before deployment.
- Enforce authentication and authorization on the backend; frontend route protection alone is not a security boundary.

## 👨‍💻 Project Information

**Project:** Event Ticket Booking System  
**Frontend:** React + TypeScript + Vite  
**Backend:** Node.js + Express + TypeScript  
**Database:** MongoDB

For complete project setup, backend configuration, API documentation and architecture details, refer to the main repository README and the `documents/` directory.