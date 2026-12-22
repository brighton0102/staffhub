import pool from "../config/db";

import type {
  Employee,
  CreateEmployeeInput,
  UpdateEmployeeInput,
  EmployeeQuery,
  PaginatedEmployees,
  DashboardStatistics,
  DepartmentStatistics,
} from "../types/employee.types";

const employeeColumns = `
  e.id,
  e.full_name AS "fullName",
  e.email,
  d.name AS department,
  e.department_id AS "departmentId",
  e.position,
  e.salary::double precision AS salary,
  e.is_active AS "isActive"
`;

// GET ALL EMPLOYEES
export const findAll = async (): Promise<Employee[]> => {
  const result = await pool.query<Employee>(`
    SELECT ${employeeColumns}
    FROM employees e
    INNER JOIN departments d
      ON e.department_id = d.id
    ORDER BY e.id ASC
  `);

  return result.rows;
};

// GET ONE EMPLOYEE
export const findById = async (id: number): Promise<Employee | undefined> => {
  const result = await pool.query<Employee>(
    `
    SELECT ${employeeColumns}
    FROM employees e
    INNER JOIN departments d
      ON e.department_id = d.id
    WHERE e.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// CREATE EMPLOYEE
export const create = async (
  employee: CreateEmployeeInput,
): Promise<Employee> => {
  const client = await pool.connect();

  try {
    // START TRANSACTION
    await client.query("BEGIN");

    // OPERATION 1: CREATE EMPLOYEE
    const result = await client.query<Employee>(
      `
      WITH new_employee AS (
        INSERT INTO employees (
          full_name,
          email,
          department_id,
          position,
          salary
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      )
      SELECT ${employeeColumns}
      FROM new_employee e
      INNER JOIN departments d
        ON e.department_id = d.id
      `,
      [
        employee.fullName,
        employee.email,
        employee.departmentId,
        employee.position,
        employee.salary,
      ],
    );

    const newEmployee = result.rows[0];

    if (!newEmployee) {
      throw new Error("Employee could not be created");
    }

    // OPERATION 2: CREATE ACTIVITY LOG
    await client.query(
      `
      INSERT INTO employee_activity (
        employee_id,
        action
      )
      VALUES ($1, $2)
      `,
      [newEmployee.id, "CREATED"],
    );

    // SAVE BOTH OPERATIONS
    await client.query("COMMIT");

    return newEmployee;

  } catch (error) {
    // UNDO THE TRANSACTION IF SOMETHING FAILS
    await client.query("ROLLBACK");

    throw error;

  } finally {
    // RELEASE DATABASE CONNECTION
    client.release();
  }
};
// UPDATE EMPLOYEE
export const update = async (
  id: number,
  employee: UpdateEmployeeInput,
): Promise<Employee | undefined> => {
  const result = await pool.query<Employee>(
    `
    WITH updated_employee AS (
      UPDATE employees
      SET
        full_name = $1,
        email = $2,
        department_id = $3,
        position = $4,
        salary = $5,
        is_active = $6
      WHERE id = $7
      RETURNING *
    )
    SELECT ${employeeColumns}
    FROM updated_employee e
    INNER JOIN departments d
      ON e.department_id = d.id
    `,
    [
      employee.fullName,
      employee.email,
      employee.departmentId,
      employee.position,
      employee.salary,
      employee.isActive,
      id,
    ],
  );

  return result.rows[0];
};

// DELETE EMPLOYEE
export const remove = async (id: number): Promise<boolean> => {
  const result = await pool.query(
    `
    DELETE FROM employees
    WHERE id = $1
    RETURNING id
    `,
    [id],
  );

  return result.rows.length > 0;
};

// GET PAGINATED EMPLOYEES
export const findPage = async (
  query: EmployeeQuery,
): Promise<PaginatedEmployees> => {
  const { page, limit, search } = query;

  const offset = (page - 1) * limit;

  const searchValue = `%${search}%`;

  const searchCondition = `
    WHERE (
      e.full_name ILIKE $1
      OR e.email ILIKE $1
      OR d.name ILIKE $1
      OR e.position ILIKE $1
    )
  `;

  // GET MATCHING EMPLOYEES
  const result = await pool.query<Employee>(
    `
    SELECT ${employeeColumns}
    FROM employees e
    INNER JOIN departments d
      ON e.department_id = d.id

    ${searchCondition}

    ORDER BY e.id ASC
    LIMIT $2 OFFSET $3
    `,
    [searchValue, limit, offset],
  );

  // COUNT MATCHING EMPLOYEES
  const countResult = await pool.query<{ total: number }>(
    `
    SELECT COUNT(*)::integer AS total
    FROM employees e
    INNER JOIN departments d
      ON e.department_id = d.id

    ${searchCondition}
    `,
    [searchValue],
  );

  const total = countResult.rows[0].total;

  return {
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET DASHBOARD STATISTICS
export const getStatistics = async (): Promise<DashboardStatistics> => {
  const summaryResult = await pool.query<
    Omit<DashboardStatistics, "employeesByDepartment">
  >(`
    SELECT
      COUNT(*)::integer AS "totalEmployees",

      COUNT(*) FILTER (
        WHERE is_active = true
      )::integer AS "activeEmployees",

      COUNT(*) FILTER (
        WHERE is_active = false
      )::integer AS "inactiveEmployees",

      (
        SELECT COUNT(*)::integer
        FROM departments
      ) AS "totalDepartments",

      COALESCE(SUM(salary), 0)::double precision
        AS "totalSalary",

      COALESCE(AVG(salary), 0)::double precision
        AS "averageSalary"

    FROM employees
  `);

  const departmentResult =
    await pool.query<DepartmentStatistics>(`
      SELECT
        d.name AS department,
        COUNT(e.id)::integer AS total

      FROM departments d

      LEFT JOIN employees e
        ON e.department_id = d.id

      GROUP BY d.id, d.name

      ORDER BY d.name ASC
    `);

  return {
    ...summaryResult.rows[0],
    employeesByDepartment: departmentResult.rows,
  };
};
