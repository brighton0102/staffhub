import { useState } from "react";

import type { ChangeEvent, FormEvent } from "react";

import axios from "axios";

import { useDepartments } from "../hooks/useDepartments";

import type {
  EmployeeFormValues,
  UpdateEmployeeInput,
} from "../types/employee.types";

interface EmployeeFormProps {
  initialValues?: EmployeeFormValues;
  submitLabel: string;
  showStatus?: boolean;
  onSubmit: (data: UpdateEmployeeInput) => Promise<void>;
  onCancel: () => void;
}

const defaultValues: EmployeeFormValues = {
  fullName: "",
  email: "",
  departmentId: "",
  position: "",
  salary: "",
  isActive: true,
};

const EmployeeForm = ({
  initialValues = defaultValues,
  submitLabel,
  showStatus = false,
  onSubmit,
  onCancel,
}: EmployeeFormProps) => {
  // Form state
  const [form, setForm] = useState<EmployeeFormValues>(initialValues);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Retrieve departments using our custom hook
  const {
    departments,
    loading: loadingDepartments,
    error: departmentError,
  } = useDepartments();

  // Handle input changes
  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    const newValue =
      event.target instanceof HTMLInputElement &&
      event.target.type === "checkbox"
        ? event.target.checked
        : value;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: newValue,
    }));
  };

  // Handle form submission
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError(null);

    const salary = Number(form.salary);
    const departmentId = Number(form.departmentId);

    // Validate form
    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.position.trim() ||
      !form.salary.trim() ||
      !Number.isFinite(salary) ||
      salary < 0 ||
      salary > 99999999.99 ||
      !departments.some((department) => department.id === departmentId)
    ) {
      setError("Please enter valid employee details");
      return;
    }

    try {
      setSaving(true);

      await onSubmit({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        departmentId,
        position: form.position.trim(),
        salary,
        isActive: form.isActive,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.message || "Failed to save employee");
      } else {
        setError("Failed to save employee");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="content-card form-card">
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {departmentError && (
        <p className="error-message" role="alert">
          {departmentError}
        </p>
      )}

      <form className="employee-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="fullName">Full name</label>

          <input
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            maxLength={100}
            disabled={saving}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email address</label>

          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            maxLength={255}
            disabled={saving}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="departmentId">Department</label>

          <select
            id="departmentId"
            name="departmentId"
            value={form.departmentId}
            onChange={handleChange}
            disabled={loadingDepartments || Boolean(departmentError) || saving}
            required
          >
            <option value="">
              {loadingDepartments
                ? "Loading departments..."
                : "Select department"}
            </option>

            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>

          {!loadingDepartments &&
            !departmentError &&
            departments.length === 0 && (
              <p>No departments available. Create one first.</p>
            )}
        </div>

        <div className="form-group">
          <label htmlFor="position">Position</label>

          <input
            id="position"
            name="position"
            value={form.position}
            onChange={handleChange}
            maxLength={100}
            disabled={saving}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="salary">Monthly salary</label>

          <input
            id="salary"
            name="salary"
            type="number"
            min="0"
            max="99999999.99"
            step="0.01"
            value={form.salary}
            onChange={handleChange}
            disabled={saving}
            required
          />
        </div>

        {showStatus && (
          <label className="checkbox-group">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              disabled={saving}
            />
            Active employee
          </label>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={
              saving ||
              loadingDepartments ||
              Boolean(departmentError) ||
              departments.length === 0
            }
          >
            {saving ? "Saving..." : submitLabel}
          </button>
        </div>
      </form>
    </section>
  );
};

export default EmployeeForm;
