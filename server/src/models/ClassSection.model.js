import mongoose from "mongoose";

const classSectionSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      index: true,
    },
    sections: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    classTeacher: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    totalStudents: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      index: true,
    },
    timetableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Timetable",
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

classSectionSchema.index({ className: 1, sections: 1 }, { unique: true });

export const ClassSection = mongoose.model("ClassSection", classSectionSchema);
