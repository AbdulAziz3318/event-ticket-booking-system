import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent
} from "../controllers/event.controller";
import { authenticate, authorizeAdmin } from "../middleware/authenticate";

const router = Router();

router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post("/", authenticate, authorizeAdmin, createEvent);
router.put("/:id", authenticate, authorizeAdmin, updateEvent);
router.delete("/:id", authenticate, authorizeAdmin, deleteEvent);

export default router;
