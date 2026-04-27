import * as masterService from "../services/master.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  "";

export const listMasters = asyncHandler(async (req, res) => {
  const masters = await masterService.listMasters(req.query?.type);
  res.status(200).json({ masters });
});

export const createMaster = asyncHandler(async (req, res) => {
  const item = await masterService.createMaster({
    type: req.params.type,
    name: req.body.name,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Created",
    module: "Master Setup",
    description: `Created ${req.params.type.slice(0, -1)} "${item.name}"`,
    ip: getRequestIp(req),
  });
  res.status(201).json({ item });
});

export const updateMaster = asyncHandler(async (req, res) => {
  const item = await masterService.updateMaster({
    type: req.params.type,
    id: req.params.id,
    name: req.body.name,
    isActive: req.body.isActive,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Master Setup",
    description: `Updated ${req.params.type.slice(0, -1)} "${item.name}"`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ item });
});

export const deleteMaster = asyncHandler(async (req, res) => {
  const type = req.params.type;
  const id = req.params.id;
  await masterService.deleteMaster({
    type,
    id,
  });
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Deleted",
    module: "Master Setup",
    description: `Deleted ${type.slice(0, -1)} entry`,
    ip: getRequestIp(req),
  });
  res.status(200).json({ message: "Master item deleted" });
});
