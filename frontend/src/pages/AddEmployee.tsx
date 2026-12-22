import { useNavigate } from "react-router";

import EmployeeForm from "../components/EmployeeForm";

import { createEmployee } from "../services/employee.service";

import type { UpdateEmployeeInput } from "../types/employee.types";

const AddEmployee = () => {
  const navigate = useNavigate();

  const handleCreate = async (data: UpdateEmployeeInput) => {
    await createEmployee({
      fullName: data.fullName,
      email: data.email,
      departmentId: data.departmentId,
      position: data.position,
      salary: data.salary,
    });

    navigate("/employees");
  };

  return (
    <div className="dashboard">
      <h1>Add employee</h1>

      <p className="subtitle">Add a new employee to your company.</p>

      <EmployeeForm
        submitLabel="Create employee"
        onSubmit={handleCreate}
        onCancel={() => navigate("/employees")}
      />
    </div>
  );
};

export default AddEmployee;
