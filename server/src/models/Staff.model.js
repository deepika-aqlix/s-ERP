import mongoose from "mongoose";

const staffSchema = new mongoose.Schema(
  {
    employeeCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
      unique: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: "",
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "MasterItem",
      index: true,
    },
    designationId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "MasterItem",
      index: true,
    },
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
      ref: "MasterItem",
      default: null,
      index: true,
    },
    joinDate: {
      type: Date,
      default: null,
    },
    qualification: { type: String, trim: true, maxlength: 200, default: "" },
    experience: { type: String, trim: true, maxlength: 120, default: "" },
    address: { type: String, trim: true, maxlength: 500, default: "" },
    bankName: { type: String, trim: true, maxlength: 120, default: "" },
    accountNumber: { type: String, trim: true, maxlength: 40, default: "" },
    ifscCode: { type: String, trim: true, maxlength: 20, default: "" },
    monthlySalary: { type: Number, min: 0, default: null },
    panNumber: { type: String, trim: true, maxlength: 20, default: "" },
    epfNumber: { type: String, trim: true, maxlength: 40, default: "" },
    documents: {
      type: [
        {
          name: { type: String, trim: true, maxlength: 200, required: true },
          type: { type: String, trim: true, maxlength: 80, default: "" },
          size: { type: Number, min: 0, default: 0 },
        },
      ],
      default: [],
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      index: true,
    },
  },
  { timestamps: true }
);

export const Staff = mongoose.model("Staff", staffSchema);
