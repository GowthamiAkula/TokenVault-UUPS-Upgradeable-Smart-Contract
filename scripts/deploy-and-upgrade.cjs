const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  // 1️⃣ Deploy V1 proxy
  const TokenVaultV1 = await ethers.getContractFactory("TokenVaultV1");

  const proxy = await upgrades.deployProxy(
    TokenVaultV1,
    [deployer.address, 500],
    { initializer: "initialize", kind: "uups" }
  );

  await proxy.deployed();
  console.log("V1 Proxy deployed at:", proxy.address);

  // 2️⃣ Upgrade to V2
  const TokenVaultV2 = await ethers.getContractFactory("TokenVaultV2");

  const upgraded = await upgrades.upgradeProxy(
    proxy.address,
    TokenVaultV2,
    {
      call: {
        fn: "initializeV2",
        args: [800], // 8% yield
      },
    }
  );

  await upgraded.deployed();
  console.log("Proxy upgraded to V2 successfully");

  // 3️⃣ Verify new state
  const rate = await upgraded.yieldRateBps();
  console.log("Yield rate (bps):", rate.toString());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
