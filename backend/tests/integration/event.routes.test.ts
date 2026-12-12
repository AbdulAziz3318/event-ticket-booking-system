import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app";
import {
  createEvent,
  deleteEvent,
  EventCodeConflictError,
  EventNotFoundError,
  discoverEvents,
  getEventById,
  InvalidEventIdError,
  updateEvent
} from "../../src/services/event.service";

jest.mock("../../src/services/event.service", () => {
  const actual = jest.requireActual("../../src/services/event.service");

  return {
    ...actual,
    createEvent: jest.fn(),
    deleteEvent: jest.fn(),
    discoverEvents: jest.fn(),
    getAllEvents: jest.fn(),
    getEventById: jest.fn(),
    updateEvent: jest.fn()
  };
});

const secret = "event_route_test_secret";
const adminToken = jwt.sign(
  { userId: "admin123", role: "ADMIN" },
  secret,
  { expiresIn: "1h" }
);
const userToken = jwt.sign(
  { userId: "user123", role: "USER" },
  secret,
  { expiresIn: "1h" }
);
const eventId = "507f1f77bcf86cd799439011";
const validEvent = {
  title: "Summer Music Festival",
  description: "An outdoor music event",
  eventCode: "SUMMER-2027",
  category: "Music",
  venue: "Central Park",
  city: "New York",
  eventDate: "2027-07-12",
  startTime: "18:00",
  endTime: "23:00",
  ticketPrice: 45,
  totalSeats: 500
};

beforeAll(() => {
  process.env.JWT_SECRET = secret;
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Event routes", () => {
  it("allows public users to list and view events", async () => {
(discoverEvents as jest.Mock).mockResolvedValue({
  events: [{ _id: eventId }],
  pagination: {
    total: 1,
    currentPage: 1,
    limit: 10,
    totalPages: 1
  }
});    (getEventById as jest.Mock).mockResolvedValue({ _id: eventId });

    const listResponse = await request(app).get("/api/events");
    const detailResponse = await request(app).get(`/api/events/${eventId}`);

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data).toHaveLength(1);
    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data._id).toBe(eventId);
  });

  it("requires an ADMIN to create, update, and delete events", async () => {
    const paths = [
      request(app).post("/api/events").send(validEvent),
      request(app).put(`/api/events/${eventId}`).send({ title: "Updated" }),
      request(app).delete(`/api/events/${eventId}`)
    ];

    for (const response of await Promise.all(paths)) {
      expect(response.status).toBe(401);
    }

    const userResponses = await Promise.all([
      request(app).post("/api/events").set("Authorization", `Bearer ${userToken}`).send(validEvent),
      request(app).put(`/api/events/${eventId}`).set("Authorization", `Bearer ${userToken}`).send({ title: "Updated" }),
      request(app).delete(`/api/events/${eventId}`).set("Authorization", `Bearer ${userToken}`)
    ]);

    for (const response of userResponses) {
      expect(response.status).toBe(403);
    }

    expect(createEvent).not.toHaveBeenCalled();
    expect(updateEvent).not.toHaveBeenCalled();
    expect(deleteEvent).not.toHaveBeenCalled();
  });

  it("allows an ADMIN to create, update, and delete events", async () => {
    (createEvent as jest.Mock).mockResolvedValue({ _id: eventId });
    (updateEvent as jest.Mock).mockResolvedValue({ _id: eventId });
    (deleteEvent as jest.Mock).mockResolvedValue(undefined);

    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);
    const updated = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Updated festival" });
    const deleted = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(created.status).toBe(201);
    expect(updated.status).toBe(200);
    expect(deleted.status).toBe(200);
  });

  it("validates create payloads and maps duplicate codes", async () => {
    const invalid = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...validEvent, ticketPrice: 0 });
    expect(invalid.status).toBe(400);

    (createEvent as jest.Mock).mockRejectedValue(new EventCodeConflictError());
    const duplicate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);
    expect(duplicate.status).toBe(409);
  });

  it("maps malformed IDs and missing events", async () => {
    (getEventById as jest.Mock).mockRejectedValue(new InvalidEventIdError());
    expect((await request(app).get("/api/events/bad-id")).status).toBe(400);

    (getEventById as jest.Mock).mockRejectedValue(new EventNotFoundError());
    expect((await request(app).get(`/api/events/${eventId}`)).status).toBe(404);
  });
});
