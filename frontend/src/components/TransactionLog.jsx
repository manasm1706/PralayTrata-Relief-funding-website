import { getIpfsGatewayLink, getTxExplorerLink } from "../services/blockchain";

function TransactionLog({ rows }) {
  return (
    <section className="table-wrap">
      <h3>On-Chain Transaction Log</h3>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Block</th>
            <th>Details</th>
            <th>Transaction</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan="4">No transactions yet.</td>
            </tr>
          ) : (
            rows.map((row, index) => {
              const txLink = getTxExplorerLink(row.txHash);
              const proofHash = row.args?.proofHash;

              return (
                <tr key={`${row.txHash}-${index}`}>
                  <td>{row.type}</td>
                  <td>{row.blockNumber}</td>
                  <td>
                    {proofHash ? (
                      <a href={getIpfsGatewayLink(proofHash)} target="_blank" rel="noreferrer">
                        View Proof (IPFS)
                      </a>
                    ) : (
                      JSON.stringify(row.args)
                    )}
                  </td>
                  <td>
                    {txLink ? (
                      <a href={txLink} target="_blank" rel="noreferrer">
                        Open
                      </a>
                    ) : (
                      row.txHash
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </section>
  );
}

export default TransactionLog;
