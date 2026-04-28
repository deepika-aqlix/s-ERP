import mongoose from "mongoose";

const guardianSchema = new mongoose.Schema(
  {
    fatherName: { type: String, trim: true, maxlength: 120, default: "" },
    fatherPhone: { type: String, trim: true, maxlength: 20, default: "" },
    fatherEmail: { type: String, trim: true, lowercase: true, maxlength: 120, default: "" },
    fatherOccupation: { type: String, trim: true, maxlength: 120, default: "" },
    motherName: { type: String, trim: true, maxlength: 120, default: "" },
    motherPhone: { type: String, trim: true, maxlength: 20, default: "" },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    studentCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32,
      unique: true,
      index: true,
    },
    admissionNo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
      unique: true,
      index: true,
    },
    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    lastName: { type: String, required: true, trim: true, maxlength: 80 },
    dob: { type: Date, default: null },
    gender: { type: String, enum: ["male", "female", "other", ""], default: "" },
    bloodGroup: { type: String, trim: true, maxlength: 8, default: "" },
    religion: { type: String, trim: true, maxlength: 80, default: "" },
    category: { type: String, trim: true, maxlength: 20, default: "" },
    aadhar: { type: String, trim: true, maxlength: 20, default: "" },
    phone: { type: String, trim: true, maxlength: 20, default: "" },
    email: { type: String, trim: true, lowercase: true, maxlength: 120, default: "" },
    address: { type: String, trim: true, maxlength: 500, default: "" },

    classSectionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
      ref: "ClassSection",
      default: null,
      index: true,
    },
    section: { type: String, trim: true, maxlength: 10, default: "" },
    rollNo: { type: Number, min: 0, default: null },
    admissionDate: { type: Date, default: null },
    previousSchool: { type: String, trim: true, maxlength: 200, default: "" },

    guardian: { type: guardianSchema, default: () => ({}) },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active", index: true },
  },
  { timestamps: true }
);

export const Student = mongoose.model("Student", studentSchema);

