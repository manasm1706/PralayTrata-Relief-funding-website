const OrganizationRegistry = artifacts.require("OrganizationRegistry");
const PralayTrata = artifacts.require("PralayTrata");

contract("PralayTrata", (accounts) => {
  const [admin, ngo, donor, unapprovedNgo] = accounts;

  it("creates campaign, accepts donation, and processes withdrawal", async () => {
    const registry = await OrganizationRegistry.new({ from: admin });
    const contract = await PralayTrata.new(registry.address, { from: admin });

    await registry.approveOrganization(ngo, { from: admin });

    await contract.createCampaign(
      "Flood Relief Assam",
      "Emergency shelter and food kits",
      web3.utils.toWei("2", "ether"),
      { from: ngo }
    );

    await contract.donate(1, {
      from: donor,
      value: web3.utils.toWei("1", "ether")
    });

    let campaigns = await contract.getCampaigns();
    assert.equal(campaigns[0].collectedAmount.toString(), web3.utils.toWei("1", "ether"));

    await contract.requestWithdrawal(
      1,
      web3.utils.toWei("0.4", "ether"),
      "QmProofHash",
      { from: ngo }
    );

    await contract.approveWithdrawal(1, { from: admin });

    const requests = await contract.getWithdrawalRequests();
    assert.equal(requests[0].isApproved, true);
  });

  it("rejects campaign creation for non-approved organization", async () => {
    const registry = await OrganizationRegistry.new({ from: admin });
    const contract = await PralayTrata.new(registry.address, { from: admin });

    try {
      await contract.createCampaign(
        "Unapproved Campaign",
        "Should fail",
        web3.utils.toWei("1", "ether"),
        { from: unapprovedNgo }
      );
      assert.fail("Expected revert for unapproved organization");
    } catch (error) {
      assert.include(error.message, "Not an approved organization");
    }
  });
});
