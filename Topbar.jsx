import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Topbar() {
  const { account, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="topbar">
      <Link className="brand" to={account ? '/dashboard' : '/'}>
        <span className="brand-mark">+</span> Doctor <strong>On Click</strong>
      </Link>

      {account ? (
        <div className="topbar-user">
          <NavLink className="nav-link" to="/dashboard">
            Portal
          </NavLink>
          <NavLink className="nav-link" to="/doctors">
            Find Doctors
          </NavLink>
          <NavLink className="nav-link" to="/health-chat">
            Health Chat
          </NavLink>
          <span>{account.fullName}</span>
          <button className="nav-link logout-button" type="button" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      ) : (
        <nav>
          <NavLink className="nav-link" to="/doctors">
            Find Doctors
          </NavLink>
          <NavLink className="nav-link" to="/health-chat">
            Health Chat
          </NavLink>
          <NavLink className="nav-link" to="/login">
            Sign in
          </NavLink>
          <Link className="button button-dark button-small" to="/register">
            Create account <span aria-hidden="true">&#8599;</span>
          </Link>
        </nav>
      )}
    </header>
  );
}
