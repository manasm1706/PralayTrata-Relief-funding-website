import { Link } from "react-router-dom";

function CampaignCard({ campaign }) {
  return (
    <article className="campaign-card">
      <h3>{campaign.title}</h3>
      <p>{campaign.description}</p>

      <div className="campaign-meta">
        <span>NGO: {campaign.ngo}</span>
        <span>Status: {campaign.isActive ? "Active" : "Completed"}</span>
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
