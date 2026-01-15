const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("Security – Storage & Selector Safety", function () {
  let vault, owner, user;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    // Deploy V1
    const V1 = await ethers.getContractFactory("TokenVaultV1");
    const proxy = await upgrades.deployProxy(
      V1,
      [owner.address, 500],
      { initializer: "initialize", kind: "uups" }
    );

    // Deposit in V1
    await proxy.connect(user).deposit({
      value: ethers.utils.parseEther("1"),
    });

    // Upgrade → V2
    const V2 = await ethers.getContractFactory("TokenVaultV2");
    await upgrades.upgradeProxy(proxy, V2, {
      call: { fn: "initializeV2", args: [800] },
    });

    // Upgrade → V3
    const V3 = await ethers.getContractFactory("TokenVaultV3");
    vault = await upgrades.upgradeProxy(proxy, V3, {
      call: { fn: "initializeV3", args: [60] },
    });
  });

  it("✅ should preserve user balances across upgrades", async function () {
    const balance = await vault.balances(user.address);
    expect(balance).to.equal(ethers.utils.parseEther("0.95")); // after 5% fee
  });

  it("✅ should preserve total deposits across upgrades", async function () {
    const total = await vault.totalDeposits();
    expect(total).to.equal(ethers.utils.parseEther("0.95"));
  });

  it("✅ should not overwrite new storage variables", async function () {
    expect(await vault.withdrawalDelay()).to.equal(60);
    expect(await vault.yieldRateBps()).to.equal(800);
  });

  it("✅ should not have function selector collisions", async function () {
    await vault.connect(user).requestWithdraw(
      ethers.utils.parseEther("0.1")
    );

    const pending = await vault.pendingWithdrawAmount(user.address);
    expect(pending).to.equal(ethers.utils.parseEther("0.1"));
  });
});
