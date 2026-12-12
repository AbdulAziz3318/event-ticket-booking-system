import { z } from "zod";

export const createBookingSchema = z.object({
  eventId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid event ID"),
  tickets: z.number().int().positive("Ticket quantity must be a positive integer")
});