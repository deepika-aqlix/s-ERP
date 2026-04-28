import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as subjectController from "../controllers/subject.controller.js";
import {
  createSubjectSchema,
  deleteSubjectSchema,
  updateSubjectSchema,
} from "../validators/subject.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));
router.get("/", subjectController.listSubjects);
router.post("/", validate(createSubjectSchema), subjectController.createSubject);
router.put("/:id", validate(updateSubjectSchema), subjectController.updateSubject);
router.delete("/:id", validate(deleteSubjectSchema), subjectController.deleteSubject);

export default router;
