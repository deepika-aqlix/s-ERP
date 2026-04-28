import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as studentController from "../controllers/student.controller.js";
import {
  listStudentsSchema,
  getStudentSchema,
  createStudentSchema,
  updateStudentSchema,
  deleteStudentSchema,
} from "../validators/student.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));

router.get("/", validate(listStudentsSchema), studentController.listStudents);
router.get("/:id", validate(getStudentSchema), studentController.getStudent);
router.post("/", validate(createStudentSchema), studentController.createStudent);
router.put("/:id", validate(updateStudentSchema), studentController.updateStudent);
router.delete("/:id", validate(deleteStudentSchema), studentController.deleteStudent);

export default router;

