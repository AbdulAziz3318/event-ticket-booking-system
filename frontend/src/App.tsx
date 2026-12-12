
import { useEffect, useState, type FormEvent } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate
} from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Ticket,
  Trash2,
  Users,
  X
} from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import api from "./lib/api";
import type { Event, Booking, EventListResponse } from "./types";

const hasEventStarted = (event: Pick<Event, "eventDate" | "startTime">) => {
  const [hours, minutes] = event.startTime.split(":").map(Number);
  const start = new Date(event.eventDate);
  start.setHours(hours, minutes, 0, 0);
  return start.getTime() <= Date.now();
};

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark"><Ticket size={18} /></span>
        <span>EventHub</span>
      </Link>
      <nav>
        <NavLink to="/">Explore</NavLink>
        {user && <NavLink to="/bookings">My Bookings</NavLink>}
        {user?.role === "ADMIN" && <NavLink to="/admin">Dashboard</NavLink>}
      </nav>
      <div className="nav-actions">
        {user ? (
          <>
            <span className="welcome">Hello, {user.name.split(" ")[0]}</span>
            <button className="btn btn-outline" onClick={logout}>
              <LogOut size={16} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">Login</Link>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </>
        )}
      </div>
    </header>
  );
}

function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-icon"><Ticket size={26} /></div>
        <p className="eyebrow">EVENTHUB ACCOUNT</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">
          {mode === "login" ? "Sign in to discover and book events." : "Join us and find your next experience."}
        </p>

        {error && <div className="alert">{error}</div>}

        {mode === "register" && (
          <label>Full name
            <input value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={50} placeholder="Your name" />
          </label>
        )}

        <label>Email address
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" />
        </label>

        <label>Password
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={mode === "register" ? 8 : 1} placeholder="Enter your password" />
        </label>

        <button className="btn btn-primary full" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
        </button>

        <p className="auth-switch">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
          {" "}
          <Link to={mode === "login" ? "/register" : "/login"}>
            {mode === "login" ? "Register" : "Login"}
          </Link>
        </p>
      </form>
    </main>
  );
}

function EventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingEvent, setBookingEvent] = useState<Event | null>(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingError, setBookingError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const loadEvents = async (
    searchTerm = search,
    categoryFilter = category
  ) => {
    setLoading(true);
    try {
      const response = await api.get<EventListResponse>("/events", {
        params: {
          search: searchTerm.trim() || undefined,
          category: categoryFilter || undefined,
          page: 1,
          limit: 50
        }
      });
      if (!Array.isArray(response.data.data)) {
        setEvents([]);
        setError("The events API returned an invalid response.");
        return;
      }
      setEvents(response.data.data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load events. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const searchEvents = (e: FormEvent) => {
    e.preventDefault();
    loadEvents();
  };

  const openBooking = (event: Event) => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (hasEventStarted(event)) {
      return;
    }

    setBookingEvent(event);
    setTicketCount(1);
    setBookingError("");
    setBookingSuccess(false);
  };

  const closeBooking = () => {
    if (bookingLoading) return;
    setBookingEvent(null);
    setBookingError("");
  };

  const confirmBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!bookingEvent) return;
    setBookingError("");
    setBookingLoading(true);
    try {
      await api.post("/bookings", {
        eventId: bookingEvent._id,
        tickets: ticketCount
      });
      setBookingEvent(null);
      setBookingSuccess(true);
      await loadEvents();
    } catch (err: any) {
      setBookingError(
        err.response?.data?.message || "Booking failed. Please try again."
      );
      if (err.response?.status === 409) {
        await loadEvents();
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const categories = [...new Set(events.map((event) => event.category))].sort();

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">THE CITY IS YOURS TO EXPLORE</p>
          <h1>Make room for<br /><span>something memorable.</span></h1>
          <p>Find the experiences worth looking forward to. Discover local events and book your place in just a few clicks.</p>
          <div className="hero-actions">
            <a href="#events" className="btn btn-light">Explore events <ArrowRight size={16} /></a>
            <span className="hero-note"><Check size={15} /> Easy, secure booking</span>
          </div>
        </div>
        <div className="hero-decoration"><Ticket size={170} strokeWidth={1} /></div>
      </section>

      <section className="events-section" id="events">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CURATED FOR YOU</p>
            <h2>Find your next experience</h2>
            <p className="muted">A good plan starts with something happening.</p>
          </div>
          <span className="event-count">{events.length} {events.length === 1 ? "event" : "events"} to explore</span>
        </div>
        {bookingSuccess && (
          <div className="success-banner">
            <span><Check size={17} /> Your booking is confirmed. Your tickets are ready.</span>
            <Link to="/bookings">View my bookings <ArrowRight size={14} /></Link>
          </div>
        )}
        <div className="event-toolbar">
          <form className="search-box" onSubmit={searchEvents}>
            <Search size={18} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by event, venue or city"
              aria-label="Search events"
            />
            <button className="btn btn-primary" disabled={loading}>Search</button>
          </form>
          <select
            className="filter-select"
            value={category}
            onChange={e => {
              const nextCategory = e.target.value;
              setCategory(nextCategory);
              loadEvents(search, nextCategory);
            }}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
          <span className="event-count">{loading ? "Updating events…" : "Updated just now"}</span>
          <button
            type="button"
            className="btn btn-outline btn-icon"
            onClick={() => loadEvents()}
            disabled={loading}
            aria-label="Refresh events"
            title="Refresh events"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {error && (
          <div className="alert">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => loadEvents()}
            >
              Try again
            </button>
          </div>
        )}

        {loading && events.length === 0 ? <p className="center">Finding events for you…</p> :
          !error && events.length === 0 ? (
            <div className="empty">
              <CalendarDays size={28} />
              <h3>No events found</h3>
              <p>Try a different search or check back soon for new experiences.</p>
              {(search || category) && (
                <button className="btn btn-outline" onClick={() => { setSearch(""); setCategory(""); loadEvents("", ""); }}>
                  Clear filters
                </button>
              )}
            </div>
          ) :
          events.length > 0 &&
          <div className="event-grid">
            {events.map(event => {
              const eventStarted = hasEventStarted(event);
              return (
                <article className="event-card" key={event._id}>
                  <div className="event-image">
                    {event.image ? <img src={event.image} alt={event.title} /> : <div className="image-placeholder"><CalendarDays size={46} /></div>}
                    <span className="category-tag">{event.category}</span>
                  </div>
                  <div className="event-info">
                    <p className="event-date"><CalendarDays size={15} /> {new Date(event.eventDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}<span>·</span><Clock3 size={13} /> {event.startTime}</p>
                    <h3>{event.title}</h3>
                    <p className="muted event-description">{event.description}</p>
                    <p className="location"><MapPin size={15} /> {event.venue}, {event.city}</p>
                    <div className="event-footer">
                      <div><strong>₹{event.ticketPrice.toLocaleString("en-IN")}</strong><small>{event.availableSeats} seats left</small></div>
                      <button
                        className="btn btn-primary"
                        disabled={event.availableSeats < 1 || eventStarted}
                        onClick={() => openBooking(event)}
                      >
                        {eventStarted ? "Event started" : event.availableSeats < 1 ? "Sold out" : "Book tickets"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        }
      </section>
      {bookingEvent && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeBooking();
        }}>
          <form
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            onSubmit={confirmBooking}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">RESERVE YOUR PLACE</p>
                <h2 id="booking-title">Book your tickets</h2>
                <p>Choose how many tickets you need.</p>
              </div>
              <button type="button" className="icon-button" onClick={closeBooking} aria-label="Close booking dialog">
                <X size={18} />
              </button>
            </div>
            <div className="booking-summary">
              {bookingEvent.image
                ? <img src={bookingEvent.image} alt="" />
                : <div className="booking-summary-placeholder"><Ticket size={23} /></div>}
              <div>
                <strong>{bookingEvent.title}</strong>
                <span>{bookingEvent.venue}, {bookingEvent.city} · {bookingEvent.availableSeats} available</span>
              </div>
            </div>
            {bookingError && <div className="alert">{bookingError}</div>}
            <label className="field-label">
              Number of tickets
              <input
                type="number"
                min={1}
                max={bookingEvent.availableSeats}
                value={ticketCount}
                onChange={e => setTicketCount(Number(e.target.value))}
                required
              />
            </label>
            <div className="booking-total">
              <span>Total · ₹{bookingEvent.ticketPrice.toLocaleString("en-IN")} each</span>
              <strong>₹{(bookingEvent.ticketPrice * ticketCount).toLocaleString("en-IN")}</strong>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={closeBooking}>Not now</button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={bookingLoading || !Number.isInteger(ticketCount) || ticketCount < 1 || ticketCount > bookingEvent.availableSeats}
              >
                {bookingLoading ? "Confirming…" : "Confirm booking"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const response = await api.get("/bookings/my-bookings");
      setBookings(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const cancel = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await api.delete(`/bookings/${id}`);
      await load();
    } catch (err: any) {
      alert(err.response?.data?.message || "Cancellation failed.");
    }
  };

  return (
    <main className="dashboard">
      <p className="eyebrow">YOUR TICKETS</p>
      <h1>My Bookings</h1>
      <p className="muted">Manage your event reservations.</p>
      {loading && <p>Loading bookings...</p>}
      {error && <div className="alert">{error}</div>}
      {!loading && !error && bookings.length === 0 && (
        <div className="empty">You haven't booked any events yet. <Link to="/">Explore events</Link></div>
      )}
      <div className="booking-list">
        {bookings.map(booking => {
          const event = typeof booking.event === "object" ? booking.event : null;
          return (
            <article className="booking-card" key={booking._id}>
              <div className="booking-icon"><Ticket size={28} /></div>
              <div className="booking-details">
                <h3>{event?.title || "Event details unavailable"}</h3>
                <p>{event ? `${event.venue}, ${event.city}` : "Event information unavailable"}</p>
                <p>{booking.tickets} ticket(s) · {new Date(booking.bookingDate).toLocaleDateString("en-IN")}</p>
                <strong>₹{booking.totalPrice.toLocaleString("en-IN")}</strong>
              </div>
              <div className="booking-actions">
                <span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span>
                {booking.status === "CONFIRMED" && (
                  <button className="btn btn-danger-outline" onClick={() => cancel(booking._id)}>Cancel</button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

const emptyEvent = {
  title: "", description: "", eventCode: "", category: "",
  venue: "", city: "", eventDate: "", startTime: "10:00",
  endTime: "18:00", ticketPrice: "", totalSeats: "", image: ""
};

function AdminPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState({ ...emptyEvent });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [listLoading, setListLoading] = useState(true);

  const load = async () => {
    setListLoading(true);
    try {
      const response = await api.get<EventListResponse>("/events", {
        params: { page: 1, limit: 100 }
      });
      if (!Array.isArray(response.data.data)) {
        throw new Error("The events API returned an invalid response.");
      }
      setEvents(response.data.data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not load events.");
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateField = (field: keyof typeof emptyEvent, value: string) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      ...form,
      ticketPrice: Number(form.ticketPrice),
      totalSeats: Number(form.totalSeats)
    };

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
      } else {
        await api.post("/events", payload);
      }
      setNotice(editingId ? "Event details have been updated." : "Your event is live.");
      setForm({ ...emptyEvent });
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to save event. Check all fields.");
    } finally {
      setSaving(false);
    }
  };

  const edit = (event: Event) => {
    setEditingId(event._id);
    setForm({
      title: event.title,
      description: event.description,
      eventCode: event.eventCode,
      category: event.category,
      venue: event.venue,
      city: event.city,
      eventDate: new Date(event.eventDate).toISOString().slice(0, 10),
      startTime: event.startTime,
      endTime: event.endTime,
      ticketPrice: String(event.ticketPrice),
      totalSeats: String(event.totalSeats),
      image: event.image || ""
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this event?")) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/events/${id}`);
      setNotice("Event deleted.");
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not delete event.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ ...emptyEvent });
    setError("");
    setNotice("");
  };

  const bookedSeats = events.reduce(
    (total, event) => total + event.totalSeats - event.availableSeats,
    0
  );
  const seatsAvailable = events.reduce(
    (total, event) => total + event.availableSeats,
    0
  );
  const upcomingEvents = events.filter((event) => !hasEventStarted(event)).length;

  const fields: Array<{
    name: keyof typeof emptyEvent;
    label: string;
    type: string;
    required?: boolean;
    spanTwo?: boolean;
  }> = [
    { name: "title", label: "Event title", type: "text", required: true, spanTwo: true },
    { name: "eventCode", label: "Event code", type: "text", required: true },
    { name: "category", label: "Category", type: "text", required: true },
    { name: "venue", label: "Venue", type: "text", required: true },
    { name: "city", label: "City", type: "text", required: true },
    { name: "eventDate", label: "Event date", type: "date", required: true },
    { name: "startTime", label: "Starts at", type: "time", required: true },
    { name: "endTime", label: "Ends at", type: "time", required: true },
    { name: "ticketPrice", label: "Ticket price (₹)", type: "number", required: true },
    { name: "totalSeats", label: "Total capacity", type: "number", required: true },
    { name: "image", label: "Cover image URL", type: "url", spanTwo: true }
  ];

  return (
    <main className="dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">EVENT MANAGEMENT</p>
          <h1>Your events, at a glance.</h1>
          <p>Manage your listings and keep every detail in one place.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => document.getElementById("event-form")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          <Plus size={16} /> Create an event
        </button>
      </div>

      {error && <div className="alert">{error}</div>}
      {notice && <div className="notice"><Check size={16} /> {notice}</div>}

      <div className="admin-layout">
        <section className="admin-main">
          <div className="stats-grid">
            <article className="stat-card">
              <div><span>Total events</span><strong>{events.length}</strong></div>
              <div className="stat-icon"><CalendarDays size={17} /></div>
            </article>
            <article className="stat-card">
              <div><span>Tickets booked</span><strong>{bookedSeats.toLocaleString("en-IN")}</strong></div>
              <div className="stat-icon"><Ticket size={17} /></div>
            </article>
            <article className="stat-card">
              <div><span>Seats available</span><strong>{seatsAvailable.toLocaleString("en-IN")}</strong></div>
              <div className="stat-icon"><Users size={17} /></div>
            </article>
          </div>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>All events <span className="muted">({events.length})</span></h2>
                <p>{upcomingEvents} upcoming {upcomingEvents === 1 ? "event" : "events"}</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-icon"
                aria-label="Refresh event list"
                onClick={load}
                disabled={listLoading}
              >
                <RefreshCw size={15} />
              </button>
            </div>
            {listLoading ? (
              <div className="list-empty">Loading your events…</div>
            ) : events.length === 0 ? (
              <div className="list-empty">No events yet. Create your first event to get started.</div>
            ) : (
              <div className="admin-event-list">
                {events.map(event => {
                  const booked = event.totalSeats - event.availableSeats;
                  const started = hasEventStarted(event);
                  return (
                    <article className="admin-event-row" key={event._id}>
                      <div className="admin-event-title">
                        {event.image
                          ? <img className="admin-event-thumb" src={event.image} alt="" />
                          : <div className="admin-event-thumb-placeholder"><CalendarDays size={18} /></div>}
                        <div>
                          <strong>{event.title}</strong>
                          <small>{event.eventCode} · {event.city}</small>
                          <span className="event-badge">{started ? "Started" : "Upcoming"}</span>
                        </div>
                      </div>
                      <div className="admin-event-meta admin-event-date">
                        {new Date(event.eventDate).toLocaleDateString("en-IN", {
                          day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
                        })}
                        <small>{event.startTime} · {event.venue}</small>
                      </div>
                      <div className="admin-event-meta admin-event-seats">
                        {event.availableSeats} available
                        <small>{booked} booked of {event.totalSeats}</small>
                      </div>
                      <div className="admin-row-actions">
                        <button className="btn btn-outline" onClick={() => edit(event)} aria-label={`Edit ${event.title}`}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button className="btn btn-danger-outline" onClick={() => remove(event._id)} aria-label={`Delete ${event.title}`}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </section>

        <aside className="admin-side" id="event-form">
          <form className="panel admin-form" onSubmit={submit}>
            <div className="panel-heading" style={{ padding: "0 0 16px", marginBottom: 17 }}>
              <div>
                <h2>{editingId ? "Edit event" : "Create an event"}</h2>
                <p>{editingId ? "Update your event details below." : "Add the details people need to book."}</p>
              </div>
              {editingId && <span className="event-badge"><Pencil size={11} /> Editing</span>}
            </div>
            <p className="form-intro">Fields marked with * are required.</p>
            {form.image && (
              <img className="image-preview" src={form.image} alt="Event cover preview" />
            )}
            <div className="form-grid">
              {fields.map(({ name, label, type, required, spanTwo }) => (
                <label key={name} className={spanTwo ? "span-two" : undefined}>
                  {label}{required && " *"}
                  <input
                    type={type}
                    step={name === "ticketPrice" ? "0.01" : undefined}
                    min={name === "ticketPrice" || name === "totalSeats" ? "1" : undefined}
                    value={form[name]}
                    onChange={e => updateField(name, e.target.value)}
                    required={required}
                    placeholder={name === "eventCode" ? "e.g. SUMMER-2027" : undefined}
                  />
                </label>
              ))}
            </div>
            <label>
              Description *
              <textarea
                value={form.description}
                onChange={e => updateField("description", e.target.value)}
                required
                rows={4}
                placeholder="Tell people what makes this event worth attending."
              />
            </label>
            <div className="form-actions">
              <button className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save changes" : <><Plus size={15} /> Publish event</>}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={cancelEdit} disabled={saving}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </aside>
      </div>
    </main>
  );
}

function Protected({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
    else if (admin && user.role !== "ADMIN") navigate("/");
  }, [user, admin, navigate]);

  if (!user || (admin && user.role !== "ADMIN")) return null;
  return <>{children}</>;
}

function Layout() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<EventsPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/bookings" element={<Protected><BookingsPage /></Protected>} />
        <Route path="/admin" element={<Protected admin><AdminPage /></Protected>} />
        <Route path="*" element={<EventsPage />} />
      </Routes>
      <footer>© {new Date().getFullYear()} EventHub. Built for unforgettable experiences.</footer>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  );
}
