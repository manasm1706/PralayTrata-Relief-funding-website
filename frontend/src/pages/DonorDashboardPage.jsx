import { useEffect, useMemo, useState } from "react";
import { fetchAllEvents, toShortAddress } from "../services/blockchain";

function DonorDashboardPage({ wallet }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchAllEvents();
        setEvents(data);
      } catch (err) {
        setError(err.message || "Failed to load donor transactions");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const myDonations = useMemo(() => {
    if (!wallet) return [];

    return events.filter(
      (event) =>
        event.type === "DonationReceived" &&
        String(event.args?.donor || "").toLowerCase() === wallet.toLowerCase()
    );
  }, [events, wallet]);

  return (
    <section className="page-panel">
      <h2>Donor Dashboard</h2>
      <p>Your wallet: {wallet ? toShortAddress(wallet) : "Not connected"}</p>

      {error ? <div className="alert error-alert">{error}</div> : null}

      {loading ? (
        <p>Loading your donations...</p>
      ) : (
        <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Campaign ID</th>
                <th>Amount (Wei)</th>
                <th>Tx Hash</th>
              </tr>
            </thead>
            <tbody>
              {myDonations.length === 0 ? (
                <tr>
                  <td colSpan="3">No donations found for your wallet.</td>
                </tr>
              ) : (
                myDonations.map((donation, index) => (
                  <tr key={`${donation.txHash}-${index}`}>
                    <td>{String(donation.args?.campaignId ?? "")}</td>
                    <td>{String(donation.args?.amount ?? "")}</td>
                    <td>{donation.txHash}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}
    </section>
  );
}

export default DonorDashboardPage;
