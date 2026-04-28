import { asyncHandler } from "../utils/asyncHandler.js";
import * as timetableService from "../services/timetable.service.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || req.ip || "";

export const listTimetables = asyncHandler(async (req, res) => {
  const items = await timetableService.listTimetables({
    classSectionId: req.query?.classSectionId,
    classLabel: req.query?.classLabel,
  });
  res.status(200).json({ items });
});

export const createOrUpdateTimetable = asyncHandler(async (req, res) => {
  const item = await timetableService.upsertTimetable(req.body);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Academics",
    description: `Saved timetable for "${item.classLabel || "class"}"`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ item });
});

export const deleteTimetable = asyncHandler(async (req, res) => {
  await timetableService.deleteTimetable(req.params.id);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Deleted",
    module: "Academics",
    description: "Deleted timetable",
    ip: getRequestIp(req),
  });
  res.status(200).json({ message: "Timetable deleted" });
});
