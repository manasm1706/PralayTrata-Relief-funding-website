import { useMemo, useState } from "react";
import {
  formatTimestamp,
  formatWeiToEth,
  getTxExplorerLink,
  toShortAddress
} from "../services/blockchain";

function TransactionModal({ isOpen, row, onClose }) {
  const [copied, setCopied] = useState(false);

  const txLink = useMemo(() => getTxExplorerLink(row?.txHash), [row?.txHash]);

  if (!isOpen || !row) return null;

  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(row.txHash || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div className="transaction-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h3>Transaction Details</h3>
          <button className="btn icon-btn" onClick={onClose} title="Close dialog">
            x
          </button>
        </div>

        <div className="details-grid">
          <div>
            <strong>Event Type</strong>
            <p>{row.eventType || row.type || "-"}</p>
          </div>
          <div>
            <strong>From Address</strong>
            <p>{row.from ? toShortAddress(row.from) : "-"}</p>
          </div>
          <div>
            <strong>Campaign ID</strong>
            <p>{row.campaignId ?? row.args?.campaignId ?? "-"}</p>
          </div>
          <div>
            <strong>Amount (ETH)</strong>
            <p>{formatWeiToEth(row.amountWei ?? row.args?.amount)}</p>
          </div>
          <div>
            <strong>Block Number</strong>
            <p>{row.blockNumber ?? "-"}</p>
          </div>
          <div>
            <strong>Timestamp</strong>
            <p>{row.timestampLabel || formatTimestamp(row.timestamp)}</p>
          </div>
        </div>

        <div className="tx-hash-panel">
          <div>
            <strong>Transaction Hash</strong>
            <p className="mono-text">{row.txHash || "-"}</p>
          </div>
          <div className="hash-actions">
            <button className="btn secondary" onClick={copyHash}>
              {copied ? "Copied" : "Copy"}
            </button>
            {txLink ? (
              <a className="btn" href={txLink} target="_blank" rel="noreferrer" title="View on blockchain">
                Open
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionModal;
