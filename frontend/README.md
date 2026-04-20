# PralayTrata Frontend

This frontend is built with React + Vite and plain CSS.

## Setup

1. Create `.env` from `.env.example`.
2. Fill contract and Pinata values.
3. Install packages:

```bash
npm install
```

4. Start app:

```bash
npm run dev
```

## Notes

- Ensure MetaMask is connected to the same Ganache network as contract deployment.
- If contract ABI changes, update `src/contracts/PralayTrataABI.js`.
- Set both contract addresses in `.env`:
	- `VITE_CONTRACT_ADDRESS` for `PralayTrata`
	- `VITE_REGISTRY_ADDRESS` for `OrganizationRegistry`
- Organization approvals are executed on-chain through `OrganizationRegistry`.
