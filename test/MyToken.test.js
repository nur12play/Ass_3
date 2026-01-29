const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken", function () {
  async function deployFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("MyToken");
    const token = await Token.deploy(1_000_000);
    await token.waitForDeployment();
    return { token, owner, alice, bob };
  }

  it("Basic balance check: owner has totalSupply", async () => {
    const { token, owner } = await deployFixture();
    const total = await token.totalSupply();
    const bal = await token.balanceOf(owner.address);
    expect(bal).to.equal(total);
  });

  it("Transfer works and emits Transfer event", async () => {
    const { token, owner, alice } = await deployFixture();
    const amount = ethers.parseUnits("100", 18);

    await expect(token.transfer(alice.address, amount))
      .to.emit(token, "Transfer")
      .withArgs(owner.address, alice.address, amount);

    expect(await token.balanceOf(alice.address)).to.equal(amount);
  });

  it("Failing transfer: insufficient balance should revert", async () => {
    const { token, alice, bob } = await deployFixture();
    const amount = ethers.parseUnits("1", 18);

    await expect(token.connect(alice).transfer(bob.address, amount)).to.be.reverted;
  });

  it("Edge case: transfer to yourself keeps balance same", async () => {
    const { token, owner } = await deployFixture();
    const before = await token.balanceOf(owner.address);
    const amount = ethers.parseUnits("50", 18);

    await token.transfer(owner.address, amount);

    const after = await token.balanceOf(owner.address);
    expect(after).to.equal(before);
  });

  it("Gas estimation test: estimateGas.transfer > 0", async () => {
    const { token, alice } = await deployFixture();
    const amount = ethers.parseUnits("10", 18);

    const gas = await token.estimateGas.transfer(alice.address, amount);
    expect(gas).to.be.gt(0n);
  });

  it("Negative test: transfer to zero address should revert", async () => {
    const { token } = await deployFixture();
    const amount = ethers.parseUnits("1", 18);

    await expect(token.transfer(ethers.ZeroAddress, amount)).to.be.reverted;
  });
});
