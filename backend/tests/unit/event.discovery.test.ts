
import Event from "../../src/models/Event";
import {
  discoverEvents
} from "../../src/services/event.service";

jest.mock("../../src/models/Event", () => ({
  __esModule: true,
  default: {
    find: jest.fn(),
    countDocuments: jest.fn()
  }
}));

describe("Event discovery service", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (Event.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([])
    });

    (Event.countDocuments as jest.Mock).mockResolvedValue(0);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns upcoming events by default", async () => {
    await discoverEvents({});

    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        eventDate: expect.any(Object)
      })
    );
  });

  it("includes events dated today even after midnight", async () => {
    jest.useFakeTimers().setSystemTime(
      new Date("2027-07-12T15:00:00.000Z")
    );

    await discoverEvents({});

    const filter = (Event.find as jest.Mock).mock.calls[0][0];
    expect(filter.eventDate.$gte).toEqual(
      new Date("2027-07-12T00:00:00.000Z")
    );
  });

  it("searches across event title, description, venue and city", async () => {
    await discoverEvents({ search: "music" });

    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        $or: expect.arrayContaining([
          { title: expect.objectContaining({ $regex: "music" }) },
          { description: expect.objectContaining({ $regex: "music" }) },
          { venue: expect.objectContaining({ $regex: "music" }) },
          { city: expect.objectContaining({ $regex: "music" }) }
        ])
      })
    );
  });

  it("filters by category and city", async () => {
    await discoverEvents({
      category: "Technology",
      city: "Chennai"
    });

    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        category: expect.any(Object),
        city: expect.any(Object)
      })
    );
  });

  it("filters events using a date range", async () => {
    await discoverEvents({
      fromDate: "2027-01-01",
      toDate: "2027-12-31"
    });

    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        eventDate: expect.objectContaining({
          $gte: expect.any(Date),
          $lte: expect.any(Date)
        })
      })
    );
  });

  it("returns pagination metadata", async () => {
    (Event.countDocuments as jest.Mock).mockResolvedValue(25);

    const result = await discoverEvents({
      page: 2,
      limit: 10
    });

    expect(result.pagination).toEqual({
      total: 25,
      currentPage: 2,
      limit: 10,
      totalPages: 3
    });
  });

  it("uses the requested page and limit for database pagination", async () => {
    await discoverEvents({
      page: 2,
      limit: 10
    });

    const query = (Event.find as jest.Mock).mock.results[0].value;

    expect(query.skip).toHaveBeenCalledWith(10);
    expect(query.limit).toHaveBeenCalledWith(10);
  });

  it("rejects invalid pagination values", async () => {
    await expect(
      discoverEvents({ page: 0 })
    ).rejects.toThrow();

    await expect(
      discoverEvents({ limit: 101 })
    ).rejects.toThrow();
  });

  it("rejects invalid date filters", async () => {
    await expect(
      discoverEvents({ fromDate: "invalid-date" })
    ).rejects.toThrow();
  });

  it("rejects a date range where fromDate is later than toDate", async () => {
    await expect(
      discoverEvents({
        fromDate: "2027-12-31",
        toDate: "2027-01-01"
      })
    ).rejects.toThrow();
  });
});
