import { z } from "zod";
import { AUDIT_ACTIONS } from "../models/AuditLog.model.js";

export const listAuditLogsSchema = z.object({
  query: z
    .object({
      module: z.string().trim().min(1).max(80).optional(),
      action: z.enum(AUDIT_ACTIONS).optional(),
      limit: z.coerce.number().int().min(1).max(500).optional(),
    })
    .optional()
    .default({}),
});
