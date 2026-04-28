import { asyncHandler } from "../utils/asyncHandler.js";
import * as classSectionService from "../services/classSection.service.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  "";

export const listClassSections = asyncHandler(async (_req, res) => {
  const items = await classSectionService.listClassSections();
  res.status(200).json({ items });
});

export const createClassSection = asyncHandler(async (req, res) => {
  const item = await classSectionService.createClassSection(req.body);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Created",
    module: "Academics",
    description: `Created class "${item.class}"`,
    ip: getRequestIp(req),
  });
  res.status(201).json({ item });
});

export const updateClassSection = asyncHandler(async (req, res) => {
  const item = await classSectionService.updateClassSection({
    id: req.params.id,
    payload: req.body,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Academics",
    description: `Updated class "${item.class}"`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ item });
});

export const deleteClassSection = asyncHandler(async (req, res) => {
  await classSectionService.deleteClassSection(req.params.id);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Deleted",
    module: "Academics",
    description: "Deleted class record",
    ip: getRequestIp(req),
  });
  res.status(200).json({ message: "Class record deleted" });
});
