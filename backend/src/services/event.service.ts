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


export interface DiscoverEventsInput {
  search?: string;
  category?: string;
  city?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const discoverEvents = async (input: DiscoverEventsInput) => {
  const page = input.page ?? 1;
  const limit = input.limit ?? 10;

  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a positive integer");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Limit must be between 1 and 100");
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const filter: Record<string, any> = {
    eventDate: { $gte: today }
  };

  if (input.search?.trim()) {
    const searchRegex = escapeRegex(input.search.trim());

    filter.$or = [
      { title: { $regex: searchRegex, $options: "i" } },
      { description: { $regex: searchRegex, $options: "i" } },
      { venue: { $regex: searchRegex, $options: "i" } },
      { city: { $regex: searchRegex, $options: "i" } }
    ];
  }

  if (input.category?.trim()) {
    filter.category = {
      $regex: `^${escapeRegex(input.category.trim())}$`,
      $options: "i"
    };
  }

  if (input.city?.trim()) {
    filter.city = {
      $regex: `^${escapeRegex(input.city.trim())}$`,
      $options: "i"
    };
  }

  if (input.fromDate) {
    const fromDate = new Date(input.fromDate);

    if (
      Number.isNaN(fromDate.getTime()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(input.fromDate)
    ) {
      throw new Error("Invalid fromDate");
    }

    filter.eventDate.$gte =
      fromDate > today ? fromDate : today;
  }

  if (input.toDate) {
    const toDate = new Date(input.toDate);

    if (
      Number.isNaN(toDate.getTime()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(input.toDate)
    ) {
      throw new Error("Invalid toDate");
    }

    toDate.setUTCHours(23, 59, 59, 999);

    filter.eventDate.$lte = toDate;
  }

  if (
    filter.eventDate.$lte &&
    filter.eventDate.$gte > filter.eventDate.$lte
  ) {
    throw new Error("fromDate cannot be later than toDate");
  }

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ eventDate: 1 })
      .skip(skip)
      .limit(limit),

    Event.countDocuments(filter)
  ]);

  return {
    events,
    pagination: {
      total,
      currentPage: page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};