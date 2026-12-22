import { Router } from "express";
import { validate } from "../middleware/validate.middleware";

import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from "../schemas/employee.schema";

import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDashboardStatistics,
} from "../controllers/employee.controller";

import { authenticate } from "../middleware/auth.middleware";

import { authorize } from "../middleware/role.middleware";


const router = Router();

// All routes require authentication
router.use(authenticate);

router.get("/stats", authenticate, getDashboardStatistics);

// All authenticated users can view employees
router.get("/", getEmployees);

router.get("/:id", getEmployeeById);

// Only administrators can modify employees
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createEmployeeSchema),
  createEmployee,
);

router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateEmployeeSchema),
  updateEmployee,
);

router.delete("/:id", authorize("admin"), deleteEmployee);



export default router;
