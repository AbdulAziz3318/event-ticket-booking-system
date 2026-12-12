
import mongoose, {
  Schema,
  HydratedDocument,
  InferSchemaType
} from "mongoose";
const eventSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: [100, "Event title cannot exceed 100 characters"]
    },

    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true
    },

    eventCode: {
      type: String,
      required: [true, "Event code is required"],
      unique: true,
      trim: true,
      uppercase: true
    },

    category: {
      type: String,
      required: [true, "Event category is required"],
      trim: true
    },

    venue: {
      type: String,
      required: [true, "Event venue is required"],
      trim: true
    },

    city: {
      type: String,
      required: [true, "Event city is required"],
      trim: true
    },

    eventDate: {
      type: Date,
      required: [true, "Event date is required"]
    },

    startTime: {
  type: String,
  required: [true, "Event start time is required"],
  match: [
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Start time must be in HH:mm format"
  ]
},
endTime: {
  type: String,
  required: [true, "Event end time is required"],
  match: [
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "End time must be in HH:mm format"
  ],
  validate: {
    validator: function (this: any, value: string) {
      if (!value || !this.startTime) return true;
      return value > this.startTime;
    },
    message: "End time must be later than start time"
  }
},

    ticketPrice: {
      type: Number,
      required: [true, "Ticket price is required"],
      min: [0.01, "Ticket price must be greater than zero"]
    },

    totalSeats: {
      type: Number,
      required: [true, "Total seats are required"],
      min: [1, "Total seats must be at least one"],
      validate: {
        validator: Number.isInteger,
        message: "Total seats must be an integer"
      }
    },

    availableSeats: {
      type: Number,
      required: [true, "Available seats are required"],
      min: [0, "Available seats cannot be negative"],
      validate: [
        {
          validator: Number.isInteger,
          message: "Available seats must be an integer"
        },
        {
          validator: function (this: any, value: number) {
            return value <= this.totalSeats;
          },
          message: "Available seats cannot exceed total seats"
        }
      ]
    },

    image: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export type EventDocument = HydratedDocument<
  InferSchemaType<typeof eventSchema>
>;
const Event = mongoose.model("Event", eventSchema);

export default Event;
