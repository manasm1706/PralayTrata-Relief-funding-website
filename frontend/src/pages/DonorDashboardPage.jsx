import { useEffect, useMemo, useState } from "react";
import {
  fetchDonationEventsForWallet,
  getTxExplorerLink,
  toShortAddress
} from "../services/blockchain";

function DonorDashboardPage({ wallet }) {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    if (!wallet) {
      setDonations([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchDonationEventsForWallet(wallet);
      setDonations(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load donor transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [wallet]);

  const totalDonationsEth = useMemo(
    () =>
      donations
        .reduce((total, donation) => total + Number(donation.amountEth || 0), 0)
        .toFixed(4),
    [donations]
  );

  const copyHash = async (hash) => {
    try {
      await navigator.clipboard.writeText(hash);
    } catch {
      // Clipboard support can fail on insecure contexts.
    }
  };

  return (
    <section className="page-panel">
      <div className="section-head">
        <div>
          <h2>Donor Dashboard</h2>
          <p>Your wallet: {wallet ? toShortAddress(wallet) : "Not connected"}</p>
        </div>
        <button className="btn secondary" onClick={load}>
          Refresh
        </button>
      </div>

      <section className="stats-grid">
        <article className="stat-card">
          <h4>Total Donations</h4>
          <p>{totalDonationsEth} ETH</p>
        </article>
        <article className="stat-card">
          <h4>Transactions</h4>
          <p>{donations.length}</p>
        </article>
      </section>

      {error ? <div className="alert error-alert">{error}</div> : null}

      {loading ? (
        <div className="spinner" aria-label="Loading donations" />
      ) : (
        <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Campaign ID</th>
                <th>Amount (ETH)</th>
                <th>Timestamp</th>
                <th>Tx Hash</th>
                  <th>Copy</th>
              </tr>
            </thead>
            <tbody>
              {donations.length === 0 ? (
                <tr>
                  <td colSpan="5">No donations found for your wallet</td>
                </tr>
              ) : (
                donations.map((donation, index) => {
                  const txLink = getTxExplorerLink(donation.txHash);

                  return (
                  <tr key={`${donation.txHash}-${index}`}>
                    <td>{donation.campaignId}</td>
                    <td>{Number(donation.amountEth).toFixed(4)}</td>
                    <td>{donation.timestampLabel || "-"}</td>
                    <td>
                      {txLink ? (
                        <a href={txLink} target="_blank" rel="noreferrer" title="View on blockchain">
                          {toShortAddress(donation.txHash)}
                        </a>
                      ) : (
                        toShortAddress(donation.txHash)
                      )}
                    </td>
                    <td>
                      <button
                        className="btn secondary"
                        title="Copy transaction hash"
                        onClick={() => copyHash(donation.txHash)}
                      >
                        Copy
                      </button>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      )}
    </section>
  );
}

export default DonorDashboardPage;
