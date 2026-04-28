import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as staffController from "../controllers/staff.controller.js";
import {
  createStaffSchema,
  deleteStaffSchema,
  getStaffSchema,
  updateStaffSchema,
} from "../validators/staff.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));

router.get("/", staffController.listStaff);
router.get("/:id", validate(getStaffSchema), staffController.getStaff);
router.post("/", validate(createStaffSchema), staffController.createStaff);
router.put("/:id", validate(updateStaffSchema), staffController.updateStaff);
router.delete("/:id", validate(deleteStaffSchema), staffController.deleteStaff);

export default router;
