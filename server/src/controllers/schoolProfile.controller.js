import { asyncHandler } from "../utils/asyncHandler.js";
import * as schoolProfileService from "../services/schoolProfile.service.js";
import { createAuditLog } from "../services/auditLog.service.js";

const getRequestIp = (req) =>
  req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  "";

export const getSchoolProfile = asyncHandler(async (_req, res) => {
  const profile = await schoolProfileService.getSchoolProfile();
  res.status(200).json({ profile });
});

export const updateSchoolProfile = asyncHandler(async (req, res) => {
  const profile = await schoolProfileService.updateSchoolProfile(req.body);
  await createAuditLog({
    userId: req.auth.userId,
    user: req.user.name,
    action: "Updated",
    module: "Settings",
    description: "Updated school profile",
    ip: getRequestIp(req),
  });
  res.status(200).json({ profile, message: "School profile updated" });
});
