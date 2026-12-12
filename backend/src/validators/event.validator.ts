import { z } from "zod";

const timeSchema = z.string().regex(
  /^(?:[01]\d|2[0-3]):[0-5]\d$/,
  "Time must use 24-hour HH:mm format"
);

const eventDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Event date must use YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Event date must be a valid calendar date")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

const sharedEventFields = {
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1),
  eventCode: z.string().trim().min(1).max(40).transform((value) => value.toUpperCase()),
  category: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  city: z.string().trim().min(1),
  eventDate: eventDateSchema,
  startTime: timeSchema,
  endTime: timeSchema,
  ticketPrice: z.number().positive(),
  totalSeats: z.number().int().positive(),
  image: z.string().trim().optional()
};

const validateTimeRange = (
  startTime: string | undefined,
  endTime: string | undefined,
  ctx: z.RefinementCtx
) => {
  if (startTime && endTime && endTime <= startTime) {
    ctx.addIssue({
      code: "custom",
      path: ["endTime"],
      message: "End time must be later than start time"
    });
  }
};

export const createEventSchema = z
  .object({
    ...sharedEventFields,
    availableSeats: z.number().int().nonnegative().optional()
  })
  .strict()
  .superRefine((event, ctx) => {
    validateTimeRange(event.startTime, event.endTime, ctx);

    if (
      event.availableSeats !== undefined &&
      event.availableSeats > event.totalSeats
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["availableSeats"],
        message: "Available seats cannot exceed total seats"
      });
    }
  });

export const updateEventSchema = z
  .object(sharedEventFields)
  .partial()
  .strict()
  .superRefine((event, ctx) => {
    if (Object.keys(event).length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "At least one event field must be provided"
      });
    }

    validateTimeRange(event.startTime, event.endTime, ctx);
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
