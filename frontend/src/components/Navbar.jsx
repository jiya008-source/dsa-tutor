import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

const Navbar = () => {
  const { token, logout } = useContext(AppContext);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
  <span className="logo-mark">⚖</span>
  <span className="logo-text">
    <span className="logo-accent">DSA</span>
    <span className="logo-divider">·</span>
    <span className="logo-rest">TUTOR</span>
  </span>
</Link>
      <div className="nav-links">
        <Link to="/">Problems</Link>
        {token && <Link to="/submissions">My submissions</Link>}
        {token ? (
          <button onClick={logout}>Log out</button>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
