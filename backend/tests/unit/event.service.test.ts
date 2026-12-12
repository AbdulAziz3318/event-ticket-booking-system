import Event from "../../src/models/Event";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  EventCodeConflictError,
  EventNotFoundError,
  InvalidEventIdError,
  EventSeatReductionError
} from "../../src/services/event.service";

jest.mock("../../src/models/Event", () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn()
  }
}));

const eventId = "507f1f77bcf86cd799439011";
const newEvent = {
  title: "Summer Music Festival",
  description: "An outdoor music event",
  eventCode: "SUMMER-2027",
  category: "Music",
  venue: "Central Park",
  city: "New York",
  eventDate: new Date("2027-07-12T00:00:00.000Z"),
  startTime: "18:00",
  endTime: "23:00",
  ticketPrice: 45,
  totalSeats: 500
};

describe("Event service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates an event with every seat initially available", async () => {
    (Event.create as jest.Mock).mockResolvedValue({ ...newEvent, availableSeats: 500 });

    await createEvent(newEvent);

    expect(Event.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: "SUMMER-2027",
        totalSeats: 500,
        availableSeats: 500
      })
    );
  });

  it("maps duplicate event codes to a conflict error", async () => {
    (Event.create as jest.Mock).mockRejectedValue(
      Object.assign(new Error("duplicate"), { code: 11000 })
    );

    await expect(createEvent(newEvent)).rejects.toBeInstanceOf(
      EventCodeConflictError
    );
  });

  it("returns all events", async () => {
    const events = [{ _id: eventId }];
    (Event.find as jest.Mock).mockResolvedValue(events);

    await expect(getAllEvents()).resolves.toBe(events);
  });

  it("rejects malformed IDs before querying", async () => {
    await expect(getEventById("not-an-id")).rejects.toBeInstanceOf(
      InvalidEventIdError
    );
    expect(Event.findById).not.toHaveBeenCalled();
  });

  it("reports when an event does not exist", async () => {
    (Event.findById as jest.Mock).mockResolvedValue(null);

    await expect(getEventById(eventId)).rejects.toBeInstanceOf(
      EventNotFoundError
    );
  });

  it("preserves booked seats when increasing total capacity", async () => {
    const existing = {
      totalSeats: 100,
      availableSeats: 70,
      startTime: "18:00",
      endTime: "23:00",
      save: jest.fn().mockResolvedValue(undefined)
    };
    (Event.findById as jest.Mock).mockResolvedValue(existing);

    await updateEvent(eventId, { totalSeats: 120 });

    expect(existing.availableSeats).toBe(90);
    expect(existing.totalSeats).toBe(120);
    expect(existing.save).toHaveBeenCalled();
  });

  it("does not allow total capacity below already booked seats", async () => {
    (Event.findById as jest.Mock).mockResolvedValue({
      totalSeats: 100,
      availableSeats: 60,
      startTime: "18:00",
      endTime: "23:00",
      save: jest.fn()
    });

    await expect(
      updateEvent(eventId, { totalSeats: 39 })
    ).rejects.toBeInstanceOf(EventSeatReductionError);
  });

  it("does not allow an update to create an invalid time range", async () => {
    (Event.findById as jest.Mock).mockResolvedValue({
      totalSeats: 100,
      availableSeats: 60,
      startTime: "18:00",
      endTime: "23:00",
      save: jest.fn()
    });

    await expect(
      updateEvent(eventId, { startTime: "23:30" })
    ).rejects.toThrow("End time must be later than start time");
  });

  it("deletes an existing event and reports a missing event", async () => {
    (Event.findByIdAndDelete as jest.Mock).mockResolvedValue({ _id: eventId });
    await expect(deleteEvent(eventId)).resolves.toBeUndefined();

    (Event.findByIdAndDelete as jest.Mock).mockResolvedValue(null);
    await expect(deleteEvent(eventId)).rejects.toBeInstanceOf(
      EventNotFoundError
    );
  });
});
