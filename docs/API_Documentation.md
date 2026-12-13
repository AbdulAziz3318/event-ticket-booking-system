
# Event Ticket Booking System — API Documentation

## 1. Overview

The Event Ticket Booking System provides REST APIs for user authentication, event management, ticket booking and booking cancellation.

**Base URL (local):**
`http://localhost:5000/api`

**Content-Type:** `application/json`

Protected endpoints require a JWT Bearer token:

`Authorization: Bearer <your_token>`

## 2. Authentication APIs

### Register User

- Method: POST
- Endpoint: `/auth/register`
- Access: Public

Request:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```

Success: 201 Created

The response contains the registered user's public information and authentication token.

Validation:
- Name is required.
- Email must be valid.
- Password must contain at least 8 characters.
- Email must be unique.
- New registrations receive the USER role.

### Login User

- Method: POST
- Endpoint: `/auth/login`
- Access: Public

Request:
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

Success: 200 OK

Returns user information and a JWT token.

Invalid credentials return an authentication error without revealing whether the email or password was incorrect.

## 3. Event APIs

### Get All Events

- Method: GET
- Endpoint: `/events`
- Access: Public

Supported query parameters:
- `search`
- `category`
- `city`
- `fromDate`
- `toDate`
- `page`
- `limit`

Example:

`GET /api/events?search=technology&city=Chennai&page=1&limit=10`

Returns matching events and pagination information.

### Get Event by ID

- Method: GET
- Endpoint: `/events/:id`
- Access: Public

Returns the requested event.

### Create Event

- Method: POST
- Endpoint: `/events`
- Access: ADMIN only

Example request:

```json
{
  "title": "Technology Summit",
  "description": "A technology and innovation event.",
  "eventCode": "TECH-2027",
  "category": "Technology",
  "venue": "Chennai Trade Centre",
  "city": "Chennai",
  "eventDate": "2027-01-20",
  "startTime": "09:00",
  "endTime": "17:00",
  "ticketPrice": 499,
  "totalSeats": 200,
  "availableSeats": 200
}
```

Success: 201 Created

### Update Event

- Method: PUT
- Endpoint: `/events/:id`
- Access: ADMIN only

Accepts the event fields that are permitted by the update validator.

### Delete Event

- Method: DELETE
- Endpoint: `/events/:id`
- Access: ADMIN only

Deletes the specified event according to the existing service rules.

## 4. Booking APIs

All booking endpoints require authentication.

### Create Booking

- Method: POST
- Endpoint: `/bookings`
- Access: Authenticated users

Example request:

```json
{
  "eventId": "REPLACE_WITH_VALID_EVENT_OBJECT_ID",
  "tickets": 2
}
```

The backend calculates the total price:

`totalPrice = event.ticketPrice × tickets`

The frontend must not supply or control the authoritative booking price.

Success: 201 Created

### Get My Bookings

- Method: GET
- Endpoint: `/bookings/my-bookings`
- Access: Authenticated users

Returns bookings belonging to the authenticated user.

### Cancel Booking

- Method: DELETE
- Endpoint: `/bookings/:bookingId`
- Access: Authenticated booking owner

Cancellation is allowed only before the event starts.

The backend prevents duplicate cancellation and restores the reserved seats according to the booking service logic.

## 5. Health Check

- Method: GET
- Endpoint: `/health`
- Full local URL: `http://localhost:5000/api/health`
- Access: Public

Returns the API health status.

## 6. Common HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Business rule conflict |
| 500 | Internal server error |

## 7. Security

- Passwords are hashed before storage.
- JWT authentication protects private endpoints.
- Administrator routes require ADMIN authorization.
- Booking ownership is checked by the backend.
- Request payloads are validated.
- Prices and user identities are determined by the backend.

## 8. Notes

This document describes the API paths used in the existing implementation. Verify request and response examples against the final source code before submission.
