import "dotenv/config";

import bcrypt from "bcrypt";
import { Pool } from "pg";
import { readFileSync } from "node:fs";

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  database: "staffhub_migration_runner_test",
});

const seed = async () => {
  try {
    const name = process.env.SEED_ADMIN_NAME;
    const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();

    const password = process.env.SEED_ADMIN_PASSWORD;

    // VALIDATE ENVIRONMENT VARIABLES
    if (!name || !email || !password) {
      throw new Error("Missing administrator configuration");
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72 ||
      password === "replace-with-your-own-password"
    ) {
      throw new Error("Please provide a valid seed password");
    }

    // SEED DEPARTMENTS
    const departmentsSQL = readFileSync("seeds/001_departments.sql", "utf8");

    await pool.query(departmentsSQL);

    console.log("Departments seeded successfully");

    // HASH THE PASSWORD
    const passwordHash = await bcrypt.hash(password, 12);

    // CREATE ADMINISTRATOR
    const result = await pool.query(
      `
      INSERT INTO public.users (
        full_name,
        email,
        password_hash,
        role
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email, role
      `,
      [name, email, passwordHash, "admin"],
    );

    if (result.rows.length === 0) {
      const existing = await pool.query(
        "SELECT role FROM public.users WHERE email = $1",
        [email],
      );

      if (existing.rows[0]?.role !== "admin") {
        throw new Error("Email belongs to a non-admin user");
      }

      console.log("Administrator already exists");
    } else {
      console.log("Administrator created successfully");
    }

    console.log("Database seeding completed");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seed();
