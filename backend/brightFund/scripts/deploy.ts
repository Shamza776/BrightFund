import { ethers } from "hardhat";

async function main() {
  const Fund = await ethers.getContractFactory("Fund");
  const fund = await Fund.deploy();
  await fund.waitForDeployment();

  console.log(`Fund deployed to: ${fund.target}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
