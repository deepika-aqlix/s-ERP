import { Router } from "express";
import * as masterController from "../controllers/master.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";
import {
  createMasterSchema,
  deleteMasterSchema,
  listMastersSchema,
  updateMasterSchema,
} from "../validators/master.validation.js";

const router = Router();

router.use(verifyToken, authorizeRoles("Admin"));

router.get("/", validate(listMastersSchema), masterController.listMasters);
router.post("/:type", validate(createMasterSchema), masterController.createMaster);
router.patch("/:type/:id", validate(updateMasterSchema), masterController.updateMaster);
router.delete("/:type/:id", validate(deleteMasterSchema), masterController.deleteMaster);

export default router;
