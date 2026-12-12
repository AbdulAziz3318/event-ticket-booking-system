
import mongoose from "mongoose";
import Event from "../models/Event";
import Booking from "../models/Booking";

export class InvalidBookingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBookingError";
  }
}



export class BookingEventNotFoundError extends Error {
  constructor() {
    super("Event not found");
    this.name = "BookingEventNotFoundError";
  }
}

export class PastEventBookingError extends Error {
  constructor() {
    super("Cannot book tickets for a past event");
    this.name = "PastEventBookingError";
  }
}

export class InsufficientSeatsError extends Error {
  constructor() {
    super("Not enough tickets available");
    this.name = "InsufficientSeatsError";
  }
}

export class BookingNotFoundError extends Error {
  constructor() {
    super("Booking not found");
    this.name = "BookingNotFoundError";
  }
}

export class BookingAlreadyCancelledError extends Error {
  constructor() {
    super("Booking has already been cancelled");
    this.name = "BookingAlreadyCancelledError";
  }
}

export class EventAlreadyStartedError extends Error {
  constructor() {
    super("Cannot cancel booking after the event has started");
    this.name = "EventAlreadyStartedError";
  }
}

export const createBooking = async (
  userId: string,
  eventId: string,
  tickets: number
) => {
  if (!Number.isInteger(tickets) || tickets <= 0) {
    throw new InvalidBookingError(
      "Ticket quantity must be a positive integer"
    );
  }

  if (!mongoose.isObjectIdOrHexString(userId)) {
    throw new InvalidBookingError("Invalid user ID");
  }

  if (!mongoose.isObjectIdOrHexString(eventId)) {
    throw new InvalidBookingError("Invalid event ID");
  }

  const event = await Event.findById(eventId);

  if (!event) {
    throw new BookingEventNotFoundError();
  }

  // Compare the complete event date and start time.
  const eventStart = new Date(event.eventDate);
  const [hours, minutes] = event.startTime.split(":").map(Number);

  eventStart.setHours(hours, minutes, 0, 0);

  if (eventStart <= new Date()) {
    throw new PastEventBookingError();
  }

  // Atomically reserve seats to prevent overselling.
  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      availableSeats: { $gte: tickets },
      eventDate: event.eventDate
    },
    {
      $inc: { availableSeats: -tickets }
    },
    {
      new: true
    }
  );

  if (!reservedEvent) {
    throw new InsufficientSeatsError();
  }

  try {
    const totalPrice = event.ticketPrice * tickets;

    const booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets,
      totalPrice,
      bookingDate: new Date(),
      status: "CONFIRMED"
    });

    return booking;
  } catch (error) {
    // Restore inventory if saving the booking fails.
    await Event.updateOne(
      { _id: eventId },
      { $inc: { availableSeats: tickets } }
    );

    throw error;
  }
};

export const getMyBookings = async (userId: string) => {
  if (!mongoose.isObjectIdOrHexString(userId)) {
    throw new InvalidBookingError("Invalid user ID");
  }

  return Booking.find({ user: userId })
    .populate("event")
    .sort({ bookingDate: -1 });
};

export const cancelBooking = async (
  userId: string,
  bookingId: string
) => {
  if (!mongoose.isObjectIdOrHexString(userId)) {
    throw new InvalidBookingError("Invalid user ID");
  }

  if (!mongoose.isObjectIdOrHexString(bookingId)) {
    throw new InvalidBookingError("Invalid booking ID");
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    user: userId
  }).populate("event");

  if (!booking) {
    throw new BookingNotFoundError();
  }

  if (booking.status === "CANCELLED") {
    throw new BookingAlreadyCancelledError();
  }

  const event = booking.event as any;

  if (!event) {
    throw new BookingNotFoundError();
  }

  const eventStart = new Date(event.eventDate);
  const [hours, minutes] = event.startTime.split(":").map(Number);

  eventStart.setHours(hours, minutes, 0, 0);

  if (eventStart <= new Date()) {
    throw new EventAlreadyStartedError();
  }

  // Atomic status change prevents duplicate seat restoration.
  const cancelledBooking = await Booking.findOneAndUpdate(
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

  if (!cancelledBooking) {
    throw new BookingAlreadyCancelledError();
  }

  try {
    const inventoryUpdate = await Event.updateOne(
      { _id: event._id },
      { $inc: { availableSeats: booking.tickets } }
    );

    if (inventoryUpdate.modifiedCount !== 1) {
      throw new Error("Unable to restore event seats");
    }
  } catch (error) {
    // Revert cancellation if inventory restoration fails.
    await Booking.updateOne(
      { _id: bookingId, status: "CANCELLED" },
      { $set: { status: "CONFIRMED" } }
    );

    throw error;
  }

  return cancelledBooking;
};