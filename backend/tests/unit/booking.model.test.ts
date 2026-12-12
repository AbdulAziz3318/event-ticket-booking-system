import mongoose from "mongoose";
import Booking from "../../src/models/Booking";

describe("Booking Model", () => {
  const validBooking = {
    user: new mongoose.Types.ObjectId(),
    event: new mongoose.Types.ObjectId(),
    tickets: 2,
    totalPrice: 1000
  };

  it("should create a valid booking", async () => {
    const booking = new Booking(validBooking);

    await expect(booking.validate()).resolves.toBeUndefined();
  });

  it("should require a user", async () => {
    const booking = new Booking({
      ...validBooking,
      user: undefined
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should require an event", async () => {
    const booking = new Booking({
      ...validBooking,
      event: undefined
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject zero or negative ticket quantities", async () => {
    for (const tickets of [0, -1]) {
      const booking = new Booking({
        ...validBooking,
        tickets
      });

      await expect(booking.validate()).rejects.toThrow();
    }
  });

  it("should reject non-integer ticket quantities", async () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 1.5
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject negative total prices", async () => {
    const booking = new Booking({
      ...validBooking,
      totalPrice: -100
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should default booking status to CONFIRMED", () => {
    const booking = new Booking(validBooking);

    expect(booking.status).toBe("CONFIRMED");
  });

  it("should default booking date", () => {
    const booking = new Booking(validBooking);

    expect(booking.bookingDate).toBeInstanceOf(Date);
  });

  it("should reject invalid booking statuses", async () => {
    const booking = new Booking({
      ...validBooking,
      status: "PENDING"
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should include timestamps", () => {
    const booking = new Booking(validBooking);

    expect(booking.schema.options.timestamps).toBe(true);
  });
});