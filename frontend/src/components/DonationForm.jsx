import { useState } from "react";

function DonationForm({ onDonate, disabled }) {
  const [amountEth, setAmountEth] = useState("0.01");

  const submit = async (event) => {
    event.preventDefault();
    await onDonate(amountEth);
  };

  return (
    <form className="form-panel" onSubmit={submit}>
      <h4>Donate to This Campaign</h4>
      <label>
        ETH Amount
        <input
          type="number"
          min="0.0001"
          step="0.0001"
          value={amountEth}
          onChange={(event) => setAmountEth(event.target.value)}
          required
        />
      </label>
      <button className="btn" type="submit" disabled={disabled}>
        Donate ETH
      </button>
    </form>
  );
}

export default DonationForm;
