import { Link, NavLink } from "react-router-dom";
import { toShortAddress } from "../services/blockchain";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const {
    wallet,
    role,
    approvalStatus
  } = useAuth();

  return (
    <header className="navbar">
      <div className="brand-wrap">
        <Link to="/" className="brand">
          PralayTrata
        </Link>
        <span className="badge verified">Verified by Blockchain</span>
      </div>

      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        {!wallet ? <NavLink to="/login">Login</NavLink> : null}
        {wallet && !role ? <NavLink to="/login">Complete Signup</NavLink> : null}
        {role === "DONOR" ? <NavLink to="/donor">Donor Dashboard</NavLink> : null}
        {role === "ORGANIZATION" ? <NavLink to="/organization">My Campaigns</NavLink> : null}
        {role === "ORGANIZATION" ? <NavLink to="/create-campaign">Create Campaign</NavLink> : null}
        {role === "ADMIN" ? <NavLink to="/admin">Admin Panel</NavLink> : null}
      </nav>

      <div className="wallet-box">
        {wallet ? (
          <div className="wallet-info">
            <span className="wallet-address">{toShortAddress(wallet)}</span>
            {role ? <span className="badge status-active">{role}</span> : null}
            {role === "ORGANIZATION" ? (
              <span className={`badge ${approvalStatus === "APPROVED" ? "status-active" : "status-complete"}`}>
                {approvalStatus}
              </span>
            ) : null}
          </div>
        ) : (
          <NavLink className="btn" to="/login">Login</NavLink>
        )}
      </div>
    </header>
  );
}

export default Navbar;
