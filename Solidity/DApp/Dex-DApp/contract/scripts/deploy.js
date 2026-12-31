const hre = require("hardhat");

async function main() {
  
  //Token A Contract --->
  const ContractTwo = await hre.ethers.getContractFactory("TokenA");

  const contractTwo = await ContractTwo.deploy();

  await contractTwo.waitForDeployment();

  const addressTwo = await contractTwo.getAddress();

  console.log("TokenA Contract deployed to:", addressTwo);

//Token B Contract --->
  const ContractThree = await hre.ethers.getContractFactory("TokenB");

  const contractThree = await ContractThree.deploy();

  await contractThree.waitForDeployment();

  const addressThree = await contractThree.getAddress();

  console.log("TopkenB Contract deployed to:", addressThree);

  //DEX Contract --->
  const ContractOne = await hre.ethers.getContractFactory("Dex");

  const contractOne = await ContractOne.deploy(addressTwo, addressThree);

  await contractOne.waitForDeployment();

  const addressOne = await contractOne.getAddress();

  console.log("DEX Contract deployed to:", addressOne);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
