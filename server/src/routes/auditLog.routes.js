import { Router } from "express";
import * as auditLogController from "../controllers/auditLog.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { listAuditLogsSchema } from "../validators/auditLog.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));
router.get("/", validate(listAuditLogsSchema), auditLogController.listAuditLogs);

export default router;
