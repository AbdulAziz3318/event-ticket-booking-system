import { Router } from "express";
import { authenticate } from "../middleware/authenticate";

import {
  createBooking,
  getMyBookings,
  cancelBooking
} from "../controllers/booking.controller";

const router = Router();

router.use(authenticate);

router.post("/", createBooking);
router.get("/my-bookings", getMyBookings);
router.delete("/:bookingId", cancelBooking);

export default router;