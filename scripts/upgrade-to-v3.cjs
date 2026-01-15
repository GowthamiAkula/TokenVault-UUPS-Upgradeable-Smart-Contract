const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  // 🔁 SAME proxy address used for V1 → V2
  const PROXY_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  console.log("Upgrading proxy to V3:", PROXY_ADDRESS);
  console.log("Upgrader:", deployer.address);

  const TokenVaultV3 = await ethers.getContractFactory("TokenVaultV3");

  const upgraded = await upgrades.upgradeProxy(
    PROXY_ADDRESS,
    TokenVaultV3,
    {
      call: {
        fn: "initializeV3",
        args: [60], // withdrawal delay in seconds
      },
    }
  );

  console.log("✅ Proxy upgraded to TokenVault V3");
  console.log(
    "Withdrawal delay:",
    (await upgraded.withdrawalDelay()).toString(),
    "seconds"
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
