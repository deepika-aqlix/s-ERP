import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as classSectionController from "../controllers/classSection.controller.js";
import {
  createClassSectionSchema,
  deleteClassSectionSchema,
  updateClassSectionSchema,
} from "../validators/classSection.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));
router.get("/", classSectionController.listClassSections);
router.post("/", validate(createClassSectionSchema), classSectionController.createClassSection);
router.put("/:id", validate(updateClassSectionSchema), classSectionController.updateClassSection);
router.delete("/:id", validate(deleteClassSectionSchema), classSectionController.deleteClassSection);

export default router;
