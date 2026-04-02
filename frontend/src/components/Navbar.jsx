import { Link, NavLink } from "react-router-dom";
import { toShortAddress } from "../services/blockchain";

function Navbar({ wallet, isAdmin, onConnect }) {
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
        <NavLink to="/create">Create Campaign</NavLink>
        <NavLink to="/donor">Donor Dashboard</NavLink>
        {isAdmin ? <NavLink to="/admin">Admin Panel</NavLink> : null}
      </nav>

      <div className="wallet-box">
        {wallet ? (
          <span className="wallet-address">{toShortAddress(wallet)}</span>
        ) : (
          <button className="btn" onClick={onConnect}>Connect Wallet</button>
        )}
      </div>
    </header>
  );
}

export default Navbar;
