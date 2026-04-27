import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as schoolProfileController from "../controllers/schoolProfile.controller.js";
import { updateSchoolProfileSchema } from "../validators/schoolProfile.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));
router.get("/", schoolProfileController.getSchoolProfile);
router.put("/", validate(updateSchoolProfileSchema), schoolProfileController.updateSchoolProfile);

export default router;
