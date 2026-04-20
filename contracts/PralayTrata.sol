// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./OrganizationRegistry.sol";

contract PralayTrata {
    struct Campaign {
        uint256 id;
        string title;
        string description;
        address ngo;
        uint256 targetAmount;
        uint256 collectedAmount;
        bool isActive;
    }

    struct Donation {
        address donor;
        uint256 amount;
        uint256 timestamp;
    }

    struct WithdrawalRequest {
        uint256 id;
        uint256 campaignId;
        uint256 amount;
        string proofHash;
        bool isApproved;
    }

    address public immutable admin;
    OrganizationRegistry public registry;
    uint256 public campaignCount;
    uint256 public withdrawalRequestCount;

    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => Donation[]) private donationsByCampaign;
    mapping(uint256 => WithdrawalRequest) public withdrawalRequests;

    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed ngo,
        string title,
        uint256 targetAmount
    );
    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount,
        uint256 timestamp
    );
    event WithdrawalRequested(
        uint256 indexed requestId,
        uint256 indexed campaignId,
        address indexed ngo,
        uint256 amount,
        string proofHash
    );
    event WithdrawalApproved(
        uint256 indexed requestId,
        uint256 indexed campaignId,
        address indexed approvedBy,
        uint256 amount
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyCampaignNgo(uint256 campaignId) {
        require(campaigns[campaignId].ngo == msg.sender, "Only campaign NGO can call this");
        _;
    }

    modifier validCampaign(uint256 campaignId) {
        require(campaignId > 0 && campaignId <= campaignCount, "Invalid campaign id");
        _;
    }

    constructor(address registryAddress) {
        require(registryAddress != address(0), "Invalid registry address");

        admin = msg.sender;
        registry = OrganizationRegistry(registryAddress);
    }

    function createCampaign(
        string memory title,
        string memory description,
        uint256 targetAmount
    ) external {
        require(bytes(title).length > 0, "Title is required");
        require(bytes(description).length > 0, "Description is required");
        require(targetAmount > 0, "Target amount must be greater than zero");
        require(registry.isApproved(msg.sender), "Not an approved organization");

        campaignCount += 1;

        campaigns[campaignCount] = Campaign({
            id: campaignCount,
            title: title,
            description: description,
            ngo: msg.sender,
            targetAmount: targetAmount,
            collectedAmount: 0,
            isActive: true
        });

        emit CampaignCreated(campaignCount, msg.sender, title, targetAmount);
    }

    function donate(uint256 campaignId) external payable validCampaign(campaignId) {
        Campaign storage campaign = campaigns[campaignId];
        require(campaign.isActive, "Campaign is not active");
        require(msg.value > 0, "Donation amount must be greater than zero");

        campaign.collectedAmount += msg.value;

        donationsByCampaign[campaignId].push(
            Donation({
                donor: msg.sender,
                amount: msg.value,
                timestamp: block.timestamp
            })
        );

        if (campaign.collectedAmount >= campaign.targetAmount) {
            campaign.isActive = false;
        }

        emit DonationReceived(campaignId, msg.sender, msg.value, block.timestamp);
    }

    function requestWithdrawal(
        uint256 campaignId,
        uint256 amount,
        string memory proofHash
    ) external validCampaign(campaignId) onlyCampaignNgo(campaignId) {
        Campaign storage campaign = campaigns[campaignId];
        require(amount > 0, "Amount must be greater than zero");
        require(amount <= campaign.collectedAmount, "Insufficient campaign balance");
        require(bytes(proofHash).length > 0, "Proof hash is required");

        withdrawalRequestCount += 1;

        withdrawalRequests[withdrawalRequestCount] = WithdrawalRequest({
            id: withdrawalRequestCount,
            campaignId: campaignId,
            amount: amount,
            proofHash: proofHash,
            isApproved: false
        });

        emit WithdrawalRequested(
            withdrawalRequestCount,
            campaignId,
            msg.sender,
            amount,
            proofHash
        );
    }

    function approveWithdrawal(uint256 requestId) external onlyAdmin {
        require(
            requestId > 0 && requestId <= withdrawalRequestCount,
            "Invalid request id"
        );

        WithdrawalRequest storage request = withdrawalRequests[requestId];
        require(!request.isApproved, "Withdrawal already approved");

        Campaign storage campaign = campaigns[request.campaignId];
        require(request.amount <= campaign.collectedAmount, "Insufficient campaign balance");

        request.isApproved = true;
        campaign.collectedAmount -= request.amount;

        (bool success, ) = payable(campaign.ngo).call{value: request.amount}("");
        require(success, "Transfer failed");

        emit WithdrawalApproved(requestId, request.campaignId, msg.sender, request.amount);
    }

    function getCampaigns() external view returns (Campaign[] memory) {
        Campaign[] memory result = new Campaign[](campaignCount);

        for (uint256 i = 0; i < campaignCount; i++) {
            result[i] = campaigns[i + 1];
        }

        return result;
    }

    function getDonations(uint256 campaignId)
        external
        view
        validCampaign(campaignId)
        returns (Donation[] memory)
    {
        return donationsByCampaign[campaignId];
    }

    function getWithdrawalRequests() external view returns (WithdrawalRequest[] memory) {
        WithdrawalRequest[] memory result = new WithdrawalRequest[](withdrawalRequestCount);

        for (uint256 i = 0; i < withdrawalRequestCount; i++) {
            result[i] = withdrawalRequests[i + 1];
        }

        return result;
    }
}
