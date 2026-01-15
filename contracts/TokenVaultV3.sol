// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./TokenVaultV2.sol";

contract TokenVaultV3 is TokenVaultV2 {
    // ======== NEW STORAGE (V3) ========

    uint256 public withdrawalDelay; // seconds

    mapping(address => uint256) public pendingWithdrawAmount;
    mapping(address => uint256) public withdrawAvailableAt;

    // ======== ROLES (V3) ========
    bytes32 public constant EMERGENCY_ROLE = keccak256("EMERGENCY_ROLE");

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @dev Reinitializer for V3
     */
    function initializeV3(uint256 _withdrawalDelay) public reinitializer(3) {
        withdrawalDelay = _withdrawalDelay;
        _grantRole(EMERGENCY_ROLE, msg.sender);
    }

    /**
     * @dev Request a delayed withdrawal
     */
    function requestWithdraw(uint256 amount) external {
        require(amount > 0, "Invalid amount");
        require(balances[msg.sender] >= amount, "Insufficient balance");

        pendingWithdrawAmount[msg.sender] = amount;
        withdrawAvailableAt[msg.sender] = block.timestamp + withdrawalDelay;
    }

    /**
     * @dev Execute withdrawal after delay
     */
    function executeWithdraw() external {
        uint256 amount = pendingWithdrawAmount[msg.sender];
        require(amount > 0, "No pending withdrawal");
        require(
            block.timestamp >= withdrawAvailableAt[msg.sender],
            "Withdrawal locked"
        );

        pendingWithdrawAmount[msg.sender] = 0;
        withdrawAvailableAt[msg.sender] = 0;

        balances[msg.sender] -= amount;
        totalDeposits -= amount;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "ETH transfer failed");
    }

    /**
     * @dev Emergency withdraw all ETH (admin only)
     */
    function emergencyWithdraw(address to)
        external
        onlyRole(EMERGENCY_ROLE)
    {
        uint256 amount = address(this).balance;
        require(amount > 0, "No ETH available");

        (bool success, ) = payable(to).call{value: amount}("");
        require(success, "ETH transfer failed");
    }

    // ======== STORAGE GAP (V3) ========
    uint256[45] private __gapV3;
}
