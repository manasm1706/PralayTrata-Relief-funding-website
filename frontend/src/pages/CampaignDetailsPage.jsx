import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DonationForm from "../components/DonationForm";
import WithdrawalRequestForm from "../components/WithdrawalRequestForm";
import {
  donateToCampaign,
  fetchCampaignById,
  fetchDonations,
  getIpfsGatewayLink,
  requestCampaignWithdrawal,
  toShortAddress,
  uploadFileToPinata
} from "../services/blockchain";

function CampaignDetailsPage({ wallet, role, isApproved, onTransaction }) {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [donations, setDonations] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [campaignData, donationData] = await Promise.all([
        fetchCampaignById(id),
        fetchDonations(id)
      ]);
      setCampaign(campaignData);
      setDonations(donationData.reverse());
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load campaign details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleDonate = async (amountEth) => {
    if (!wallet) {
      setError("Connect your wallet first.");
      return;
    }

    if (role !== "DONOR") {
      setError("Only Donor accounts can donate.");
      return;
    }

    try {
      const result = await donateToCampaign({ campaignId: id, amountEth });
      onTransaction(result.hash);
      setStatus(`Donation successful. Tx: ${result.hash}`);
      await loadData();
    } catch (err) {
      setError(err.message || "Donation failed");
    }
  };

  const handleWithdrawalRequest = async ({ amountEth, file }) => {
    if (!wallet) {
      setError("Connect your wallet first.");
      return;
    }

    if (role !== "ORGANIZATION" || !isApproved) {
      setError("Only approved organizations can request withdrawals.");
      return;
    }

    try {
      setStatus("Uploading proof to IPFS...");
      const proofHash = await uploadFileToPinata(file);

      const result = await requestCampaignWithdrawal({
        campaignId: id,
        amountEth,
        proofHash
      });

      onTransaction(result.hash);
      setStatus(`Withdrawal requested. Proof: ${getIpfsGatewayLink(proofHash)}`);
      await loadData();
    } catch (err) {
      setError(err.message || "Withdrawal request failed");
    }
  };

  const isNgo = wallet && campaign?.ngo && wallet.toLowerCase() === campaign.ngo.toLowerCase();
  const canDonate = role === "DONOR";
  const canRequestWithdrawal = isNgo && role === "ORGANIZATION" && isApproved;

  if (loading) return <p>Loading campaign...</p>;
  if (!campaign) return <p>Campaign not found.</p>;

  return (
    <section className="page-panel">
      <h2>{campaign.title}</h2>
      <p>{campaign.description}</p>

      <div className="campaign-meta-grid">
        <div>
          <strong>NGO</strong>
          <p>{campaign.ngo}</p>
        </div>
        <div>
          <strong>Target</strong>
          <p>{campaign.targetAmountEth} ETH</p>
        </div>
        <div>
          <strong>Collected</strong>
          <p>{campaign.collectedAmountEth} ETH</p>
        </div>
        <div>
          <strong>Status</strong>
          <p>{campaign.isActive ? "Active" : "Completed"}</p>
        </div>
      </div>

      {status ? <div className="alert success-alert">{status}</div> : null}
      {error ? <div className="alert error-alert">{error}</div> : null}
      {!canDonate ? <div className="alert error-alert">Only donors can donate to campaigns.</div> : null}
      {role === "ORGANIZATION" && !isApproved ? (
        <div className="alert error-alert">Your organization is pending approval</div>
      ) : null}

      <div className="split-grid">
        <DonationForm onDonate={handleDonate} disabled={!campaign.isActive || !canDonate} />

        {canRequestWithdrawal ? (
          <WithdrawalRequestForm onSubmitRequest={handleWithdrawalRequest} />
        ) : (
          <div className="form-panel muted">
            <h4>Withdrawal Request</h4>
            <p>
              Only the approved campaign NGO ({toShortAddress(campaign.ngo)}) can request withdrawals.
            </p>
          </div>
        )}
      </div>

      <section className="table-wrap">
        <h3>Donation History</h3>
        <table>
          <thead>
            <tr>
              <th>Donor</th>
              <th>Amount (ETH)</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {donations.length === 0 ? (
              <tr>
                <td colSpan="3">No donations yet.</td>
              </tr>
            ) : (
              donations.map((donation, index) => (
                <tr key={`${donation.donor}-${donation.timestamp}-${index}`}>
                  <td>{toShortAddress(donation.donor)}</td>
                  <td>{donation.amountEth}</td>
                  <td>{new Date(donation.timestamp * 1000).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </section>
  );
}

export default CampaignDetailsPage;
