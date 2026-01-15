// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./TokenVaultV1.sol";

contract TokenVaultV2 is TokenVaultV1 {
    // ======== NEW ROLES (V2) ========
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    // ======== NEW STORAGE VARIABLES (V2) ========
    uint256 public yieldRateBps; // yield rate in basis points
    mapping(address => uint256) public lastYieldClaim;
    bool public depositsPaused; // pause state for deposits

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @dev Reinitializer for V2
     */
    function initializeV2(uint256 _yieldRateBps) public reinitializer(2) {
        yieldRateBps = _yieldRateBps;
        depositsPaused = false;

        _grantRole(PAUSER_ROLE, msg.sender);
    }

    /**
     * @dev Pause deposits (only PAUSER_ROLE)
     */
    function pauseDeposits() external onlyRole(PAUSER_ROLE) {
        depositsPaused = true;
    }

    /**
     * @dev Unpause deposits (only PAUSER_ROLE)
     */
    function unpauseDeposits() external onlyRole(PAUSER_ROLE) {
        depositsPaused = false;
    }

    /**
     * @dev Internal yield calculation (no compounding)
     */
    function _calculateYield(address user) internal view returns (uint256) {
        uint256 lastClaim = lastYieldClaim[user];

        if (lastClaim == 0) {
            return 0;
        }

        uint256 timeElapsed = block.timestamp - lastClaim;

        return (balances[user] * yieldRateBps * timeElapsed)
            / (365 days * 10000);
    }

    /**
     * @dev Claim accumulated yield
     */
    function claimYield() external {
        uint256 yieldAmount = _calculateYield(msg.sender);
        require(yieldAmount > 0, "No yield available");

        lastYieldClaim[msg.sender] = block.timestamp;

        balances[msg.sender] += yieldAmount;
        totalDeposits += yieldAmount;
    }

    /**
     * @dev Override deposit to enforce pause + initialize yield tracking
     */
    function deposit() public payable override {
        require(!depositsPaused, "Deposits are paused");

        super.deposit();

        if (lastYieldClaim[msg.sender] == 0) {
            lastYieldClaim[msg.sender] = block.timestamp;
        }
    }

    // ======== STORAGE GAP (V2) ========
    uint256[48] private __gapV2;
}
