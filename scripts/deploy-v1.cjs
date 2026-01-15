const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deployer:", deployer.address);

  const TokenVaultV1 = await ethers.getContractFactory("TokenVaultV1");

  const proxy = await upgrades.deployProxy(
    TokenVaultV1,
    [deployer.address, 500], // admin, 5% fee
    {
      initializer: "initialize",
      kind: "uups",
    }
  );

  await proxy.deployed();

  console.log("✅ TokenVault V1 Proxy deployed at:", proxy.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
