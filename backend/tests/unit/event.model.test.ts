import Event from "../../src/models/Event";

const validEvent = {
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
  totalSeats: 500,
  availableSeats: 400,
  image: "https://example.com/event.jpg"
};

describe("Event model", () => {
  it("accepts a valid event", async () => {
    await expect(new Event(validEvent).validate()).resolves.toBeUndefined();
  });

  it("requires the event's core fields", async () => {
    const event = new Event({});

    await expect(event.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({
        title: expect.anything(),
        description: expect.anything(),
        eventCode: expect.anything(),
        category: expect.anything(),
        venue: expect.anything(),
        city: expect.anything(),
        eventDate: expect.anything(),
        startTime: expect.anything(),
        endTime: expect.anything(),
        ticketPrice: expect.anything(),
        totalSeats: expect.anything()
      })
    });
  });

  it("requires a unique event code", () => {
    expect(Event.schema.path("eventCode").options.unique).toBe(true);
  });

  it.each([
    [{ ticketPrice: 0 }],
    [{ ticketPrice: -1 }],
    [{ totalSeats: 0 }],
    [{ totalSeats: 1.5 }],
    [{ availableSeats: -1 }],
    [{ availableSeats: 501 }],
    [{ startTime: "25:00" }],
    [{ endTime: "17:59" }],
    [{ eventDate: "not-a-date" }]
  ])("rejects invalid event values: %o", async (changes) => {
    const event = new Event({ ...validEvent, ...changes });

    await expect(event.validate()).rejects.toThrow();
  });
});
