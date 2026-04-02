const PralayTrata = artifacts.require("PralayTrata");

module.exports = async function (deployer) {
  await deployer.deploy(PralayTrata);
};
