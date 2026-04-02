import { useMemo, useState } from "react";
import TransactionModal from "./TransactionModal";
import TransactionRow from "./TransactionRow";

function TransactionLog({ rows, loading, onRefresh }) {
  const [selectedRow, setSelectedRow] = useState(null);

  const orderedRows = useMemo(
    () => [...rows].sort((a, b) => b.blockNumber - a.blockNumber),
    [rows]
  );

  return (
    <section className="tx-log-wrap">
      <div className="section-head">
        <h3>On-Chain Transaction Log</h3>
        <button className="btn secondary" onClick={onRefresh}>
          Refresh
        </button>
      </div>

      {loading ? <div className="spinner" aria-label="Loading transactions" /> : null}

      {!loading && orderedRows.length === 0 ? (
        <div className="empty-state">No transactions yet.</div>
      ) : null}

      <div className="tx-list">
        {orderedRows.map((row, index) => (
          <TransactionRow
            key={`${row.txHash}-${index}`}
            row={row}
            onOpenDetails={setSelectedRow}
          />
        ))}
      </div>

      <TransactionModal
        isOpen={Boolean(selectedRow)}
        row={selectedRow}
        onClose={() => setSelectedRow(null)}
      />
    </section>
  );
}

export default TransactionLog;
