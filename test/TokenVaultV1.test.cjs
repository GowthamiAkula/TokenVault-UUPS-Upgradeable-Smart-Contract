const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("TokenVaultV1", function () {
  let vault;
  let owner, user;
  const feeBps = 500; // 5%

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    const TokenVaultV1 = await ethers.getContractFactory("TokenVaultV1");
    vault = await upgrades.deployProxy(
      TokenVaultV1,
      [owner.address, feeBps],
      { initializer: "initialize", kind: "uups" }
    );

    await vault.deployed();
  });

  it("should initialize with correct admin and fee", async function () {
    expect(await vault.depositFeeBps()).to.equal(feeBps);
    expect(
      await vault.hasRole(await vault.DEFAULT_ADMIN_ROLE(), owner.address)
    ).to.equal(true);
  });

  it("should allow deposit with fee deduction", async function () {
    const depositAmount = ethers.utils.parseEther("1");

    await vault.connect(user).deposit({ value: depositAmount });

    const expectedCredit =
      depositAmount.sub(depositAmount.mul(feeBps).div(10000));

    expect(await vault.balances(user.address)).to.equal(expectedCredit);
    expect(await vault.totalDeposits()).to.equal(expectedCredit);
  });

  it("should allow withdrawal of deposited funds", async function () {
    const depositAmount = ethers.utils.parseEther("1");

    await vault.connect(user).deposit({ value: depositAmount });

    const credited = await vault.balances(user.address);

    await expect(
      vault.connect(user).withdraw(credited)
    ).to.changeEtherBalance(user, credited);
  });
});
