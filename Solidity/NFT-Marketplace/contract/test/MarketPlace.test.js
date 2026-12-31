const { expect } = require('chai');
const { ethers } = require('hardhat');
const { loadFixture } = require('@nomicfoundation/hardhat-toolbox/network-helpers');

describe('MarketPlace', () => {
    const price = ethers.parseEther('10');
    const total = ethers.parseEther('10.2');
    const fee = total - price;

    async function listedItem() {
        const [owner, seller, buyer] = await ethers.getSigners();
        const nft = await ethers.deployContract('NFT', [0]);
        const market = await ethers.deployContract('MarketPlace', [2]);

        const receipt = await (await nft.connect(seller).mintNFT('ipfs://test')).wait();
        const tokenId = receipt.logs
            .map((log) => nft.interface.parseLog(log))
            .find((event) => event?.name === 'NftMinted').args.tokenId;

        await nft.connect(seller).approve(market.target, tokenId);
        await market.connect(seller).makeOffer(nft.target, tokenId, price);

        return { owner, seller, buyer, nft, market, tokenId };
    }

    it('pays seller and fee account, and transfers the NFT', async () => {
        const { owner, seller, buyer, nft, market, tokenId } = await loadFixture(listedItem);
        const tx = market.connect(buyer).purchase(1, { value: total });

        await expect(tx).to.changeEtherBalances([buyer, seller, owner], [-total, price, fee]);
        expect(await nft.ownerOf(tokenId)).to.equal(buyer.address);
    });

    it('blocks strangers from cancelling or editing', async () => {
        const { buyer, market } = await loadFixture(listedItem);

        await expect(market.connect(buyer).cancelOffer(1)).to.be.revertedWith('Not the seller');
        await expect(market.connect(buyer).editOffer(1, 1)).to.be.revertedWith('Not the seller');
    });

    it('rejects a wrong amount', async () => {
        const { buyer, market } = await loadFixture(listedItem);

        for (const value of [total - 1n, total + 1n]) {
            await expect(market.connect(buyer).purchase(1, { value }))
                .to.be.revertedWith('Wrong ETH amount!');
        }
    });

    it('cannot sell twice or cancel a sold item', async () => {
        const { seller, buyer, market } = await loadFixture(listedItem);
        await market.connect(buyer).purchase(1, { value: total });

        await expect(market.connect(buyer).purchase(1, { value: total }))
            .to.be.revertedWith('Item already SOLD!');
        await expect(market.connect(seller).cancelOffer(1))
            .to.be.revertedWith('Item already sold');
    });
});