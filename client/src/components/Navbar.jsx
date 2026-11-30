import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY, notifyAuthChanged } from "../utils/api";

export default function Navbar() {
  const { books } = useReadingList();
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(
    () => Boolean(localStorage.getItem(AUTH_TOKEN_KEY)),
  );

  useEffect(() => {
    const syncAuthentication = () => setAuthenticated(Boolean(localStorage.getItem(AUTH_TOKEN_KEY)));
    window.addEventListener("auth-changed", syncAuthentication);
    window.addEventListener("storage", syncAuthentication);
    return () => {
      window.removeEventListener("auth-changed", syncAuthentication);
      window.removeEventListener("storage", syncAuthentication);
    };
  }, []);

  function signOut() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    notifyAuthChanged();
    navigate("/");
  }

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link className="navbar-brand" to="/">The Reading Room</Link>
      <div className="navbar-links">
        <Link to="/">Catalog</Link>
        <Link to="/reading-list">Reading list <span className="reading-list-count">{books.length}</span></Link>
        <Link to="/booking">Book a space</Link>
        {authenticated ? (
          <button className="nav-button" type="button" onClick={signOut}>Sign out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link className="nav-register" to="/register">Create account</Link>
          </>
        )}
      </div>
    </nav>
  );
}
