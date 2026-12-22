import { useEffect, useState } from "react";
import { Link } from "react-router";

import {
  getPaginatedEmployees,
  deleteEmployee,
} from "../services/employee.service";

import type { Employee, Pagination } from "../types/employee.types";

import { useAuth } from "../hooks/useAuth";

const Employees = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [employees, setEmployees] = useState<Employee[]>([]);

  const [loading, setLoading] = useState<boolean>(true);

  const [error, setError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [deleteError, setDeleteError] = useState<string | null>(null);

  // PAGINATION STATES
  const [page, setPage] = useState<number>(1);

  const [limit, setLimit] = useState<number>(10);

  const [search, setSearch] = useState<string>("");

  const [debouncedSearch, setDebouncedSearch] = useState<string>("");

  const [refresh, setRefresh] = useState<number>(0);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // SEARCH DEBOUNCING
  useEffect(() => {
    if (search.trim() === debouncedSearch) {
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [search, debouncedSearch]);

  // FETCH EMPLOYEES
  useEffect(() => {
    let cancelled = false;

    const fetchEmployees = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getPaginatedEmployees({
          page,
          limit,
          search: debouncedSearch,
        });

        if (!cancelled) {
          const lastPage = Math.max(1, result.pagination.totalPages);

          if (page > lastPage) {
            setPage(lastPage);
            return;
          }

          setEmployees(result.data);
          setPagination(result.pagination);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError("Failed to retrieve employees");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchEmployees();

    return () => {
      cancelled = true;
    };
  }, [page, limit, debouncedSearch, refresh]);

  // DELETE EMPLOYEE
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);
      setDeleteError(null);

      await deleteEmployee(id);

      setRefresh((previous) => previous + 1);
    } catch (error) {
      console.error(error);
      setDeleteError("Failed to delete employee");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Employees</h1>

          <p className="subtitle">Manage your company's employees.</p>
        </div>

        {isAdmin && (
          <Link to="/employees/new" className="primary-button">
            + Add employee
          </Link>
        )}
      </div>

      <section className="content-card">
        <h2>Employee list</h2>

        {/* SEARCH AND PAGE SIZE */}
        <div className="employee-toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Search employees..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            className="page-size-select"
            value={limit}
            onChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>

        {deleteError && <p className="error-message">{deleteError}</p>}

        {loading ? (
          <p>Loading employees...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : employees.length === 0 ? (
          <p>No employees found.</p>
        ) : (
          <>
            <div className="table-container">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Full name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Salary</th>
                    <th>Status</th>

                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.id}</td>

                      <td>{employee.fullName}</td>

                      <td>{employee.email}</td>

                      <td>{employee.department}</td>

                      <td>{employee.position}</td>

                      <td>${employee.salary.toLocaleString()}</td>

                      <td>
                        <span
                          className={
                            employee.isActive
                              ? "status-active"
                              : "status-inactive"
                          }
                        >
                          {employee.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {isAdmin && (
                        <td>
                          <div className="action-buttons">
                            <Link
                              to={`/employees/${employee.id}/edit`}
                              className="edit-button"
                            >
                              Edit
                            </Link>

                            <button
                              className="delete-button"
                              disabled={deletingId !== null}
                              onClick={() => handleDelete(employee.id)}
                            >
                              {deletingId === employee.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION CONTROLS */}
            <div className="pagination-container">
              <p>
                Showing {(pagination.page - 1) * pagination.limit + 1}
                {" - "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}
                {" of "}
                {pagination.total} employees
              </p>

              <div className="pagination-buttons">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default Employees;
