
# Event Ticket Booking System — Security Review

## 1. Purpose

This document records the security controls and review activities for the Event Ticket Booking System.

The application handles user accounts, authentication tokens, event management and ticket bookings.

## 2. Authentication Security

Security controls implemented in the application include:

- Password hashing using bcrypt.
- Password verification during login.
- JWT-based authentication.
- Token verification in protected routes.
- Token expiration.
- Generic invalid-credentials responses.
- Default USER role for newly registered accounts.

## 3. Authorization

The backend uses authentication and authorization middleware.

Expected access rules:

| Operation | USER | ADMIN |
|---|---|---|
| Register | Allowed | Allowed |
| Login | Allowed | Allowed |
| Browse events | Allowed | Allowed |
| Book tickets | Allowed | Allowed |
| View own bookings | Allowed | Allowed |
| Create events | Denied | Allowed |
| Update events | Denied | Allowed |
| Delete events | Denied | Allowed |
| Cancel own booking | Allowed | Allowed only subject to ownership |

Administrator privileges must be enforced by the backend, not just by hiding frontend navigation links.

## 4. Booking Security

The backend is responsible for:

- Identifying the authenticated user.
- Checking booking ownership.
- Validating ticket quantities.
- Calculating booking prices.
- Checking event availability.
- Rejecting past-event bookings.
- Preventing duplicate cancellation.
- Restoring seats only for successful cancellation.

## 5. Input Validation

Request data is validated using the existing Zod validators.

Validation areas include:
- Email format.
- Password length.
- Event details.
- Event dates and times.
- Ticket quantities.
- MongoDB ObjectId values.
- Booking request fields.

## 6. Environment Security

Sensitive values are stored in environment variables.

Examples:
- MongoDB connection URI.
- JWT secret.
- Backend port.
- Frontend origin.

Actual `.env` files must never be committed to GitHub.

The repository should include `.env.example` files containing placeholders only.

## 7. Database Security

Recommended MongoDB Atlas controls:

- Use a dedicated database user.
- Apply least-privilege database permissions.
- Restrict network access where practical.
- Use a strong database password.
- Avoid sharing database credentials.
- Keep connection strings private.

## 8. Security Verification Checklist

Mark each item only after verifying the implementation or test evidence.

- [ ] Password hashes are not returned in API responses.
- [ ] Invalid JWTs are rejected.
- [ ] Expired JWTs are rejected.
- [ ] Missing JWTs are rejected on protected routes.
- [ ] Normal users cannot access admin-only APIs.
- [ ] Users cannot access another user's bookings.
- [ ] Users cannot manipulate booking prices.
- [ ] Invalid request bodies are rejected.
- [ ] Invalid IDs are handled safely.
- [ ] CORS is configured for intended origins.
- [ ] Authentication rate limiting is configured and tested.
- [ ] Production errors do not expose stack traces.
- [ ] Environment files are excluded from Git.
- [ ] Booking inventory cannot become negative.

## 9. Review Limitations

A checklist is not proof of security.

Only mark a control as verified when supported by code inspection, automated tests or a recorded manual test.

Security review date: 12/12/2026