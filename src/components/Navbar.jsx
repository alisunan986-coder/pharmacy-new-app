import { NavLink } from 'react-router-dom';
import { useDarkMode } from '../context/DarkModeContext.jsx';

const Navbar = () => {
  const { isDark, toggleDark } = useDarkMode();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <span className="navbar-logo">Pharmacy Manager</span>
        <nav className="navbar-links">
          <NavLink to="/" end className="nav-link">
            Dashboard
          </NavLink>
          <NavLink to="/medicines" className="nav-link">
            Medicines
          </NavLink>
          <NavLink to="/sales" className="nav-link">
            Sales
          </NavLink>
        </nav>
      </div>
      <button className="dark-toggle" onClick={toggleDark}>
        {isDark ? 'Light Mode' : 'Dark Mode'}
      </button>
    </header>
  );
};

export default Navbar;


