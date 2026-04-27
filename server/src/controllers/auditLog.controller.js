import { asyncHandler } from "../utils/asyncHandler.js";
import * as auditLogService from "../services/auditLog.service.js";

export const listAuditLogs = asyncHandler(async (req, res) => {
  const logs = await auditLogService.listAuditLogs({
    module: req.query?.module,
    action: req.query?.action,
    limit: req.query?.limit,
  });
  res.status(200).json({ logs });
});
