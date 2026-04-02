import { useState } from "react";

function RoleSelection({ onSelectRole }) {
  const [role, setRole] = useState("DONOR");

  return (
    <section className="page-panel auth-panel">
      <h2>Select Your Role</h2>
      <p>Choose your account type for PralayTrata.</p>

      <div className="role-grid">
        <button
          className={`role-card ${role === "DONOR" ? "selected" : ""}`}
          onClick={() => setRole("DONOR")}
        >
          <strong>Donor</strong>
          <span>View campaigns, donate, and track your donation history.</span>
        </button>

        <button
          className={`role-card ${role === "ORGANIZATION" ? "selected" : ""}`}
          onClick={() => setRole("ORGANIZATION")}
        >
          <strong>Organization</strong>
          <span>Create campaigns and request withdrawals after admin approval.</span>
        </button>
      </div>

      <button className="btn" onClick={() => onSelectRole(role)}>
        Continue as {role === "DONOR" ? "Donor" : "Organization"}
      </button>
    </section>
  );
}

export default RoleSelection;
