const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  // 🔁 USE PROXY ADDRESS FROM deploy-v1 OUTPUT
  const PROXY_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  console.log("Upgrading proxy:", PROXY_ADDRESS);
  console.log("Upgrader:", deployer.address);

  const TokenVaultV2 = await ethers.getContractFactory("TokenVaultV2");

  const upgraded = await upgrades.upgradeProxy(
    PROXY_ADDRESS,
    TokenVaultV2,
    {
      call: {
        fn: "initializeV2",
        args: [800], // 8% annual yield
      },
    }
  );

  await upgraded.deployed();

  console.log("✅ Proxy upgraded to TokenVault V2");
  console.log("Yield rate (bps):", (await upgraded.yieldRateBps()).toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
