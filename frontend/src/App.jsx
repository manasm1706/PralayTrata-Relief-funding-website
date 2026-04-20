import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPanel from "./components/AdminPanel";
import OrganizationDashboard from "./components/OrganizationDashboard";
import HomePage from "./pages/HomePage";
import CreateCampaignPage from "./pages/CreateCampaignPage";
import CampaignDetailsPage from "./pages/CampaignDetailsPage";
import DonorDashboardPage from "./pages/DonorDashboardPage";
import { useAuth } from "./context/AuthContext";

function App() {
  const { wallet, role, isApproved, approvalStatus, loading, error } = useAuth();
  const [lastTxHash, setLastTxHash] = useState("");

  if (loading) {
    return (
      <div className="app-shell">
        <main className="main-content">
          <div className="spinner" aria-label="Loading authentication" />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        {error ? <div className="alert error-alert">{error}</div> : null}
        {wallet && role ? (
          <div className="alert success-alert">
            Logged in as {role} | Status: {approvalStatus}
          </div>
        ) : null}
        {lastTxHash ? (
          <div className="alert success-alert">
            Last transaction hash: {lastTxHash}
          </div>
        ) : null}

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<HomePage wallet={wallet} />} />
          <Route
            path="/create"
            element={<Navigate to="/create-campaign" replace />}
          />
          <Route
            path="/create-campaign"
            element={
              <ProtectedRoute allowedRoles={["ORGANIZATION"]} requireApproved>
                <CreateCampaignPage
                  wallet={wallet}
                  role={role}
                  isApproved={isApproved}
                  onTransaction={setLastTxHash}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/campaign/:id"
            element={
              <CampaignDetailsPage
                wallet={wallet}
                role={role}
                isApproved={isApproved}
                onTransaction={setLastTxHash}
              />
            }
          />
          <Route
            path="/organization"
            element={
              <ProtectedRoute allowedRoles={["ORGANIZATION"]}>
                <OrganizationDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor"
            element={
              <ProtectedRoute allowedRoles={["DONOR"]}>
                <DonorDashboardPage wallet={wallet} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminPanel onTransaction={setLastTxHash} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
