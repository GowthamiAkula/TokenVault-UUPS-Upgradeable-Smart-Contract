const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("TokenVaultV3", function () {
  let vault, owner, user;
  const feeBps = 500;
  const yieldRateBps = 800;
  const withdrawDelay = 60;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    const V1 = await ethers.getContractFactory("TokenVaultV1");
    const proxy = await upgrades.deployProxy(
      V1,
      [owner.address, feeBps],
      { initializer: "initialize", kind: "uups" }
    );

    const V2 = await ethers.getContractFactory("TokenVaultV2");
    await upgrades.upgradeProxy(proxy.address, V2, {
      call: { fn: "initializeV2", args: [yieldRateBps] },
    });

    const V3 = await ethers.getContractFactory("TokenVaultV3");
    vault = await upgrades.upgradeProxy(proxy.address, V3, {
      call: { fn: "initializeV3", args: [withdrawDelay] },
    });
  });

  it("should set withdrawal delay correctly", async function () {
    expect((await vault.withdrawalDelay()).toNumber()).to.equal(withdrawDelay);
  });

  it("should allow user to request withdrawal", async function () {
    await vault.connect(user).deposit({
      value: ethers.utils.parseEther("1"),
    });

    await vault
      .connect(user)
      .requestWithdraw(ethers.utils.parseEther("0.5"));

    expect(
      await vault.pendingWithdrawAmount(user.address)
    ).to.equal(ethers.utils.parseEther("0.5"));
  });

  it("should not allow withdrawal before delay", async function () {
    await vault.connect(user).deposit({
      value: ethers.utils.parseEther("1"),
    });

    await vault
      .connect(user)
      .requestWithdraw(ethers.utils.parseEther("0.5"));

    await expect(
      vault.connect(user).executeWithdraw()
    ).to.be.revertedWith("Withdrawal locked");
  });

  it("should allow withdrawal after delay", async function () {
    await vault.connect(user).deposit({
      value: ethers.utils.parseEther("1"),
    });

    await vault
      .connect(user)
      .requestWithdraw(ethers.utils.parseEther("0.5"));

    await ethers.provider.send("evm_increaseTime", [withdrawDelay + 1]);
    await ethers.provider.send("evm_mine");

    await expect(
      vault.connect(user).executeWithdraw()
    ).to.changeEtherBalance(user, ethers.utils.parseEther("0.5"));
  });

  it("should allow emergency withdraw by admin", async function () {
    await vault.connect(user).deposit({
      value: ethers.utils.parseEther("1"),
    });

    await expect(
      vault.emergencyWithdraw(owner.address)
    ).to.not.be.reverted;
  });

  it("should block emergency withdraw for non-admin", async function () {
    await expect(
      vault.connect(user).emergencyWithdraw(user.address)
    ).to.be.reverted;
  });
});
