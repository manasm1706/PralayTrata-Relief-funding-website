import { useEffect, useMemo, useState } from "react";
import {
  approveCampaignWithdrawal,
  fetchCampaigns,
  fetchWithdrawalRequests,
  getIpfsGatewayLink
} from "../services/blockchain";

function AdminPanelPage({ wallet, onTransaction }) {
  const [requests, setRequests] = useState([]);
  const [campaignMap, setCampaignMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [requestData, campaignData] = await Promise.all([
        fetchWithdrawalRequests(),
        fetchCampaigns()
      ]);

      const map = campaignData.reduce((acc, campaign) => {
        acc[campaign.id] = campaign;
        return acc;
      }, {});

      setCampaignMap(map);
      setRequests(requestData);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingRequests = useMemo(
    () => requests.filter((request) => !request.isApproved),
    [requests]
  );

  const approve = async (requestId) => {
    try {
      const result = await approveCampaignWithdrawal(requestId);
      onTransaction(result.hash);
      await loadData();
    } catch (err) {
      setError(err.message || "Approval failed");
    }
  };

  return (
    <section className="page-panel">
      <h2>Admin Panel</h2>
      <p>Admin wallet: {wallet}</p>
      {error ? <div className="alert error-alert">{error}</div> : null}

      {loading ? (
        <p>Loading requests...</p>
      ) : (
        <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Campaign</th>
                <th>Amount (ETH)</th>
                <th>Proof</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="6">No withdrawal requests found.</td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.id}</td>
                    <td>
                      #{request.campaignId} {campaignMap[request.campaignId]?.title || "Unknown"}
                    </td>
                    <td>{request.amountEth}</td>
                    <td>
                      <a href={getIpfsGatewayLink(request.proofHash)} target="_blank" rel="noreferrer">
                        View Proof
                      </a>
                    </td>
                    <td>{request.isApproved ? "Approved" : "Pending"}</td>
                    <td>
                      {!request.isApproved ? (
                        <button className="btn" onClick={() => approve(request.id)}>
                          Approve
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <p className="subtle">Pending requests: {pendingRequests.length}</p>
        </section>
      )}
    </section>
  );
}

export default AdminPanelPage;
