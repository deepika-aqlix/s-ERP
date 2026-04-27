import mongoose from "mongoose";

export const MASTER_TYPES = [
  "Fee Types",
  "Classes",
  "Departments",
  "Designations",
  "Categories",
  "Document Types",
  "Payment Modes",
  "Holiday Types",
];

const masterItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: MASTER_TYPES,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

masterItemSchema.index({ type: 1, name: 1 }, { unique: true });

export const MasterItem = mongoose.model("MasterItem", masterItemSchema);
