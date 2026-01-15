const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("Security – Initialization Protection", function () {
  let proxy, owner, attacker;

  beforeEach(async function () {
    [owner, attacker] = await ethers.getSigners();

    const TokenVaultV1 = await ethers.getContractFactory("TokenVaultV1");

    proxy = await upgrades.deployProxy(
      TokenVaultV1,
      [owner.address, 500],
      {
        initializer: "initialize",
        kind: "uups",
      }
    );

    await proxy.deployed();
  });

  it("❌ should NOT allow initialize() to be called again", async function () {
    await expect(
      proxy.initialize(attacker.address, 100)
    ).to.be.reverted;
  });

  it("❌ should NOT allow initializeV2 twice", async function () {
    const TokenVaultV2 = await ethers.getContractFactory("TokenVaultV2");

    const v2 = await upgrades.upgradeProxy(proxy.address, TokenVaultV2, {
      call: { fn: "initializeV2", args: [800] },
    });

    await expect(v2.initializeV2(900)).to.be.reverted;
  });
});
