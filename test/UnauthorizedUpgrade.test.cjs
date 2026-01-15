const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("Security – Unauthorized Upgrade Protection", function () {
  let proxy, owner, attacker;

  beforeEach(async function () {
    [owner, attacker] = await ethers.getSigners();

    // Deploy V1 proxy as owner
    const TokenVaultV1 = await ethers.getContractFactory("TokenVaultV1");
    proxy = await upgrades.deployProxy(
      TokenVaultV1,
      [owner.address, 500],
      {
        initializer: "initialize",
        kind: "uups",
      }
    );
  });

  it("❌ should NOT allow non-upgrader to upgrade contract", async function () {
    const TokenVaultV2 = await ethers.getContractFactory(
      "TokenVaultV2",
      attacker // attacker tries upgrade
    );

    await expect(
      upgrades.upgradeProxy(proxy.address, TokenVaultV2)
    ).to.be.reverted;
  });

  it("✅ should allow upgrader role to upgrade contract", async function () {
    const TokenVaultV2 = await ethers.getContractFactory("TokenVaultV2");

    const upgraded = await upgrades.upgradeProxy(proxy.address, TokenVaultV2, {
      call: { fn: "initializeV2", args: [800] },
    });

    expect(await upgraded.yieldRateBps()).to.equal(800);
  });
});
