import { useState, useEffect } from "react";

import { useParams, useNavigate } from "react-router";

import EmployeeForm from "../components/EmployeeForm";

import { getEmployeeById, updateEmployee } from "../services/employee.service";

import type { Employee, UpdateEmployeeInput } from "../types/employee.types";

const EditEmployee = () => {
  const { id } = useParams();

  const navigate = useNavigate();

  const employeeId = Number(id);

  const [employee, setEmployee] = useState<Employee | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  // Retrieve existing employee
  useEffect(() => {
    let cancelled = false;

    const fetchEmployee = async () => {
      try {
        setLoading(true);
        setError(null);
        setEmployee(null);

        if (
          !Number.isInteger(employeeId) ||
          employeeId <= 0 ||
          employeeId > 2147483647
        ) {
          throw new Error("Invalid employee ID");
        }

        const data = await getEmployeeById(employeeId);

        if (!cancelled) {
          setEmployee(data);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError("Failed to retrieve employee");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchEmployee();

    return () => {
      cancelled = true;
    };
  }, [employeeId]);

  // Update employee
  const handleUpdate = async (data: UpdateEmployeeInput) => {
    await updateEmployee(employeeId, data);

    navigate("/employees");
  };

  if (loading) {
    return <p>Loading employee...</p>;
  }

  if (error || !employee || employee.id !== employeeId) {
    return (
      <div className="dashboard">
        <p className="error-message">{error || "Employee not found"}</p>

        <button
          className="secondary-button"
          onClick={() => navigate("/employees")}
        >
          Back to employees
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>Edit employee</h1>

      <p className="subtitle">Update your employee's information.</p>

      <EmployeeForm
        key={employee.id}
        initialValues={{
          fullName: employee.fullName,
          email: employee.email,
          departmentId: String(employee.departmentId),
          position: employee.position,
          salary: String(employee.salary),
          isActive: employee.isActive,
        }}
        submitLabel="Save changes"
        showStatus={true}
        onSubmit={handleUpdate}
        onCancel={() => navigate("/employees")}
      />
    </div>
  );
};

export default EditEmployee;
