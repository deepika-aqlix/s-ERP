import mongoose from "mongoose";

const schoolProfileSchema = new mongoose.Schema(
  {
    schoolName: { type: String, required: true, trim: true, maxlength: 160 },
    shortName: { type: String, required: true, trim: true, maxlength: 40 },
    establishedYear: { type: Number, min: 1800, max: 3000 },
    boardAffiliation: { type: String, trim: true, maxlength: 180 },
    schoolType: { type: String, trim: true, maxlength: 120 },

    email: { type: String, trim: true, lowercase: true, maxlength: 180 },
    phone: { type: String, trim: true, maxlength: 40 },
    website: { type: String, trim: true, maxlength: 180 },
    address: { type: String, trim: true, maxlength: 500 },

    chairman: { type: String, trim: true, maxlength: 120 },
    principal: { type: String, trim: true, maxlength: 120 },
    vicePrincipal: { type: String, trim: true, maxlength: 120 },
    adminHead: { type: String, trim: true, maxlength: 120 },

    currentAcademicYear: { type: String, trim: true, maxlength: 20 },
    sessionStart: { type: Date, default: null },
    sessionEnd: { type: Date, default: null },
    workingDaysWeekly: { type: Number, min: 1, max: 7, default: 6 },
  },
  { timestamps: true }
);

export const SchoolProfile = mongoose.model("SchoolProfile", schoolProfileSchema);
