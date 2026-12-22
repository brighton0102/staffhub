import type { Request, Response } from "express";
import pool from "../config/db";

import type { Department, DepartmentInput } from "../types/department.types";

// GET ALL DEPARTMENTS
export const getDepartments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const result = await pool.query<Department>(
      `SELECT
        d.id,
        d.name,
        COUNT(e.id)::integer AS "employeeCount"
      FROM departments AS d
      LEFT JOIN employees AS e
        ON d.id = e.department_id
      GROUP BY d.id, d.name
      ORDER BY d.name ASC`,
    );

    res.status(200).json({
      message: "Departments retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve departments",
    });
  }
};

// CREATE DEPARTMENT
export const createDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name }: DepartmentInput = req.body ?? {};

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      res.status(400).json({
        message: "Invalid department name",
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO departments (name)
       VALUES ($1)
       RETURNING id, name`,
      [name.trim()],
    );

    res.status(201).json({
      message: "Department created successfully",
      data: {
        ...result.rows[0],
        employeeCount: 0,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "Department already exists",
      });
      return;
    }

    console.error(error);

    res.status(500).json({
      message: "Failed to create department",
    });
  }
};

// UPDATE DEPARTMENT
export const updateDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);

  const { name }: DepartmentInput = req.body ?? {};

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    id > 2147483647 ||
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100
  ) {
    res.status(400).json({
      message: "Invalid department details",
    });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE departments
       SET name = $1
       WHERE id = $2
       RETURNING id, name`,
      [name.trim(), id],
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Department not found",
      });
      return;
    }

    res.status(200).json({
      message: "Department updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "Department already exists",
      });
      return;
    }

    console.error(error);

    res.status(500).json({
      message: "Failed to update department",
    });
  }
};

// DELETE DEPARTMENT
export const deleteDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    res.status(400).json({
      message: "Invalid department ID",
    });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM departments
       WHERE id = $1
       RETURNING id`,
      [id],
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Department not found",
      });
      return;
    }

    res.status(200).json({
      message: "Department deleted successfully",
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      res.status(409).json({
        message: "Cannot delete a department containing employees",
      });
      return;
    }

    console.error(error);

    res.status(500).json({
      message: "Failed to delete department",
    });
  }
};