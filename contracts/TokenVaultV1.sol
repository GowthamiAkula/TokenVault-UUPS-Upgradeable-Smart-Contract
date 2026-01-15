// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

contract TokenVaultV1 is Initializable, AccessControlUpgradeable, UUPSUpgradeable {
    // ======== ROLES ========
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    // ======== STORAGE VARIABLES (V1) ========
    mapping(address => uint256) public balances;
    uint256 public totalDeposits;
    uint256 public depositFeeBps; // fee in basis points (e.g., 500 = 5%)

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @dev Initializer for V1
     */
    function initialize(address admin, uint256 _depositFeeBps) public initializer {
        __AccessControl_init();
        __UUPSUpgradeable_init();

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(UPGRADER_ROLE, admin);

        depositFeeBps = _depositFeeBps;
    }

    /**
     * @dev Deposit ETH into the vault (fee deducted)
     * MUST be public + virtual for upgrades
     */
    function deposit() public virtual payable {
        require(msg.value > 0, "Deposit must be > 0");

        uint256 fee = (msg.value * depositFeeBps) / 10000;
        uint256 creditedAmount = msg.value - fee;

        balances[msg.sender] += creditedAmount;
        totalDeposits += creditedAmount;
    }

    /**
     * @dev Withdraw deposited ETH
     */
    function withdraw(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");
        require(balances[msg.sender] >= amount, "Insufficient balance");

        balances[msg.sender] -= amount;
        totalDeposits -= amount;

        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "ETH transfer failed");
    }

    /**
     * @dev UUPS upgrade authorization
     */
    function _authorizeUpgrade(address newImplementation)
        internal
        override
        onlyRole(UPGRADER_ROLE)
    {}

    // ======== STORAGE GAP ========
    uint256[50] private __gap;
}
