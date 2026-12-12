import { Response } from "express";
import { ZodError } from "zod";
import { AuthRequest } from "../middleware/authenticate";
import { createBookingSchema } from "../validators/booking.validator";

import {
  createBooking as createBookingService,
  getMyBookings as getMyBookingsService,
  InvalidBookingError,
  BookingEventNotFoundError,
  PastEventBookingError,
  InsufficientSeatsError,
  BookingNotFoundError,
BookingAlreadyCancelledError,
EventAlreadyStartedError,
cancelBooking as cancelBookingService
} from "../services/booking.service";

const handleBookingError = (error: unknown, res: Response) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking details",
      errors: error.issues
    });
  }

  if (error instanceof InvalidBookingError) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error instanceof BookingEventNotFoundError) {
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }

  if (
    error instanceof PastEventBookingError ||
    error instanceof InsufficientSeatsError
  ) {
    return res.status(409).json({
      success: false,
      message: error.message
    });
  }

  if (error instanceof BookingNotFoundError) {
  return res.status(404).json({
    success: false,
    message: error.message
  });
}

if (
  error instanceof BookingAlreadyCancelledError ||
  error instanceof EventAlreadyStartedError
) {
  return res.status(409).json({
    success: false,
    message: error.message
  });
}

  console.error("Booking error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};

export const createBooking = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const validatedData = createBookingSchema.parse(req.body);

    const booking = await createBookingService(
      req.user!.userId,
      validatedData.eventId,
      validatedData.tickets
    );

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking
    });
  } catch (error) {
    return handleBookingError(error, res);
  }
};

export const getMyBookings = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const bookings = await getMyBookingsService(req.user!.userId);

    return res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    return handleBookingError(error, res);
  }
};

export const cancelBooking = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const bookingId = req.params.bookingId;

    if (!bookingId || Array.isArray(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const booking = await cancelBookingService(
      req.user!.userId,
      bookingId
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking
    });
  } catch (error) {
    return handleBookingError(error, res);
  }
};