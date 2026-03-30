# PralayTrata

PralayTrata is a blockchain-based disaster relief and aid transparency DApp built with Solidity, Truffle, Ganache, React (Vite), ethers.js, MetaMask, and Pinata IPFS.

## Features

- NGO creates transparent on-chain disaster relief campaigns.
- Donors fund campaigns in ETH.
- NGO submits withdrawal requests with proof file pinned to IPFS.
- Admin approves withdrawals on-chain.
- Full event and transaction visibility in frontend tables.

## Project Structure

- `contracts/PralayTrata.sol`
- `migrations/2_deploy_contracts.js`
- `truffle-config.js`
- `frontend/src/components/`
- `frontend/src/pages/`
- `frontend/src/services/blockchain.js`

## 1. Install Prerequisites

1. Install Node.js (LTS).
2. Install Ganache desktop and keep it running on `127.0.0.1:7545`.
3. Install MetaMask extension.
4. Install Truffle globally (optional):

```bash
npm install -g truffle
```

## 2. Install Dependencies

From project root:

```bash
npm install
```

From frontend folder:

```bash
cd frontend
npm install
cd ..
```

## 3. Compile and Deploy Smart Contract

1. Start Ganache and copy one account private key to MetaMask import.
2. In project root:

```bash
npm run compile
npm run migrate
```

3. After deployment, copy deployed contract address from terminal output.

## 4. Frontend Environment Setup

1. Create `.env` inside `frontend/` based on `.env.example`.
2. Set:

- `VITE_CONTRACT_ADDRESS`: deployed contract address.
- `VITE_PINATA_JWT`: Pinata JWT token.
- `VITE_CHAIN_ID`: Ganache chain id (`1337` by default).
- `VITE_RPC_EXPLORER_BASE`: optional tx explorer base URL.

## 5. Run Frontend

```bash
cd frontend
npm run dev
```

Open browser on the Vite URL and connect MetaMask.

## 6. Connect MetaMask to Ganache

1. Add custom network in MetaMask:
- RPC URL: `http://127.0.0.1:7545`
- Chain ID: `1337`
- Symbol: `ETH`
2. Import a Ganache account private key.

## 7. IPFS (Pinata) Proof Upload

- In campaign details page, NGO uploads proof file.
- Frontend sends file to Pinata API.
- Returned `IpfsHash` is stored in contract via `requestWithdrawal`.
- Admin can open proof via Pinata gateway links.

## 8. Sample End-to-End Test Flow

1. NGO account connects wallet.
2. NGO creates campaign from `Create Campaign` page.
3. Donor account connects and donates ETH in campaign details.
4. NGO uploads proof and requests withdrawal.
5. Admin opens `Admin Panel` and approves request.
6. Check transaction logs on home page and donor dashboard.

## Truffle Test

Run:

```bash
npm test
```

This validates create -> donate -> request withdrawal -> approve flow.
