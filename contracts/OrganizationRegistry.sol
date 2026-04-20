// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract OrganizationRegistry {
    address public immutable admin;

    mapping(address => bool) private approvedOrganizations;

    event OrganizationApproved(address indexed org);
    event OrganizationRejected(address indexed org);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function approveOrganization(address org) external onlyAdmin {
        require(org != address(0), "Invalid organization address");

        approvedOrganizations[org] = true;
        emit OrganizationApproved(org);
    }

    function rejectOrganization(address org) external onlyAdmin {
        require(org != address(0), "Invalid organization address");

        approvedOrganizations[org] = false;
        emit OrganizationRejected(org);
    }

    function isApproved(address org) external view returns (bool) {
        return approvedOrganizations[org];
    }
}
