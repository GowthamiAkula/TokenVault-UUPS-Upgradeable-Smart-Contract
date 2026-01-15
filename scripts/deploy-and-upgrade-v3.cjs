const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deployer:", deployer.address);

  // =============================
  // 1️⃣ Deploy V1
  // =============================
  const TokenVaultV1 = await ethers.getContractFactory("TokenVaultV1");

  const proxy = await upgrades.deployProxy(
    TokenVaultV1,
    [deployer.address, 500], // admin, 5% fee
    {
      initializer: "initialize",
      kind: "uups",
    }
  );

  console.log("V1 Proxy deployed at:", proxy.address);

  // =============================
  // 2️⃣ Upgrade to V2
  // =============================
  const TokenVaultV2 = await ethers.getContractFactory("TokenVaultV2");

  const v2 = await upgrades.upgradeProxy(proxy.address, TokenVaultV2, {
    call: {
      fn: "initializeV2",
      args: [800], // 8% yield
    },
  });

  console.log("Upgraded to V2");

  // =============================
  // 3️⃣ Upgrade to V3
  // =============================
  const TokenVaultV3 = await ethers.getContractFactory("TokenVaultV3");

  const v3 = await upgrades.upgradeProxy(v2.address, TokenVaultV3, {
    call: {
      fn: "initializeV3",
      args: [60], // 60 sec withdrawal delay
    },
  });

  console.log("Upgraded to V3");
  console.log("Withdrawal delay:", (await v3.withdrawalDelay()).toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
