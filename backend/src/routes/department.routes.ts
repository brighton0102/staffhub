import { Router } from "express";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controllers/department.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Authentication required
router.use(authenticate);

// All authenticated users
router.get("/", getDepartments);

// Administrators only
router.post("/", authorize("admin"), createDepartment);

router.put("/:id", authorize("admin"), updateDepartment);

router.delete("/:id", authorize("admin"), deleteDepartment);

export default router;
