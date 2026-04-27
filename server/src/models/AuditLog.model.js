import mongoose from "mongoose";

const AUDIT_ACTIONS = ["Created", "Updated", "Deleted", "Viewed", "Login", "Logout"];

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    user: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    action: {
      type: String,
      enum: AUDIT_ACTIONS,
      required: true,
      index: true,
    },
    module: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    ip: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ timestamp: -1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export { AUDIT_ACTIONS };
