import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isStaff =
    user && (user.role === "librarian" || user.role === "super_admin");

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          BookNest
        </Link>

        <nav className="nav-links">
          <Link to="/" className="btn btn-outline">
            Catalog
          </Link>

          {user && (
            <Link to="/my-borrows" className="btn btn-outline">
              My Borrows
            </Link>
          )}

          {isStaff && (
            <Link to="/admin" className="btn btn-primary">
              Dashboard
            </Link>
          )}

          {user ? (
            <>
              <span className="nav-user">
                {user.full_name} ({user.role})
              </span>
              <button onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}