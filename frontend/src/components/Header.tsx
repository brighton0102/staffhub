import { useAuth } from "../hooks/useAuth";

const Header = () => {
  const { user } = useAuth();

  const fullName = user?.fullName || "Guest";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <header className="header">
      <h3>Employee Management System</h3>

      <div className="user-profile">
        <div className="avatar">{initials}</div>

        <span>{fullName}</span>
      </div>
    </header>
  );
};

export default Header;
