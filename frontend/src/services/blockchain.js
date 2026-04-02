import axios from "axios";
import { ethers } from "ethers";
import { PRALAYTRATA_ABI } from "../contracts/PralayTrataABI";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;
const CHAIN_ID = import.meta.env.VITE_CHAIN_ID ? Number(import.meta.env.VITE_CHAIN_ID) : null;

const assertConfigured = () => {
  if (!CONTRACT_ADDRESS) {
    throw new Error("VITE_CONTRACT_ADDRESS is not configured in frontend/.env");
  }
};

const getEthereum = () => {
  if (!window.ethereum) {
    throw new Error("MetaMask not detected. Please install MetaMask.");
  }

  return window.ethereum;
};

const getProvider = () => {
  const ethereum = getEthereum();
  return new ethers.BrowserProvider(ethereum);
};

const normalizeCampaign = (campaign) => {
  const targetWei = BigInt(campaign.targetAmount.toString());
  const collectedWei = BigInt(campaign.collectedAmount.toString());

  return {
    id: Number(campaign.id),
    title: campaign.title,
    description: campaign.description,
    ngo: campaign.ngo,
    targetAmountWei: targetWei,
    collectedAmountWei: collectedWei,
    targetAmountEth: ethers.formatEther(targetWei),
    collectedAmountEth: ethers.formatEther(collectedWei),
    isActive: campaign.isActive,
    progressPercent: targetWei === 0n ? 0 : Math.min(100, Number((collectedWei * 10000n) / targetWei) / 100)
  };
};

const normalizeDonation = (donation) => ({
  donor: donation.donor,
  amountWei: BigInt(donation.amount.toString()),
  amountEth: ethers.formatEther(BigInt(donation.amount.toString())),
  timestamp: Number(donation.timestamp)
});

const normalizeWithdrawal = (request) => ({
  id: Number(request.id),
  campaignId: Number(request.campaignId),
  amountWei: BigInt(request.amount.toString()),
  amountEth: ethers.formatEther(BigInt(request.amount.toString())),
  proofHash: request.proofHash,
  isApproved: request.isApproved
});

const getContract = async (withSigner = false) => {
  assertConfigured();
  const provider = getProvider();

  if (withSigner) {
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, PRALAYTRATA_ABI, signer);
  }

  return new ethers.Contract(CONTRACT_ADDRESS, PRALAYTRATA_ABI, provider);
};

export const connectWallet = async () => {
  const ethereum = getEthereum();
  const provider = getProvider();
  const accounts = await ethereum.request({ method: "eth_requestAccounts" });

  if (CHAIN_ID) {
    const network = await provider.getNetwork();
    if (Number(network.chainId) !== CHAIN_ID) {
      throw new Error(`Wrong network. Please switch MetaMask to chain ID ${CHAIN_ID}.`);
    }
  }

  return accounts[0];
};

export const getCurrentWallet = async () => {
  const ethereum = getEthereum();
  const accounts = await ethereum.request({ method: "eth_accounts" });
  return accounts[0] || null;
};

export const getAdminAddress = async () => {
  const contract = await getContract();
  return contract.admin();
};

export const fetchCampaigns = async () => {
  const contract = await getContract();
  const campaigns = await contract.getCampaigns();
  return campaigns.map(normalizeCampaign);
};

export const fetchCampaignById = async (campaignId) => {
  const campaigns = await fetchCampaigns();
  return campaigns.find((campaign) => campaign.id === Number(campaignId)) || null;
};

export const createCampaign = async ({ title, description, targetAmountEth }) => {
  const contract = await getContract(true);
  const tx = await contract.createCampaign(
    title,
    description,
    ethers.parseEther(targetAmountEth)
  );
  const receipt = await tx.wait();

  return {
    hash: tx.hash,
    blockNumber: receipt.blockNumber
  };
};

export const donateToCampaign = async ({ campaignId, amountEth }) => {
  const contract = await getContract(true);
  const tx = await contract.donate(Number(campaignId), {
    value: ethers.parseEther(amountEth)
  });
  const receipt = await tx.wait();

  return {
    hash: tx.hash,
    blockNumber: receipt.blockNumber
  };
};

export const requestCampaignWithdrawal = async ({ campaignId, amountEth, proofHash }) => {
  const contract = await getContract(true);
  const tx = await contract.requestWithdrawal(
    Number(campaignId),
    ethers.parseEther(amountEth),
    proofHash
  );
  const receipt = await tx.wait();

  return {
    hash: tx.hash,
    blockNumber: receipt.blockNumber
  };
};

export const approveCampaignWithdrawal = async (requestId) => {
  const contract = await getContract(true);
  const tx = await contract.approveWithdrawal(Number(requestId));
  const receipt = await tx.wait();

  return {
    hash: tx.hash,
    blockNumber: receipt.blockNumber
  };
};

export const fetchDonations = async (campaignId) => {
  const contract = await getContract();
  const donations = await contract.getDonations(Number(campaignId));
  return donations.map(normalizeDonation);
};

export const fetchWithdrawalRequests = async () => {
  const contract = await getContract();
  const requests = await contract.getWithdrawalRequests();
  return requests.map(normalizeWithdrawal);
};

const normalizeArgValue = (value) => {
  if (typeof value === "bigint") {
    return value.toString();
  }

  if (Array.isArray(value)) {
    return value.map(normalizeArgValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, normalizeArgValue(nested)])
    );
  }

  return value;
};

const mapEvent = (eventName, log) => ({
  type: eventName,
  txHash: log.transactionHash,
  blockNumber: log.blockNumber,
  args: Object.fromEntries(
    Object.entries(log.args || {})
      .filter(([key]) => Number.isNaN(Number(key)))
      .map(([key, value]) => [key, normalizeArgValue(value)])
  )
});

export const fetchAllEvents = async () => {
  const contract = await getContract();
  const [campaignCreated, donationReceived, withdrawalRequested, withdrawalApproved] = await Promise.all([
    contract.queryFilter(contract.filters.CampaignCreated()),
    contract.queryFilter(contract.filters.DonationReceived()),
    contract.queryFilter(contract.filters.WithdrawalRequested()),
    contract.queryFilter(contract.filters.WithdrawalApproved())
  ]);

  return [
    ...campaignCreated.map((log) => mapEvent("CampaignCreated", log)),
    ...donationReceived.map((log) => mapEvent("DonationReceived", log)),
    ...withdrawalRequested.map((log) => mapEvent("WithdrawalRequested", log)),
    ...withdrawalApproved.map((log) => mapEvent("WithdrawalApproved", log))
  ].sort((a, b) => b.blockNumber - a.blockNumber);
};

export const uploadFileToPinata = async (file) => {
  if (!PINATA_JWT) {
    throw new Error("VITE_PINATA_JWT is not configured in frontend/.env");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
      "Content-Type": "multipart/form-data"
    }
  });

  return response.data.IpfsHash;
};

export const toShortAddress = (address) => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const getTxExplorerLink = (txHash) => {
  const base = import.meta.env.VITE_RPC_EXPLORER_BASE;
  if (!base) return "";
  return `${base}${txHash}`;
};

export const getIpfsGatewayLink = (hash) => `https://gateway.pinata.cloud/ipfs/${hash}`;
