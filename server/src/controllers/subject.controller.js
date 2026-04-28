import { asyncHandler } from "../utils/asyncHandler.js";
import * as subjectService from "../services/subject.service.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  "";

export const listSubjects = asyncHandler(async (_req, res) => {
  const items = await subjectService.listSubjects();
  res.status(200).json({ items });
});

export const createSubject = asyncHandler(async (req, res) => {
  const item = await subjectService.createSubject(req.body);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Created",
    module: "Academics",
    description: `Created subject "${item.name}" (${item.code})`,
    ip: getRequestIp(req),
  });
  res.status(201).json({ item });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const item = await subjectService.updateSubject({
    id: req.params.id,
    payload: req.body,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Academics",
    description: `Updated subject "${item.name}" (${item.code})`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ item });
});

export const deleteSubject = asyncHandler(async (req, res) => {
  await subjectService.deleteSubject(req.params.id);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Deleted",
    module: "Academics",
    description: "Deleted subject record",
    ip: getRequestIp(req),
  });
  res.status(200).json({ message: "Subject deleted" });
});
