
import mongoose, { Schema } from "mongoose";

const bookingSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"]
    },

    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event is required"]
    },

    tickets: {
      type: Number,
      required: [true, "Ticket quantity is required"],
      min: [1, "At least one ticket must be booked"],
      validate: {
        validator: Number.isInteger,
        message: "Ticket quantity must be an integer"
      }
    },

    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"]
    },

    bookingDate: {
      type: Date,
      default: Date.now
    },

    status: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED"],
      default: "CONFIRMED"
    }
  },
  {
    timestamps: true
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
