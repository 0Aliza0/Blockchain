const tokenId = new URLSearchParams(window.location.search).get('nftID');
const priceInput = document.querySelector('#nft_price');
const sellButton = document.querySelector('#sell');

priceInput.step = 'any';
priceInput.min = '0';
sellButton.disabled = true;

document.addEventListener('walletReady', loadNFT);
sellButton.addEventListener('click', listForSale);

async function loadNFT(){

   sellButton.disabled = true;
   if(tokenId == null){
    alert('No NFT selected!');
    return;
   }
   try{
    const nft = await getContract('NFT', NFT_ADDRESS);
    const owner = await nft.ownerOf(tokenId);
    sellButton.disabled = owner.toLowerCase() !== currentAccount.toLowerCase();

    const res = await fetch(toGatewayUrl(await nft.tokenURI(tokenId)));
    if(!res.ok) throw new Error(`Metadata ${res.status}`);
    const metadata = await res.json();

    document.querySelector('#nft_name').value = metadata.name;
    document.querySelector('#nft_description').value = metadata.description;
    document.querySelector('#asset-pic').src = toGatewayUrl(metadata.image);
   } catch(err){
    console.error(err);
   }
}
async function listForSale(){
    const value = priceInput.value.trim();
    if(!(Number(value) > 0)) {
        alert('Please enter a valid price.');
        return;
    }

    sellButton.disabled = true;
    try{
        const price = ethers.parseEther(value);
        const nft = await getContract('NFT', NFT_ADDRESS);
        const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);

        sellButton.textContent = 'Approving...';
        await (await nft.approve(MARKET_PLACE_ADDRESS, tokenId, await txOptions())).wait();

        sellButton.textContent = 'Loading...';
        await (await market.makeOffer(NFT_ADDRESS, tokenId, price, await txOptions())).wait();

        window.location.href = 'listedItems.html';
    } catch(err){
        console.error(err);
        alert('Listing failed. Check the console.');
        sellButton.disabled = false;
        sellButton.textContent = 'List for sale';
    }
}