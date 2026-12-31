let provider;
let signer;
let currentAccount = "";
let contracts = {};

const NFT_ADDRESS = '0xC7A4D9b133cA692c15AFC3C72d2983c7d0833Ee2';
const MARKET_PLACE_ADDRESS = '0x05902043f5B097bbf0F41fcF603972Db6B274eB4';
const IPFS_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

async function ensureAmoy() {
    const { chainId } = await provider.getNetwork();
    if (chainId !== 80002n) {
        await provider.send('wallet_switchEthereumChain', [{ chainId: '0x13882' }]);
    }
}

async function txOptions(extra = {}) {
    const { chainId } = await provider.getNetwork();
    if (chainId !== 80002n) return extra;

    const tip = ethers.parseUnits('30', 'gwei');
    const block = await provider.getBlock('latest');

    return {
        ...extra,
        maxPriorityFeePerGas: tip,
        maxFeePerGas: block.baseFeePerGas * 2n + tip,
    };
}

async function getContract(name, address) {

    if ((await provider.getCode(address)) === '0x') {
        throw new Error(`${name} contract not found on this network`);
    }
    const res = await fetch(`/artifacts/${name}.sol/${name}.json`);
    if (!res.ok) throw new Error(`${name} artifact not found`);
    const { abi } = await res.json();
    return new ethers.Contract(address, abi, signer);
}

function toGatewayUrl(uri) {
    return uri.replace('ipfs://', IPFS_GATEWAY);
}


async function loadHTML(selector, url){
    const res = await fetch(url);
    if(!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
    document.querySelector(selector).innerHTML = await res.text();
}   

window.addEventListener('load', async () => {
    try{
        await Promise.all([
            loadHTML('#header', 'header.html'),
            loadHTML('#footer', 'footer.html'),
        ]);
        highlightCurrentPage();
        await init();
    } catch (error) {
        console.error(error);
    }
});

async function init(){
   
    if(!window.ethereum){
        alert("Please install Metamask");
        return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);

    window.ethereum.on('accountsChanged', handleAccountChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
    await ensureAmoy();

    document.addEventListener('click', (e) => {
    if (e.target.closest('#connect_wallet')) {
        e.preventDefault();
        console.log('connect clicked');
        handleConnectWallet();
    }
});

    const accounts = await provider.send("eth_accounts", []);
    if(accounts.length) await setAccount();

    bindEvents();
}

async function handleConnectWallet(){
    try{
        if(currentAccount){
            await provider.send("wallet_requestPermissions", [{ eth_accounts: {} }]);
        } else {
            await provider.send("eth_requestAccounts", []);
        }
        await setAccount();
    } catch(error) {
        console.error(error);
    }
}

async function setAccount(){
    signer = await provider.getSigner();
    currentAccount = await signer.getAddress();

        
    const accountElement = document.querySelector('#current_account');
    if (accountElement) {
        accountElement.textContent = shortenAddress(currentAccount);
        accountElement.title = currentAccount;
    }

    document.dispatchEvent(new Event('walletReady'));
}


function bindEvents(){}


function createNftCard({ nft, tokenId, price, action }) {
    const card = document.createElement('article');
    card.className = 'flex flex-col overflow-hidden rounded-2xl bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl';
    card.innerHTML = `
        <img class="aspect-square w-full bg-plum/10 object-cover" alt="">
        <div class="flex flex-1 flex-col gap-2 p-4">
            <p class="text-sm text-mauve">#${tokenId}</p>
            <h2 class="text-lg font-semibold">Loading...</h2>
            <p class="price font-medium"></p>
            <div class="mt-auto grid gap-3 pt-2"></div>
        </div>`;

    if (price !== undefined) {
        card.querySelector('.price').textContent = `${ethers.formatEther(price)} POL`;
    }

    const actions = card.querySelector('.mt-auto');
    for (const { label, secondary, onClick } of action) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.className = `cursor-pointer rounded-lg px-4 py-2 font-medium text-white transition hover:bg-plum disabled:opacity-60 ${secondary ? 'bg-mauve' : 'bg-night'}`;
        button.addEventListener('click', () => onClick(button));
        actions.append(button);
    }

    fillMetadata(nft, tokenId, card);
    return card;
}

async function fillMetadata(nft, tokenId, card) {
    const title = card.querySelector('h2');
    try {
        const res = await fetch(toGatewayUrl(await nft.tokenURI(tokenId)));
        if (!res.ok) throw new Error(`Metadata ${res.status}`);
        const metadata = await res.json();

        title.textContent = metadata.name;
        card.querySelector('img').src = toGatewayUrl(metadata.image);
    } catch (error) {
        console.error(error);
        title.textContent = 'Metadata unavailable';
    }
}

async function unlist(market, index, button, reload) {
    button.disabled = true;
    try {
        await (await market.cancelOffer(index, await txOptions())).wait();
        await reload();
    } catch (error) {
        console.error(error);
        alert('Unlist failed. Check the console.');
        button.disabled = false;
    }
}

async function getActiveItems(market) {
    const lastIndex = Number(await market.lastIndex());
    const items = [];
    for (let index = 1; index <= lastIndex; index++) {
        const item = await market.items(index);
        if (!item.sold && item.nft.toLowerCase() === NFT_ADDRESS.toLowerCase()) {
            items.push({ index, item });
        }
    }
    return items;
}

function showCards(cards, label) {
    document.querySelector('#assets').replaceChildren(...cards);
    document.querySelector('#balance').textContent = cards.length
        ? `${label}: ${cards.length}`
        : 'Nothing to show yet.';
}

//////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////      Utils         ////////////////////////////////
////////////////////////////////////////////////////////////////////////////////////////


function handleAccountChanged(accounts){
    if(accounts[0]?.toLowerCase() !== currentAccount.toLowerCase()){
        window.location.reload();
    }
}

function handleChainChanged(){
    window.location.reload();
}

function shortenAddress(address){
    return `${address.slice(0, 5)}...${address.slice(-4)}`;
}

function highlightCurrentPage() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelector(`#header a[href="${page}"]`)?.classList.add('active');
}

document.addEventListener('click', (e) => {
    const button = e.target.closest('#menu_button');
    if (!button) return;

    const menu = document.querySelector('#menu');
    const isOpen = menu.classList.toggle('flex');
    menu.classList.toggle('hidden', !isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
});