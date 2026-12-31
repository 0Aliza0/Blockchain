const itemIndex = new URLSearchParams(window.location.search).get('itemIndex');
const priceText = document.querySelector('#price');
const totalText = document.querySelector('#totalprice')
const buyButton = document.querySelector('#buy');
let totalPrice;

buyButton.disabled = true;

document.addEventListener('walletReady', loadNFT);
buyButton.addEventListener('click', buyNFT);

async function loadNFT(){

   buyButton.disabled = true;
   if(itemIndex == null){
        alert('No NFT selected!');
        return;
   }

   try{
    const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);
    const item = await market.items(itemIndex);

    if(item.seller === ethers.ZeroAddress || item.sold){
        priceText.textContent = 'This item is not available.';
        return;
    }

    totalPrice = await market.getTotalPrice(itemIndex);
    priceText.textContent = `Price: ${ethers.formatEther(item.price)} POL`;
    totalText.textContent = `${ethers.formatEther(totalPrice)} POL`;
    buyButton.disabled = item.seller.toLowerCase() === currentAccount.toLowerCase();

    const nft = await getContract('NFT', NFT_ADDRESS);
    const res = await fetch(toGatewayUrl(await nft.tokenURI(item.tokenId)));
    if(!res.ok) throw new Error(`Metadata ${res.status}`);
    const metadata = await res.json();

    document.querySelector('#nft_name').value = metadata.name;
    document.querySelector('#nft_description').value = metadata.description;
    document.querySelector('#asset-pic').src = toGatewayUrl(metadata.image);
   } catch(err){
    console.error(err);
   }
}


async function buyNFT(){

    buyButton.disabled = true;
    try{
        const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);
        buyButton.textContent = 'Confirm in MetaMask...';
        const tx = await market.purchase(itemIndex, await txOptions({ value: totalPrice }));

        buyButton.textContent = 'Waiting...';
        await tx.wait();
        window.location.href = 'mintedItems.html';
    } catch(err){
        console.error(err);
        alert('Purchase failed. Check the console.');
        buyButton.disabled = false;
        buyButton.textContent = 'Buy';
    }
}