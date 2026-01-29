const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("MyTokenModule", (m) => {
  // initialSupply: 1,000,000 токенов (до decimals)
  const token = m.contract("MyToken", [1_000_000]);
  return { token };
});
