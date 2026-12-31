const hre = require("hardhat");

async function main() {

  //Staking Token --->
  const ContractOne = await hre.ethers.getContractFactory("StakingToken");

  const contractOne = await ContractOne.deploy();

  await contractOne.waitForDeployment();

  const addressOne = await contractOne.getAddress();

  console.log("StakingToken Contract deployed to:", addressOne);
  
  //Reward Token --->
  const ContractTwo = await hre.ethers.getContractFactory("RewardToken");

  const contractTwo = await ContractTwo.deploy();

  await contractTwo.waitForDeployment();

  const addressTwo = await contractTwo.getAddress();

  console.log("RewardToken Contract deployed to:", addressTwo);

//Staking --->
  const ContractThree = await hre.ethers.getContractFactory("Staking");

  const contractThree = await ContractThree.deploy(addressOne, addressTwo);

  await contractThree.waitForDeployment();

  const addressThree = await contractThree.getAddress();

  await contractTwo.transfer(contractThree.address , '4000000000000000000000000');

  console.log("Staking Contract deployed to:", addressThree);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
