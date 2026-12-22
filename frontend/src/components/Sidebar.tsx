import { NavLink, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";

const Sidebar = () => {
  const { logout } = useAuth();

  const navigate = useNavigate();

 const handleLogout = async () => {
   try {
     await logout();

     navigate("/login");
   } catch (error) {
     console.error(error);

     window.alert("Unable to log out. Please try again.");
   }
 };
  return (
    <aside className="sidebar">
      <h2 className="logo">StaffHub</h2>

      <nav className="navigation">
        <NavLink to="/" end className="nav-item">
          Dashboard
        </NavLink>

        <NavLink to="/employees" className="nav-item">
          Employees
        </NavLink>

        <NavLink to="/departments" className="nav-item">
          Departments
        </NavLink>

        <NavLink to="/settings" className="nav-item">
          Settings
        </NavLink>
      </nav>

      <button type="button" className="logout" onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;
