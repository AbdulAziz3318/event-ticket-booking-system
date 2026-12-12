import mongoose from "mongoose";
import Event from "../models/Event";
import {
  CreateEventInput,
  UpdateEventInput
} from "../validators/event.validator";

export class InvalidEventIdError extends Error {
  constructor() {
    super("Invalid event ID");
    this.name = "InvalidEventIdError";
  }
}

export class EventNotFoundError extends Error {
  constructor() {
    super("Event not found");
    this.name = "EventNotFoundError";
  }
}

export class EventCodeConflictError extends Error {
  constructor() {
    super("An event with this event code already exists");
    this.name = "EventCodeConflictError";
  }
}

export class EventSeatReductionError extends Error {
  constructor() {
    super("Total seats cannot be less than the number of booked seats");
    this.name = "EventSeatReductionError";
  }
}

const assertValidId = (id: string) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new InvalidEventIdError();
  }
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000;

const mapDuplicateCodeError = (error: unknown): never => {
  if (isDuplicateKeyError(error)) {
    throw new EventCodeConflictError();
  }
  throw error;
};

export const createEvent = async (input: CreateEventInput) => {
  try {
    return await Event.create({
      ...input,
      eventCode: input.eventCode.trim().toUpperCase(),
      availableSeats: input.availableSeats ?? input.totalSeats,
      image: input.image ?? ""
    });
  } catch (error) {
    return mapDuplicateCodeError(error);
  }
};

export const getAllEvents = async () => Event.find();

export const getEventById = async (id: string) => {
  assertValidId(id);
  const event = await Event.findById(id);

  if (!event) {
    throw new EventNotFoundError();
  }

  return event;
};

const assertValidTimeRange = (startTime: string, endTime: string) => {
  if (endTime <= startTime) {
    throw new Error("End time must be later than start time");
  }
};

export const updateEvent = async (
  id: string,
  updates: UpdateEventInput
): Promise<InstanceType<typeof Event>> => {
  const event = await getEventById(id);
  const bookedSeats = event.totalSeats - event.availableSeats;
  const updatedTotalSeats = updates.totalSeats ?? event.totalSeats;

  if (updatedTotalSeats < bookedSeats) {
    throw new EventSeatReductionError();
  }

  const startTime = updates.startTime ?? event.startTime;
  const endTime = updates.endTime ?? event.endTime;
  assertValidTimeRange(startTime, endTime);

  Object.assign(event, updates);

  if (updates.totalSeats !== undefined) {
    event.availableSeats = updatedTotalSeats - bookedSeats;
  }

  try {
    return await event.save();
  } catch (error) {
    return mapDuplicateCodeError(error);
  }
};

export const deleteEvent = async (id: string) => {
  assertValidId(id);
  const event = await Event.findByIdAndDelete(id);

  if (!event) {
    throw new EventNotFoundError();
  }
};
