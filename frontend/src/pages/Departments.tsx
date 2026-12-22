import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import axios from "axios";

import { useAuth } from "../hooks/useAuth";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../services/department.service";

import type { Department } from "../types/department.types";

const Departments = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  // Department state
  const [departments, setDepartments] = useState<Department[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Retrieve departments
  const fetchDepartments = async () => {
    try {
      const data = await getDepartments();

      setDepartments(data);
    } catch (error) {
      console.error(error);
      setError("Failed to retrieve departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Open the add form
  const handleAdd = () => {
    setName("");
    setEditingId(null);
    setError(null);
    setShowForm(true);
  };

  // Open the edit form
  const handleEdit = (department: Department) => {
    setName(department.name);
    setEditingId(department.id);
    setError(null);
    setShowForm(true);
  };

  // Close the form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setError(null);
  };

  // Create or update department
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError(null);

    if (!name.trim() || name.trim().length > 100) {
      setError("Please enter a valid department name");
      return;
    }

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateDepartment(editingId, {
          name: name.trim(),
        });
      } else {
        await createDepartment({
          name: name.trim(),
        });
      }

      closeForm();

      await fetchDepartments();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.message || "Failed to save department");
      } else {
        setError("Failed to save department");
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete department
  const handleDelete = async (department: Department) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${department.name}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(department.id);
      setError(null);

      await deleteDepartment(department.id);

      setDepartments((previousDepartments) =>
        previousDepartments.filter((item) => item.id !== department.id),
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message || "Failed to delete department",
        );
      } else {
        setError("Failed to delete department");
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Departments</h1>

          <p className="subtitle">Manage your company's departments.</p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="primary-button"
            onClick={handleAdd}
            disabled={saving || deletingId !== null}
          >
            + Add department
          </button>
        )}
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {/* Add and edit form */}
      {isAdmin && showForm && (
        <section className="content-card department-form">
          <h2>{editingId !== null ? "Edit department" : "Add department"}</h2>

          <form className="employee-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="departmentName">Department name</label>

              <input
                id="departmentName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter department name"
                maxLength={100}
                required
                disabled={saving}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Save changes"
                    : "Create department"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Department cards */}
      {loading ? (
        <p>Loading departments...</p>
      ) : departments.length === 0 ? (
        <p>No departments to display.</p>
      ) : (
        <div className="departments-grid">
          {departments.map((department) => (
            <div key={department.id} className="department-card">
              <div className="department-icon">
                {department.name.charAt(0).toUpperCase()}
              </div>

              <h2>{department.name}</h2>

              <div className="department-count">{department.employeeCount}</div>

              <p className="department-label">
                {department.employeeCount === 1 ? "Employee" : "Employees"}
              </p>

              <div className="department-footer">
                Department ID: {department.id}
              </div>

              {isAdmin && (
                <div className="department-actions">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleEdit(department)}
                    disabled={saving || deletingId !== null}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    disabled={
                      department.employeeCount > 0 ||
                      deletingId !== null ||
                      saving ||
                      showForm
                    }
                    title={
                      department.employeeCount > 0
                        ? "Department contains employees"
                        : "Delete department"
                    }
                    onClick={() => handleDelete(department)}
                  >
                    {deletingId === department.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Departments;
