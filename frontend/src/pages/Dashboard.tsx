import { useState, useEffect } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Legend,
} from "recharts";

import StatCard from "../components/StatCard";

import { getDashboardStatistics } from "../services/employee.service";

import type { DashboardStatistics } from "../types/employee.types";

const Dashboard = () => {
  const [statistics, setStatistics] = useState<DashboardStatistics | null>(
    null,
  );

  const [loading, setLoading] = useState<boolean>(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchStatistics = async () => {
      try {
        const data = await getDashboardStatistics();

        if (!cancelled) {
          setStatistics(data);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError("Failed to retrieve dashboard statistics");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStatistics();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (!statistics) {
    return <p>No statistics available.</p>;
  }

  // PREPARE PIE CHART DATA
  const statusData = [
    {
      name: "Active",
      value: statistics.activeEmployees,
      fill: "#22c55e",
    },
    {
      name: "Inactive",
      value: statistics.inactiveEmployees,
      fill: "#ef4444",
    },
  ];

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>

          <p className="subtitle">
            Overview of your employee management system.
          </p>
        </div>
      </div>

      {/* STATISTICS CARDS */}
      <div className="statistics-grid">
        <StatCard title="Total Employees" value={statistics.totalEmployees} />

        <StatCard title="Active Employees" value={statistics.activeEmployees} />

        <StatCard
          title="Inactive Employees"
          value={statistics.inactiveEmployees}
        />

        <StatCard
          title="Total Departments"
          value={statistics.totalDepartments}
        />

        <StatCard
          title="Total Salaries"
          value={`$${statistics.totalSalary.toLocaleString()}`}
        />

        <StatCard
          title="Average Salary"
          value={`$${statistics.averageSalary.toFixed(2)}`}
        />
      </div>

      {/* DASHBOARD CHARTS */}
      <div className="dashboard-charts">
        {/* BAR CHART */}
        <section className="chart-card">
          <h2>Employees by Department</h2>

          {statistics.employeesByDepartment.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statistics.employeesByDepartment}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="department" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar dataKey="total" name="Employees" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No departments available.</p>
          )}
        </section>

        {/* PIE CHART */}
        <section className="chart-card">
          <h2>Employee Status</h2>

          {statistics.totalEmployees > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={100}
                  label
                />

                <Tooltip />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No employees available.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
