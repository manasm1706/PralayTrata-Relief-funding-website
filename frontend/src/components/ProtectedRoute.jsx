import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, requireApproved = false, children }) {
  const { loading, isAuthenticated, role, isApproved } = useAuth();

  if (loading) {
    return <div className="spinner" aria-label="Loading access control" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(role)) {
    return (
      <section className="page-panel">
        <h3>Unauthorized</h3>
        <p>You do not have permission to access this page.</p>
      </section>
    );
  }

  if (requireApproved && role === "ORGANIZATION" && !isApproved) {
    return (
      <section className="page-panel">
        <h3>Approval Required</h3>
        <p>Your organization is pending approval</p>
      </section>
    );
  }

  return children;
}

export default ProtectedRoute;
