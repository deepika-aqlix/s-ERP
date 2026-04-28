import { asyncHandler } from "../utils/asyncHandler.js";
import * as staffService from "../services/staff.service.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  "";

export const listStaff = asyncHandler(async (_req, res) => {
  const items = await staffService.listStaff();
  res.status(200).json({ items });
});

export const getStaff = asyncHandler(async (req, res) => {
  const item = await staffService.getStaffById(req.params.id);
  res.status(200).json({ item });
});

export const createStaff = asyncHandler(async (req, res) => {
  const item = await staffService.createStaff(req.body);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Created",
    module: "Staff",
    description: `Added staff "${item.fullName}" (${item.employeeCode})`,
    ip: getRequestIp(req),
  });
  res.status(201).json({ item });
});

export const updateStaff = asyncHandler(async (req, res) => {
  const item = await staffService.updateStaff({
    id: req.params.id,
    payload: req.body,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Staff",
    description: `Updated staff "${item.fullName}" (${item.employeeCode})`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ item });
});

export const deleteStaff = asyncHandler(async (req, res) => {
  await staffService.deleteStaff(req.params.id);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Deleted",
    module: "Staff",
    description: "Deleted staff record",
    ip: getRequestIp(req),
  });
  res.status(200).json({ message: "Staff deleted" });
});
