
# Event Ticket Booking System — Test Report

## 1. Overview

This report documents the testing activities performed on the Event Ticket Booking System.

The purpose of testing is to verify application functionality, business rules, API behavior, database interaction and frontend integration.

## 2. Testing Tools

| Area | Tool |
|---|---|
| Backend unit tests | Jest |
| Backend TypeScript support | ts-jest |
| API integration tests | Supertest |
| Frontend tests | Vitest |
| Frontend component testing | React Testing Library |
| Backend database | MongoDB Atlas |

Only include tools actually configured and used.

## 3. Backend Testing

Test areas:

- User model validation.
- User registration.
- Duplicate email prevention.
- Password hashing.
- Login.
- Invalid credentials.
- JWT authentication.
- Missing and invalid tokens.
- Administrator authorization.
- Event creation.
- Event retrieval.
- Event updates.
- Event deletion.
- Event search and filtering.
- Booking creation.
- Ticket quantity validation.
- Insufficient seat handling.
- Booking ownership.
- Booking cancellation.
- Duplicate cancellation prevention.
- Seat restoration.

## 4. Frontend Testing

Test areas:

- Login form.
- Registration form.
- Form validation.
- Event listing.
- Event search and filters.
- Booking interaction.
- My Bookings.
- Cancellation.
- Protected routes.
- Administrator routes.
- Loading states.
- Error states.

## 5. Actual Test Execution Results

### Backend

Command:

`npm test`

Test suites: [FILL ACTUAL NUMBER]

Passed suites: [FILL ACTUAL NUMBER]

Failed suites: [FILL ACTUAL NUMBER]

Total tests: [FILL ACTUAL NUMBER]

Passed tests: [FILL ACTUAL NUMBER]

Failed tests: [FILL ACTUAL NUMBER]

### Frontend

Command:

`npm test`

Test suites: [FILL ACTUAL NUMBER]

Passed suites: [FILL ACTUAL NUMBER]

Failed suites: [FILL ACTUAL NUMBER]

Total tests: [FILL ACTUAL NUMBER]

Passed tests: [FILL ACTUAL NUMBER]

Failed tests: [FILL ACTUAL NUMBER]

## 6. Build Verification

Backend:

Command: `npm run build`

Result: [PASS / FAIL / NOT RUN]

Frontend:

Command: `npm run build`

Result: [PASS / FAIL / NOT RUN]

## 7. Manual Integration Testing

| Test | Result |
|---|---|
| User registration | [PASS/FAIL/NOT TESTED] |
| User login | [PASS/FAIL/NOT TESTED] |
| Event listing | [PASS/FAIL/NOT TESTED] |
| Admin event creation | [PASS/FAIL/NOT TESTED] |
| Event updating | [PASS/FAIL/NOT TESTED] |
| Event deletion | [PASS/FAIL/NOT TESTED] |
| Ticket booking | [PASS/FAIL/NOT TESTED] |
| Booking history | [PASS/FAIL/NOT TESTED] |
| Booking cancellation | [PASS/FAIL/NOT TESTED] |
| Seat restoration | [PASS/FAIL/NOT TESTED] |

## 8. Defects and Fixes

Record genuine defects discovered during testing, their causes and the fixes applied.

If no defects were recorded, state that no defects were recorded in the executed test runs. Do not claim that the application is defect-free.

## 9. Conclusion

The final testing status must be based on the actual automated test output, successful builds and manual verification.

Any failing or untested functionality must be documented honestly.

Test execution date: 12/12/2026
