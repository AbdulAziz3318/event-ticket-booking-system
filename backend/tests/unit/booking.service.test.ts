import mongoose from "mongoose";
import Event from "../../src/models/Event";
import Booking from "../../src/models/Booking";
import { createBooking } from "../../src/services/booking.service";

jest.mock("../../src/models/Event", () => ({
  __esModule: true,
  default: {
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateOne: jest.fn()
  }
}));

jest.mock("../../src/models/Booking", () => ({
  __esModule: true,
  default: {
    create: jest.fn()
  }
}));

describe("Booking Service", () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const eventId = new mongoose.Types.ObjectId().toString();

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 10);

  const mockEvent = {
    _id: eventId,
    title: "Tech Conference",
    eventDate: futureDate,
    startTime: "10:00",
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 20
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);

    (Event.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...mockEvent,
      availableSeats: 18
    });

    (Booking.create as jest.Mock).mockResolvedValue({
      _id: "booking123",
      user: userId,
      event: eventId,
      tickets: 2,
      totalPrice: 1000,
      status: "CONFIRMED"
    });
  });

  it("should create a booking successfully", async () => {
    const booking = await createBooking(userId, eventId, 2);

    expect(booking).toBeDefined();
    expect(Booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000
      })
    );
  });

  it("should calculate the total price correctly", async () => {
    await createBooking(userId, eventId, 3);

    expect(Booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        totalPrice: 1500
      })
    );
  });

  it("should reject zero ticket quantity", async () => {
    await expect(
      createBooking(userId, eventId, 0)
    ).rejects.toThrow("Ticket quantity must be a positive integer");
  });

  it("should reject negative ticket quantity", async () => {
    await expect(
      createBooking(userId, eventId, -2)
    ).rejects.toThrow("Ticket quantity must be a positive integer");
  });

  it("should reject decimal ticket quantity", async () => {
    await expect(
      createBooking(userId, eventId, 1.5)
    ).rejects.toThrow("Ticket quantity must be a positive integer");
  });

  it("should reject an invalid event ID", async () => {
    await expect(
      createBooking(userId, "invalid-id", 2)
    ).rejects.toThrow("Invalid event ID");
  });

  it("should reject a non-existent event", async () => {
    (Event.findById as jest.Mock).mockResolvedValue(null);

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Event not found");
  });

  it("should reject booking for a past event", async () => {
    (Event.findById as jest.Mock).mockResolvedValue({
      ...mockEvent,
      eventDate: new Date("2020-01-01T00:00:00.000Z")
    });

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Cannot book tickets for a past event");
  });

  it("should reject booking when seats are unavailable", async () => {
    (Event.findOneAndUpdate as jest.Mock).mockResolvedValue(null);

    await expect(
      createBooking(userId, eventId, 25)
    ).rejects.toThrow("Not enough tickets available");
  });

  it("should reserve seats using an atomic conditional update", async () => {
    await createBooking(userId, eventId, 2);

    expect(Event.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: eventId,
        availableSeats: { $gte: 2 }
      }),
      { $inc: { availableSeats: -2 } },
      { new: true }
    );
  });

  it("should restore seats if booking creation fails", async () => {
    (Booking.create as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Database error");

    expect(Event.updateOne).toHaveBeenCalledWith(
      { _id: eventId },
      { $inc: { availableSeats: 2 } }
    );
  });
});