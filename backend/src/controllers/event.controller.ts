import { Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import {
  createEventSchema,
  updateEventSchema
} from "../validators/event.validator";
import {
  createEvent as createEventService,
  deleteEvent as deleteEventService,
  EventCodeConflictError,
  EventNotFoundError,
  EventSeatReductionError,
  getEventById as getEventByIdService,
  InvalidEventIdError,
  updateEvent as updateEventService,
  discoverEvents,
} from "../services/event.service";

const getEventId = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

const handleEventError = (error: unknown, res: Response) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      issues: error.issues
    });
  }

  if (error instanceof InvalidEventIdError) {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (error instanceof EventNotFoundError) {
    return res.status(404).json({ success: false, message: error.message });
  }

  if (
    error instanceof EventCodeConflictError ||
    error instanceof EventSeatReductionError
  ) {
    return res.status(409).json({ success: false, message: error.message });
  }

  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      error: error.message
    });
  }

  console.error("Event request error:", error);
  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};

export const createEvent = async (req: Request, res: Response) => {
  try {
    const input = createEventSchema.parse(req.body);
    const event = await createEventService(input);

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event
    });
  } catch (error) {
    return handleEventError(error, res);
  }
};

export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await discoverEvents({
      search: typeof req.query.search === "string"
        ? req.query.search : undefined,

      category: typeof req.query.category === "string"
        ? req.query.category : undefined,

      city: typeof req.query.city === "string"
        ? req.query.city : undefined,

      fromDate: typeof req.query.fromDate === "string"
        ? req.query.fromDate : undefined,

      toDate: typeof req.query.toDate === "string"
        ? req.query.toDate : undefined,

      page: req.query.page === undefined
        ? undefined : Number(req.query.page),

      limit: req.query.limit === undefined
        ? undefined : Number(req.query.limit)
    });

    return res.status(200).json({
      success: true,
      data: result.events,
      pagination: result.pagination
    });
  } catch (error) {
    if (
      error instanceof Error &&
      [
        "Page must be a positive integer",
        "Limit must be between 1 and 100",
        "Invalid fromDate",
        "Invalid toDate",
        "fromDate cannot be later than toDate"
      ].includes(error.message)
    ) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return handleEventError(error, res);
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const event = await getEventByIdService(getEventId(req));

    return res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    return handleEventError(error, res);
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const updates = updateEventSchema.parse(req.body);
    const event = await updateEventService(getEventId(req), updates);

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event
    });
  } catch (error) {
    return handleEventError(error, res);
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    await deleteEventService(getEventId(req));

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully"
    });
  } catch (error) {
    return handleEventError(error, res);
  }
};
