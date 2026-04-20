const OrganizationRegistry = artifacts.require("OrganizationRegistry");
const PralayTrata = artifacts.require("PralayTrata");

module.exports = async function (deployer) {
  await deployer.deploy(OrganizationRegistry);
  const registry = await OrganizationRegistry.deployed();

  await deployer.deploy(PralayTrata, registry.address);
};
