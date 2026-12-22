import { Routes, Route } from "react-router";

import DashboardLayout from "./layouts/DashboardLayout";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import AdminRoute from "./components/AdminRoute";

import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Departments from "./pages/Departments";
import Settings from "./pages/Settings";
import AddEmployee from "./pages/AddEmployee";
import EditEmployee from "./pages/EditEmployee";
import Login from "./pages/Login";

import "./App.css";

const App = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Authenticated users only */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="employees" element={<Employees />} />

          <Route path="departments" element={<Departments />} />

          <Route path="settings" element={<Settings />} />

          {/* Administrators only */}
          <Route element={<AdminRoute />}>
            <Route path="employees/new" element={<AddEmployee />} />

            <Route path="employees/:id/edit" element={<EditEmployee />} />
          </Route>

          <Route path="*" element={<h1>404 — Page not found</h1>} />
        </Route>
      </Route>
    </Routes>
  );
};

export default App;
