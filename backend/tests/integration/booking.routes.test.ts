
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app";

import {
  createBooking,
  getMyBookings,
  cancelBooking,
  InvalidBookingError,
  BookingEventNotFoundError,
  PastEventBookingError,
  InsufficientSeatsError,
  BookingNotFoundError,
  BookingAlreadyCancelledError,
  EventAlreadyStartedError
} from "../../src/services/booking.service";

jest.mock("../../src/services/booking.service", () => {
  const actual = jest.requireActual(
    "../../src/services/booking.service"
  );

  return {
    ...actual,
    createBooking: jest.fn(),
    getMyBookings: jest.fn(),
    cancelBooking: jest.fn()
  };
});

const secret = "booking_route_test_secret";

const userToken = jwt.sign(
  { userId: "user123", role: "USER" },
  secret,
  { expiresIn: "1h" }
);

const eventId = "507f1f77bcf86cd799439011";
const bookingId = "507f1f77bcf86cd799439012";

const validBooking = {
  eventId,
  tickets: 2
};

beforeAll(() => {
  process.env.JWT_SECRET = secret;
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Booking routes", () => {
  describe("Authentication", () => {
    it("rejects unauthenticated booking requests", async () => {
      const responses = await Promise.all([
        request(app).post("/api/bookings").send(validBooking),
        request(app).get("/api/bookings/my-bookings"),
        request(app).delete(`/api/bookings/${bookingId}`)
      ]);

      for (const response of responses) {
        expect(response.status).toBe(401);
      }

      expect(createBooking).not.toHaveBeenCalled();
      expect(getMyBookings).not.toHaveBeenCalled();
      expect(cancelBooking).not.toHaveBeenCalled();
    });
  });

  describe("POST /api/bookings", () => {
    it("creates a booking successfully", async () => {
      (createBooking as jest.Mock).mockResolvedValue({
        _id: bookingId,
        user: "user123",
        event: eventId,
        tickets: 2,
        totalPrice: 100,
        status: "CONFIRMED"
      });

      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validBooking);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe("CONFIRMED");

      expect(createBooking).toHaveBeenCalledWith(
        "user123",
        eventId,
        2
      );
    });

    it("rejects invalid booking payloads", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId,
          tickets: 0
        });

      expect(response.status).toBe(400);
      expect(createBooking).not.toHaveBeenCalled();
    });

    it("maps invalid booking errors to 400", async () => {
      (createBooking as jest.Mock).mockRejectedValue(
        new InvalidBookingError("Invalid booking details")
      );

      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validBooking);

      expect(response.status).toBe(400);
    });

    it("maps missing events to 404", async () => {
      (createBooking as jest.Mock).mockRejectedValue(
        new BookingEventNotFoundError()
      );

      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validBooking);

      expect(response.status).toBe(404);
    });

    it("maps past events and insufficient seats to 409", async () => {
      (createBooking as jest.Mock)
        .mockRejectedValueOnce(new PastEventBookingError())
        .mockRejectedValueOnce(new InsufficientSeatsError());

      const pastEventResponse = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validBooking);

      const seatsResponse = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validBooking);

      expect(pastEventResponse.status).toBe(409);
      expect(seatsResponse.status).toBe(409);
    });
  });

  describe("GET /api/bookings/my-bookings", () => {
    it("returns bookings belonging to the authenticated user", async () => {
      (getMyBookings as jest.Mock).mockResolvedValue([
        {
          _id: bookingId,
          user: "user123",
          event: eventId,
          tickets: 2,
          status: "CONFIRMED"
        }
      ]);

      const response = await request(app)
        .get("/api/bookings/my-bookings")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);

      expect(getMyBookings).toHaveBeenCalledWith("user123");
    });

    it("returns an empty array when the user has no bookings", async () => {
      (getMyBookings as jest.Mock).mockResolvedValue([]);

      const response = await request(app)
        .get("/api/bookings/my-bookings")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });
  });

  describe("DELETE /api/bookings/:bookingId", () => {
    it("cancels a booking successfully", async () => {
      (cancelBooking as jest.Mock).mockResolvedValue({
        _id: bookingId,
        user: "user123",
        event: eventId,
        tickets: 2,
        status: "CANCELLED"
      });

      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe("CANCELLED");

      expect(cancelBooking).toHaveBeenCalledWith(
        "user123",
        bookingId
      );
    });

    it("returns 404 when the booking is not found or not owned by the user", async () => {
      (cancelBooking as jest.Mock).mockRejectedValue(
        new BookingNotFoundError()
      );

      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(404);
    });

    it("rejects already cancelled bookings", async () => {
      (cancelBooking as jest.Mock).mockRejectedValue(
        new BookingAlreadyCancelledError()
      );

      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(409);
    });

    it("rejects cancellation after the event has started", async () => {
      (cancelBooking as jest.Mock).mockRejectedValue(
        new EventAlreadyStartedError()
      );

      const response = await request(app)
        .delete(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(409);
    });
  });
});
