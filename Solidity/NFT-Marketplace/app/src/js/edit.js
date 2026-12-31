const itemIndex = new URLSearchParams(window.location.search).get('itemIndex');
const priceInput = document.querySelector('#nft_price');
const editButton = document.querySelector('#edit');

priceInput.step = 'any';
priceInput.min = '0';
editButton.disabled = true;

document.addEventListener('walletReady', loadItem);
editButton.addEventListener('click', updatePrice);

async function loadItem(){

   editButton.disabled = true;
   if(itemIndex == null){
    alert('No NFT selected!');
    return;
   }
   try{
        const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);
        const item = await market.items(itemIndex);
        const isMine = item.seller.toLowerCase() === currentAccount.toLowerCase();
        if(!isMine || item.sold) return;

        priceInput.value = ethers.formatEther(item.price);
        editButton.disabled = false;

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

async function updatePrice() {
    const value = priceInput.value.trim();
    if (!(Number(value) > 0)) {
        alert('Please enter a valid price');
        return;
    }

    editButton.disabled = true;
    try {
        const market = await getContract('MarketPlace', MARKET_PLACE_ADDRESS);
        const options = await txOptions();

        editButton.textContent = 'Confirm in MetaMask...';
        const tx = await market.editOffer(itemIndex, ethers.parseEther(value), options);

        editButton.textContent = 'Updating...';
        await tx.wait();
        window.location.href = 'listedItems.html';
    } catch (error) {
        console.error(error);
        alert(`Update failed: ${error.reason || error.shortMessage || error.message}`);
        editButton.disabled = false;
        editButton.textContent = 'Edit';
    }
}