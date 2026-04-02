import { getTxExplorerLink, toShortAddress } from "../services/blockchain";

const EVENT_META = {
  DonationReceived: { icon: "DN", className: "event-donation" },
  WithdrawalRequested: { icon: "WD", className: "event-withdrawal" },
  WithdrawalApproved: { icon: "WD", className: "event-withdrawal" },
  CampaignCreated: { icon: "CP", className: "event-campaign" }
};

function TransactionRow({ row, onOpenDetails }) {
  const meta = EVENT_META[row.type] || { icon: "TX", className: "event-campaign" };
  const txLink = getTxExplorerLink(row.txHash);

  return (
    <article className={`tx-card ${meta.className}`}>
      <div className="tx-main">
        <div className="tx-type">
          <span>{meta.icon}</span>
          <strong>{row.type}</strong>
        </div>
        <p>
          Block #{row.blockNumber} | {row.timestampLabel || "Pending timestamp"}
        </p>
        {row.from ? <p>From: {toShortAddress(row.from)}</p> : null}
      </div>

      <div className="tx-actions">
        <button className="btn secondary" onClick={() => onOpenDetails(row)} title="View full details">
          View Details
        </button>
        {txLink ? (
          <a className="btn" href={txLink} target="_blank" rel="noreferrer" title="View on blockchain">
            Open
          </a>
        ) : null}
      </div>
    </article>
  );
}

export default TransactionRow;
