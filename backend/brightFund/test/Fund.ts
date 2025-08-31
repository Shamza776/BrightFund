import { expect } from "chai";
import { ethers } from "hardhat";

describe("Fund", function () {
  it("should set the deployer as the owner", async function () {
    const [owner] = await ethers.getSigners();
    const Fund = await ethers.getContractFactory("Fund");
    const fund = await Fund.deploy();
    await fund.waitForDeployment();

    expect(await fund.owner()).to.equal(owner.address);
  });

  it("should accept donations", async function () {
    const [_, donor] = await ethers.getSigners();
    const Fund = await ethers.getContractFactory("Fund");
    const fund = await Fund.deploy();
    await fund.waitForDeployment();

    await fund.connect(donor).donate({ value: ethers.parseEther("1") });

    const balance = await ethers.provider.getBalance(fund.target);
    expect(balance).to.equal(ethers.parseEther("1"));
  });

  it("only owner can withdraw", async function () {
    const [owner, donor, attacker] = await ethers.getSigners();
    const Fund = await ethers.getContractFactory("Fund");
    const fund = await Fund.deploy();
    await fund.waitForDeployment();

    await fund.connect(donor).donate({ value: ethers.parseEther("1") });

    // attacker fails
    await expect(
      fund.connect(attacker).withdraw(ethers.parseEther("1"))
    ).to.be.revertedWith("Not owner");

    // owner succeeds
    await expect(
      fund.connect(owner).withdraw(ethers.parseEther("1"))
    ).not.to.be.reverted;
  });
});
