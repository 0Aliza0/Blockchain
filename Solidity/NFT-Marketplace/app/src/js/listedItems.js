document.addEventListener('walletReady', loadListed);

async function loadListed() {
    try {
        const nft = await getContract('NFT', NFT_ADDRESS);
        const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);

        const cards = (await getActiveItems(market))
            .filter(({ item }) => item.seller.toLowerCase() === currentAccount.toLowerCase())
            .map(({ index, item }) => createNftCard({
                nft,
                tokenId: item.tokenId,
                price: item.price,
                action: [
                    { label: 'Edit', onClick: () => (window.location.href = `edit.html?itemIndex=${index}`) },
                    { label: 'Unlist', secondary: true, onClick: (b) => unlist(market, index, b, loadListed) },
                ],
            }));

        showCards(cards, 'Your listed NFTs');
    } catch (error) {
        console.error(error);
        document.querySelector('#balance').textContent = 'Could not load items.';
    }
}