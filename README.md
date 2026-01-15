# TokenVault – UUPS Upgradeable Smart Contract

TokenVault is an Ethereum smart contract system built using **Solidity** and **Hardhat**, demonstrating a **UUPS (Universal Upgradeable Proxy Standard)** upgradeable architecture.  
The project evolves through multiple versions (V1 → V2 → V3) while preserving storage, security, and user balances.

This project showcases **real-world upgrade patterns**, **security protections**, and **testing strategies** used in production-grade smart contracts.

---

## 🚀 Features Overview

### 🔹 TokenVault V1
- ETH deposit & withdrawal
- Fee deduction using basis points
- Role-based access control (Admin, Upgrader)
- UUPS proxy compatibility

### 🔹 TokenVault V2
- Yield generation logic (APR based)
- Yield claim mechanism
- Safe upgrade from V1 without storage corruption

### 🔹 TokenVault V3
- Withdrawal delay mechanism
- User withdrawal requests
- Emergency withdrawal (admin only)
- Full backward compatibility with V1 & V2

---

## 🏗 Architecture

```

User
↓
ERC1967 UUPS Proxy
↓
TokenVaultV1 → TokenVaultV2 → TokenVaultV3

```

- **Single proxy address**
- Logic contracts upgraded over time
- Storage preserved across upgrades

---

## 🛠 Tech Stack

- **Solidity 0.8.24**
- **Hardhat**
- **OpenZeppelin Upgradeable Contracts**
- **UUPS Proxy Pattern**
- **Mocha + Chai** for testing

---

## 📂 Project Structure

```

contracts/
├─ TokenVaultV1.sol
├─ TokenVaultV2.sol
└─ TokenVaultV3.sol

scripts/
├─ deploy-v1.cjs
├─ upgrade-to-v2.cjs
├─ deploy-and-upgrade.cjs

test/
├─ TokenVaultV1.test.cjs
├─ TokenVaultV3.test.cjs
├─ Security.test.cjs
└─ StorageAndSelectorSafety.test.cjs

````

---

## ⚙️ Installation

```bash
npm install
````

---

## ▶️ Running Local Blockchain

```bash
npx hardhat node
```

---

## 🚀 Deploy V1 Proxy

```bash
npx hardhat run scripts/deploy-v1.cjs --network localhost
```

---

## 🔁 Upgrade V1 → V2

```bash
npx hardhat run scripts/upgrade-to-v2.cjs --network localhost
```

---

## 🔁 Deploy & Upgrade to V3 (Single Script)

```bash
npx hardhat run scripts/deploy-and-upgrade.cjs --network localhost
```

---

## 🧪 Run Tests

```bash
npx hardhat test
```

### ✔ Test Coverage Includes

* Initialization protection
* Unauthorized upgrade prevention
* Storage layout safety
* Selector safety
* Upgrade balance preservation
* Emergency access control

---

## 🔐 Security Highlights

* `initializer` & `reinitializer` protection
* `UPGRADER_ROLE` enforced upgrades
* Admin-only emergency withdrawal
* Storage gap protection across versions
* Selector collision safety tests

---

## 📌 Key Learnings

* Safe UUPS upgrade patterns
* Managing storage across upgrades
* Writing upgrade-safe Solidity code
* Hardhat + OpenZeppelin upgrade workflow
* Writing security-focused tests

---
