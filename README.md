# PralayTrata

PralayTrata is a blockchain-based disaster relief DApp with a two-contract architecture:

1. `PralayTrata` for campaign, donation, and withdrawal business logic
2. `OrganizationRegistry` for NGO approval and access control

The app uses Solidity + Truffle + Ganache + React/Vite + ethers.js + MetaMask + Pinata IPFS.

## Two-Contract Architecture

### 1) OrganizationRegistry (new)

File: `contracts/OrganizationRegistry.sol`

Purpose:

- Stores admin (deployer)
- Maintains approved organizations mapping
- Controls NGO verification lifecycle

Key functions:

- `approveOrganization(address org)` (admin only)
- `rejectOrganization(address org)` (admin only)
- `isApproved(address org)` (public view)

Events:

- `OrganizationApproved(address org)`
- `OrganizationRejected(address org)`

### 2) PralayTrata (updated)

File: `contracts/PralayTrata.sol`

Updates made:

- Imports `OrganizationRegistry`
- Stores registry instance in `OrganizationRegistry public registry`
- Constructor now accepts registry address
- `createCampaign` now enforces:

```solidity
require(registry.isApproved(msg.sender), "Not an approved organization");
```

Result:

- Only admin-approved NGOs can create campaigns on-chain

## What The App Does

1. Organizations request NGO role in frontend signup flow.
2. Admin approves/rejects organizations using on-chain registry calls.
3. Approved organizations create campaigns.
4. Donors donate ETH to active campaigns.
5. NGOs request withdrawals with proof documents stored on IPFS.
6. Admin approves withdrawal requests on-chain.
7. Users view event history, transaction details, and donor-specific logs.

## Frontend Functionalities

### Authentication + RBAC

- Wallet login/signup via MetaMask
- Roles:
	- `DONOR`
	- `ORGANIZATION`
	- `ADMIN` (auto-detected from contract admin/deployer)
- Route protection:
	- `/donor` -> only `DONOR`
	- `/organization` -> only `ORGANIZATION`
	- `/create-campaign` -> `ORGANIZATION` + approved on-chain
	- `/admin` -> only `ADMIN`

### Organization approval behavior

- Organization approval requests are tracked in localStorage for UI (`pralaytrata.users.v1`)
- Approval state enforcement for campaign creation is on-chain via `OrganizationRegistry`
- Admin panel Approve/Reject buttons call:
	- `registry.approveOrganization(address)`
	- `registry.rejectOrganization(address)`

### Donor/Org/Admin workflows

- Donors: donate and view personal donation table (campaign, amount, timestamp, tx hash)
- Organizations: see approval state, create campaigns when approved, request withdrawals
- Admin: approve/reject orgs, approve withdrawals, inspect full event log

### Blockchain data UX

- Event log with types, block number, timestamp, and tx links
- Transaction detail modal with copy hash button
- Dashboard cards, loading states, and refresh controls

## Project Structure

- `contracts/OrganizationRegistry.sol`
- `contracts/PralayTrata.sol`
- `migrations/2_deploy_contracts.js`
- `test/pralaytrata.test.js`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/components/AdminPanel.jsx`
- `frontend/src/components/OrganizationDashboard.jsx`
- `frontend/src/components/ProtectedRoute.jsx`
- `frontend/src/services/blockchain.js`
- `frontend/src/contracts/OrganizationRegistryABI.js`

## Prerequisites

1. Node.js (LTS)
2. Ganache (desktop or local RPC at `127.0.0.1:7545`)
3. MetaMask browser extension

Optional:

```bash
npm install -g truffle
```

## Installation

Root dependencies:

```bash
npm install
```

Frontend dependencies:

```bash
cd frontend
npm install
```

## Compile + Deploy

Start Ganache first, then from project root:

```bash
npm run compile
npm run migrate
```

Migration order is now:

1. Deploy `OrganizationRegistry`
2. Deploy `PralayTrata` with `registry.address`

## Frontend Environment Variables

Create `frontend/.env` from `frontend/.env.example`.

Required values:

- `VITE_CONTRACT_ADDRESS` - deployed `PralayTrata` address
- `VITE_REGISTRY_ADDRESS` - deployed `OrganizationRegistry` address
- `VITE_PINATA_JWT` - Pinata JWT
- `VITE_CHAIN_ID` - chain id (`1337` for Ganache default)
- `VITE_RPC_EXPLORER_BASE` - optional tx URL prefix

## Run Frontend

```bash
cd frontend
npm run dev
```

## Tests

Run from project root:

```bash
npm test
```

Contract tests cover:

- Admin approves NGO
- Approved NGO can create campaign
- Non-approved NGO is rejected
- Donation and withdrawal approval flow

Note: tests require local chain availability (`127.0.0.1:7545`).

## End-To-End Demo Flow

1. Deploy both contracts.
2. Login as admin wallet.
3. Login as NGO wallet and select `ORGANIZATION` role.
4. Admin approves NGO in admin panel (on-chain registry call).
5. NGO creates campaign.
6. Donor donates.
7. NGO uploads proof and requests withdrawal.
8. Admin approves withdrawal.

## Context / Limitations

- Access control for campaign creation is now enforced on-chain.
- UI request list for pending organizations is localStorage-backed for demo UX.
- Clearing browser storage resets locally tracked role-request metadata.
- Explorer links depend on `VITE_RPC_EXPLORER_BASE`.
