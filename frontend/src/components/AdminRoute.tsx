import { Navigate, Outlet } from "react-router";

import { useAuth } from "../hooks/useAuth";

const AdminRoute = () => {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return <Navigate to="/employees" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
