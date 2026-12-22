import { useState, useEffect } from "react";

import { getDepartments } from "../services/department.service";

import type { Department } from "../types/department.types";

export const useDepartments = () => {
  const [departments, setDepartments] = useState<Department[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchDepartments = async () => {
      try {
        const data = await getDepartments();

        if (!cancelled) {
          setDepartments(data);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError("Failed to retrieve departments");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDepartments();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    departments,
    loading,
    error,
  };
};
