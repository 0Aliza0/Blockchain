document.addEventListener('walletReady', loadOwned);

async function loadOwned() {
    try {
        const nft = await getContract('NFT', NFT_ADDRESS);
        const lastId = Number(await nft.getTokenCounter());
        const cards = [];

        for (let id = 0; id <= lastId; id++) {
            try {
                if ((await nft.ownerOf(id)).toLowerCase() !== currentAccount.toLowerCase()) continue;
            } catch (error) {
                if (error.revert?.name !== 'ERC721NonexistentToken') throw error;
                continue;
            }
            cards.push(createNftCard({
                nft,
                tokenId: id,
                action: [{ label: 'Sell', onClick: () => (window.location.href = `sell.html?nftID=${id}`) }],
            }));
        }

        showCards(cards, 'Your owned NFTs');
    } catch (error) {
        console.error(error);
        document.querySelector('#balance').textContent = 'Could not load items.';
    }
}