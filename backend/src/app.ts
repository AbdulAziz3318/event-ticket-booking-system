
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import eventRoutes from "./routes/event.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

export default app;
