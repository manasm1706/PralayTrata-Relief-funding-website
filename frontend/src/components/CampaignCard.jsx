import { Link } from "react-router-dom";
import { toShortAddress } from "../services/blockchain";

function CampaignCard({ campaign }) {
  return (
    <article className="campaign-card">
      <div className="campaign-head">
        <h3>{campaign.title}</h3>
        <span className={`badge ${campaign.isActive ? "status-active" : "status-complete"}`}>
          {campaign.isActive ? "Active" : "Completed"}
        </span>
      </div>
      <p>{campaign.description}</p>

      <div className="campaign-meta">
        <span>NGO: {toShortAddress(campaign.ngo)}</span>
        <span>Funded: {campaign.progressPercent}%</span>
      </div>

      <div className="progress-wrap">
        <div className="progress-bar">
          <div style={{ width: `${campaign.progressPercent}%` }} />
        </div>
        <small>
          {campaign.collectedAmountEth} / {campaign.targetAmountEth} ETH ({campaign.progressPercent}%)
        </small>
      </div>

      <div className="card-actions">
        <Link to={`/campaign/${campaign.id}`} className="btn secondary">
          Details
        </Link>
      </div>
    </article>
  );
}

export default CampaignCard;
