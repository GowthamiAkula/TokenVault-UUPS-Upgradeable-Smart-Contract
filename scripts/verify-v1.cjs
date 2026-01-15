const { ethers, upgrades } = require("hardhat");

async function main() {
  const [user] = await ethers.getSigners();

  // ⚠️ PASTE THE PROXY ADDRESS YOU GOT FROM DEPLOY OUTPUT
  const PROXY_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
    //const PROXY_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  const vault = await ethers.getContractAt(
    "TokenVaultV1",
    PROXY_ADDRESS
  );

  console.log("Proxy address:", PROXY_ADDRESS);

  // Read initial values
  const fee = await vault.depositFeeBps();
  console.log("Deposit fee (bps):", fee.toString());

  // Deposit 1 ETH
  const depositTx = await vault.deposit({
    value: ethers.parseEther("1"),
  });
  await depositTx.wait();

  // Read balances
  const balance = await vault.balances(user.address);
  const total = await vault.totalDeposits();

  console.log("User credited balance:", ethers.formatEther(balance));
  console.log("Total deposits:", ethers.formatEther(total));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
