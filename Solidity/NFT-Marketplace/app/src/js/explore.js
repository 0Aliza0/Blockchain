document.addEventListener('walletReady', loadExplore);

async function loadExplore() {
    try {
        const nft = await getContract('NFT', NFT_ADDRESS);
        const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);

        const cards = (await getActiveItems(market)).map(({ index, item }) => {
            const isMine = item.seller.toLowerCase() === currentAccount.toLowerCase();
            const action = isMine
                ? { label: 'Unlist', secondary: true, onClick: (b) => unlist(market, index, b, loadExplore) }
                : { label: 'Buy', onClick: () => (window.location.href = `buy.html?itemIndex=${index}`) };
            return createNftCard({ nft, tokenId: item.tokenId, price: item.price, action: [action] });
        });

        showCards(cards, 'Marketplace items');
    } catch (error) {
        console.error(error);
        document.querySelector('#balance').textContent = 'Could not load items.';
    }
}