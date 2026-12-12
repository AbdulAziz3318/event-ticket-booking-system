
import mongoose from "mongoose";
import Booking from "../../src/models/Booking";
import Event from "../../src/models/Event";
import { cancelBooking } from "../../src/services/booking.service";

jest.mock("../../src/models/Booking", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateOne: jest.fn()
  }
}));

jest.mock("../../src/models/Event", () => ({
  __esModule: true,
  default: {
    updateOne: jest.fn()
  }
}));

describe("Booking Cancellation Service", () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const bookingId = new mongoose.Types.ObjectId().toString();
  const eventId = new mongoose.Types.ObjectId().toString();

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 10);

  const mockBooking = {
    _id: bookingId,
    user: userId,
    event: {
      _id: eventId,
      eventDate: futureDate,
      startTime: "10:00"
    },
    tickets: 2,
    totalPrice: 1000,
    status: "CONFIRMED"
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (Booking.findOne as jest.Mock).mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockBooking)
    });

    (Booking.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...mockBooking,
      status: "CANCELLED"
    });

    (Event.updateOne as jest.Mock).mockResolvedValue({
      acknowledged: true,
      modifiedCount: 1
    });

    (Booking.updateOne as jest.Mock).mockResolvedValue({
      acknowledged: true,
      modifiedCount: 1
    });
  });

  it("should cancel a booking successfully", async () => {
    const result = await cancelBooking(userId, bookingId);

    expect(result.status).toBe("CANCELLED");
  });

  it("should reject an invalid booking ID", async () => {
    await expect(
      cancelBooking(userId, "invalid-id")
    ).rejects.toThrow("Invalid booking ID");
  });

  it("should reject an invalid user ID", async () => {
    await expect(
      cancelBooking("invalid-user", bookingId)
    ).rejects.toThrow("Invalid user ID");
  });

  it("should reject a booking that does not belong to the user", async () => {
    (Booking.findOne as jest.Mock).mockReturnValue({
      populate: jest.fn().mockResolvedValue(null)
    });

    await expect(
      cancelBooking(userId, bookingId)
    ).rejects.toThrow("Booking not found");
  });

  it("should reject an already cancelled booking", async () => {
    (Booking.findOne as jest.Mock).mockReturnValue({
      populate: jest.fn().mockResolvedValue({
        ...mockBooking,
        status: "CANCELLED"
      })
    });

    await expect(
      cancelBooking(userId, bookingId)
    ).rejects.toThrow("Booking has already been cancelled");
  });

  it("should reject cancellation after the event starts", async () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 2);

    (Booking.findOne as jest.Mock).mockReturnValue({
      populate: jest.fn().mockResolvedValue({
        ...mockBooking,
        event: {
          ...mockBooking.event,
          eventDate: pastDate
        }
      })
    });

    await expect(
      cancelBooking(userId, bookingId)
    ).rejects.toThrow(
      "Cannot cancel booking after the event has started"
    );
  });

  it("should atomically change booking status before restoring seats", async () => {
    await cancelBooking(userId, bookingId);

    expect(Booking.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: bookingId,
        user: userId,
        status: "CONFIRMED"
      },
      {
        $set: { status: "CANCELLED" }
      },
      { new: true }
    );

    expect(Event.updateOne).toHaveBeenCalledWith(
      { _id: eventId },
      { $inc: { availableSeats: 2 } }
    );
  });

  it("should reject a concurrent cancellation if the booking is no longer confirmed", async () => {
    (Booking.findOneAndUpdate as jest.Mock).mockResolvedValue(null);

    await expect(
      cancelBooking(userId, bookingId)
    ).rejects.toThrow("Booking has already been cancelled");
  });
});
