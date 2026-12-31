const hre = require("hardhat");

async function main() {

  //set admin account --->
  const [deployer] = await hre.ethers.getSigners();
  const admin = deployer.address;

  //MyToken --->
  const ContractOne = await hre.ethers.getContractFactory("MyToken");

  const contractOne = await ContractOne.deploy();

  await contractOne.waitForDeployment();

  const addressOne = await contractOne.getAddress();

  console.log("MyToken Contract deployed to:", addressOne);
  
  //ICO --->
  const ContractTwo = await hre.ethers.getContractFactory("ICO");


  const contractTwo = await ContractTwo.deploy(addressOne, admin);

  await contractTwo.waitForDeployment();

  const addressTwo = await contractTwo.getAddress();

  console.log("ICO Contract deployed to:", addressTwo);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
