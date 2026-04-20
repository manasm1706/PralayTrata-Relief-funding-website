// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DonationAudit {

    struct TransactionLog {
        uint256 campaignId;
        address user;
        uint256 amount;
        string actionType; // "DONATION", "WITHDRAWAL"
        uint256 timestamp;
    }

    TransactionLog[] public logs;

    event TransactionRecorded(
        uint256 campaignId,
        address user,
        uint256 amount,
        string actionType,
        uint256 timestamp
    );

    // Record donation or withdrawal
    function recordTransaction(
        uint256 campaignId,
        address user,
        uint256 amount,
        string memory actionType
    ) external {
        logs.push(TransactionLog({
            campaignId: campaignId,
            user: user,
            amount: amount,
            actionType: actionType,
            timestamp: block.timestamp
        }));

        emit TransactionRecorded(
            campaignId,
            user,
            amount,
            actionType,
            block.timestamp
        );
    }

    function getAllTransactions() external view returns (TransactionLog[] memory) {
        return logs;
    }

    function getTransactionCount() external view returns (uint256) {
        return logs.length;
    }
}