import { useEffect, useMemo, useState } from "react";
import TransactionLog from "./TransactionLog";
import {
  approveCampaignWithdrawal,
  approveOrganization as approveOrganizationOnChain,
  fetchAllEvents,
  fetchCampaigns,
  fetchWithdrawalRequests,
  getIpfsGatewayLink,
  rejectOrganization as rejectOrganizationOnChain,
  toShortAddress
} from "../services/blockchain";
import { useAuth } from "../context/AuthContext";

function AdminPanel({ onTransaction }) {
  const {
    pendingOrganizations,
    approveOrganization,
    rejectOrganization,
    refreshOrganizationApproval
  } = useAuth();
  const [requests, setRequests] = useState([]);
  const [campaignMap, setCampaignMap] = useState({});
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [requestData, campaignData, eventData] = await Promise.all([
        fetchWithdrawalRequests(),
        fetchCampaigns(),
        fetchAllEvents()
      ]);

      const map = campaignData.reduce((acc, campaign) => {
        acc[campaign.id] = campaign;
        return acc;
      }, {});

      setCampaignMap(map);
      setRequests(requestData);
      setEvents(eventData);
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

  const approveWithdrawal = async (requestId) => {
    try {
      const result = await approveCampaignWithdrawal(requestId);
      onTransaction(result.hash);
      await loadData();
    } catch (err) {
      setError(err.message || "Approval failed");
    }
  };

  const approveOrg = async (walletAddress) => {
    try {
      const result = await approveOrganizationOnChain(walletAddress);
      onTransaction(result.hash);
      approveOrganization(walletAddress);
      await refreshOrganizationApproval(walletAddress);
    } catch (err) {
      setError(err.message || "Failed to approve organization");
    }
  };

  const rejectOrg = async (walletAddress) => {
    try {
      const result = await rejectOrganizationOnChain(walletAddress);
      onTransaction(result.hash);
      rejectOrganization(walletAddress);
      await refreshOrganizationApproval(walletAddress);
    } catch (err) {
      setError(err.message || "Failed to reject organization");
    }
  };

  return (
    <section className="page-panel">
      <div className="section-head">
        <h2>Admin Panel</h2>
        <button className="btn secondary" onClick={loadData}>Refresh</button>
      </div>

      {error ? <div className="alert error-alert">{error}</div> : null}

      <section className="table-wrap">
        <h3>Organization Approval Requests</h3>
        <table>
          <thead>
            <tr>
              <th>Wallet</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingOrganizations.length === 0 ? (
              <tr>
                <td colSpan="4">No pending organizations.</td>
              </tr>
            ) : (
              pendingOrganizations.map((org) => (
                <tr key={org.walletAddress}>
                  <td>{toShortAddress(org.walletAddress)}</td>
                  <td>{org.role}</td>
                  <td>{org.approvalStatus}</td>
                  <td className="action-group">
                    <button className="btn" onClick={() => approveOrg(org.walletAddress)}>
                      Approve
                    </button>
                    <button className="btn warning" onClick={() => rejectOrg(org.walletAddress)}>
                      Reject
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {loading ? (
        <div className="spinner" aria-label="Loading admin requests" />
      ) : (
        <section className="table-wrap">
          <h3>Withdrawal Requests</h3>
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
                        <button className="btn" onClick={() => approveWithdrawal(request.id)}>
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
          <p className="subtle">Pending withdrawal requests: {pendingRequests.length}</p>
        </section>
      )}

      <TransactionLog rows={events} loading={loading} onRefresh={loadData} />
    </section>
  );
}

export default AdminPanel;
