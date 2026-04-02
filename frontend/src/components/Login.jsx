import { Navigate, useNavigate } from "react-router-dom";
import RoleSelection from "./RoleSelection";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const {
    connect,
    actionLoading,
    error,
    isAuthenticated,
    needsRoleSelection,
    role,
    approvalStatus,
    selectRole
  } = useAuth();

  if (isAuthenticated && !needsRoleSelection) {
    return <Navigate to="/" replace />;
  }

  const handleConnect = async () => {
    const account = await connect();
    if (account) {
      navigate("/login");
    }
  };

  return (
    <section className="page-panel auth-panel">
      <h2>Welcome to PralayTrata</h2>
      <p>Connect your wallet to login or signup.</p>

      {error ? <div className="alert error-alert">{error}</div> : null}

      {!isAuthenticated ? (
        <button className="btn" onClick={handleConnect} disabled={actionLoading}>
          {actionLoading ? "Connecting..." : "Connect MetaMask"}
        </button>
      ) : null}

      {needsRoleSelection ? (
        <RoleSelection onSelectRole={selectRole} />
      ) : null}

      {isAuthenticated && role === "ORGANIZATION" ? (
        <div className="alert success-alert">Organization status: {approvalStatus}</div>
      ) : null}
    </section>
  );
}

export default Login;
