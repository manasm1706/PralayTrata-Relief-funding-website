import { useState } from "react";

function WithdrawalRequestForm({ onSubmitRequest, disabled }) {
  const [amountEth, setAmountEth] = useState("0.01");
  const [file, setFile] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    if (!file) {
      throw new Error("Please upload proof file before requesting withdrawal.");
    }

    await onSubmitRequest({ amountEth, file });
  };

  return (
    <form className="form-panel" onSubmit={submit}>
      <h4>Request Withdrawal With Proof</h4>
      <label>
        Withdrawal Amount (ETH)
        <input
          type="number"
          min="0.0001"
          step="0.0001"
          value={amountEth}
          onChange={(event) => setAmountEth(event.target.value)}
          required
        />
      </label>

      <label>
        Proof File (bill/report/photo)
        <input
          type="file"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
          required
        />
      </label>

      <button className="btn warning" type="submit" disabled={disabled}>
        Submit Withdrawal Request
      </button>
    </form>
  );
}

export default WithdrawalRequestForm;
