import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import masterRoutes from "./routes/master.routes.js";
import schoolProfileRoutes from "./routes/schoolProfile.routes.js";
import auditLogRoutes from "./routes/auditLog.routes.js";
import classSectionRoutes from "./routes/classSection.routes.js";
import subjectRoutes from "./routes/subject.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import timetableRoutes from "./routes/timetable.routes.js";
import studentRoutes from "./routes/student.routes.js";
import { ApiError } from "./utils/ApiError.js";
import { env } from "./config/env.js";

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients/tools without Origin header.
      if (!origin) return callback(null, true);
      if (env.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/masters", masterRoutes);
app.use("/school-profile", schoolProfileRoutes);
app.use("/audit-logs", auditLogRoutes);
app.use("/class-sections", classSectionRoutes);
app.use("/subjects", subjectRoutes);
app.use("/staff", staffRoutes);
app.use("/timetables", timetableRoutes);
app.use("/students", studentRoutes);

app.use((_req, _res, next) => {
  next(new ApiError(404, "Route not found"));
});

app.use((error, _req, res, _next) => {
  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  res.status(statusCode).json({
    message,
    ...(error.details ? { details: error.details } : {}),
  });
});

export default app;
