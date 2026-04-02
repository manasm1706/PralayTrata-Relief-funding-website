import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CampaignCard from "./CampaignCard";
import { fetchCampaigns, toShortAddress } from "../services/blockchain";
import { useAuth } from "../context/AuthContext";

function OrganizationDashboard() {
  const { wallet, isApproved, approvalStatus } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const allCampaigns = await fetchCampaigns();
      setCampaigns(allCampaigns);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load campaigns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const myCampaigns = useMemo(
    () =>
      campaigns.filter(
        (campaign) => campaign.ngo.toLowerCase() === String(wallet || "").toLowerCase()
      ),
    [campaigns, wallet]
  );

  return (
    <section className="page-panel">
      <div className="section-head">
        <div>
          <h2>Organization Dashboard</h2>
          <p>Wallet: {toShortAddress(wallet)}</p>
        </div>
        <button className="btn secondary" onClick={load}>Refresh</button>
      </div>

      <div className="alert success-alert">Approval status: {approvalStatus}</div>

      {!isApproved ? (
        <div className="alert error-alert">Your organization is pending approval</div>
      ) : (
        <Link className="btn" to="/create-campaign">Create Campaign</Link>
      )}

      {error ? <div className="alert error-alert">{error}</div> : null}

      {loading ? (
        <div className="spinner" aria-label="Loading organization campaigns" />
      ) : (
        <div className="campaign-grid">
          {myCampaigns.length === 0 ? <p>No campaigns created yet.</p> : null}
          {myCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}
    </section>
  );
}

export default OrganizationDashboard;
