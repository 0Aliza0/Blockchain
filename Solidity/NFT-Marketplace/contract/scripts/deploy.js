const hre = require('hardhat');

async function main() {
    const nft = await hre.ethers.deployContract('NFT', [0]);
    await nft.waitForDeployment();
    console.log('NFT:', await nft.getAddress());

    const market = await hre.ethers.deployContract('MarketPlace', [2]);
    await market.waitForDeployment();
    console.log('MarketPlace:', await market.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});