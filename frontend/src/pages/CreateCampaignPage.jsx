import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCampaign } from "../services/blockchain";

function CreateCampaignPage({ wallet, onTransaction }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetAmountEth, setTargetAmountEth] = useState("1");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();

    if (!wallet) {
      setError("Connect your wallet first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await createCampaign({
        title,
        description,
        targetAmountEth
      });

      onTransaction(result.hash);
      setStatus(`Campaign created successfully. Tx: ${result.hash}`);
      navigate("/");
    } catch (err) {
      setError(err.message || "Failed to create campaign");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-panel">
      <h2>Create Relief Campaign (NGO)</h2>
      <p>NGO wallet: {wallet || "Not connected"}</p>

      {status ? <div className="alert success-alert">{status}</div> : null}
      {error ? <div className="alert error-alert">{error}</div> : null}

      <form className="form-panel" onSubmit={submit}>
        <label>
          Campaign Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} required />
        </label>
        <label>
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows="5"
            required
          />
        </label>
        <label>
          Target Amount (ETH)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={targetAmountEth}
            onChange={(event) => setTargetAmountEth(event.target.value)}
            required
          />
        </label>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Campaign"}
        </button>
      </form>
    </section>
  );
}

export default CreateCampaignPage;
