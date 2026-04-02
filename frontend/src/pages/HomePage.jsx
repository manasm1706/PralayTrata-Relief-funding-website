import { useEffect, useMemo, useState } from "react";
import CampaignCard from "../components/CampaignCard";
import TransactionLog from "../components/TransactionLog";
import { fetchAllEvents, fetchCampaigns } from "../services/blockchain";

function HomePage() {
  const [campaigns, setCampaigns] = useState([]);
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [campaignData, eventData] = await Promise.all([fetchCampaigns(), fetchAllEvents()]);
      setCampaigns(campaignData);
      setEvents(eventData);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load campaigns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleCampaigns = useMemo(() => {
    if (filter === "active") return campaigns.filter((item) => item.isActive);
    if (filter === "completed") return campaigns.filter((item) => !item.isActive);
    return campaigns;
  }, [campaigns, filter]);

  return (
    <section>
      <div className="hero">
        <h1>PralayTrata Disaster Relief Platform</h1>
        <p>
          Transparent on-chain disaster aid where every donation and withdrawal is publicly auditable.
        </p>
      </div>

      {error ? <div className="alert error-alert">{error}</div> : null}

      <div className="toolbar">
        <div className="filter-group">
          <button className={`btn ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>All</button>
          <button className={`btn ${filter === "active" ? "active" : ""}`} onClick={() => setFilter("active")}>Active</button>
          <button className={`btn ${filter === "completed" ? "active" : ""}`} onClick={() => setFilter("completed")}>Completed</button>
        </div>
        <button className="btn secondary" onClick={loadData}>Refresh</button>
      </div>

      {loading ? (
        <p>Loading campaigns...</p>
      ) : (
        <div className="campaign-grid">
          {visibleCampaigns.length === 0 ? <p>No campaigns found.</p> : null}
          {visibleCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}

      <TransactionLog rows={events} />
    </section>
  );
}

export default HomePage;
