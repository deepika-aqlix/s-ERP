import mongoose from "mongoose";

export const TIMETABLE_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const timetableDaySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: TIMETABLE_DAYS,
      required: true,
    },
    subjects: {
      type: [String],
      required: true,
      default: [],
    },
  },
  { _id: false }
);

const timetableSchema = new mongoose.Schema(
  {
    classSectionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "ClassSection",
      unique: true,
      index: true,
    },
    periods: {
      type: [String],
      required: true,
      default: [],
    },
    schedule: {
      type: [timetableDaySchema],
      required: true,
      default: [],
    },
  },
  { timestamps: true }
);

export const Timetable = mongoose.model("Timetable", timetableSchema);
