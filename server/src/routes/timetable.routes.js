import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as timetableController from "../controllers/timetable.controller.js";
import {
  listTimetablesSchema,
  createOrUpdateTimetableSchema,
  deleteTimetableSchema,
} from "../validators/timetable.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));
router.get("/", validate(listTimetablesSchema), timetableController.listTimetables);
router.post("/", validate(createOrUpdateTimetableSchema), timetableController.createOrUpdateTimetable);
router.delete("/:id", validate(deleteTimetableSchema), timetableController.deleteTimetable);

export default router;
