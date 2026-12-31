let currentAccount;
let tokenPrice;
let tokenAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
let icoAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
let icoDeadline;
let provider;
let signer;
let icoContract;
let myTokenContract;

$(document).ready(initEthers);

async function initEthers(){

    if(!window.ethereum){
        alert('Please install Metamask!');
        return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);

    window.ethereum.on('accountsChanged', handleAccountChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    bindEvents();
}

function handleAccountChanged(){
    connectWallet();
}

function handleChainChanged(){
    window.location.reload();
}

async function connectWallet(){

    try{
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        });

        currentAccount = accounts[0];
        console.log('Current Account:', currentAccount);
        $('#current_account').text(currentAccount.slice(0,7) + '...' + currentAccount.slice(-4));

        signer = await provider.getSigner();
        await initContract();
    }catch(err){
        console.error(err);
        alert('Please chcek Metamask and Login!');
    }
}

async function initContract(){

    const responseToken = await fetch('/MyToken.json');
    const artifactToken = await responseToken.json();
    const abiToken = artifactToken.abi;

    myTokenContract = new ethers.Contract(tokenAddress , abiToken , signer);

    const responseICO = await fetch('/ICO.json');
    const artifactICO = await responseICO.json();
    const abiICO = artifactICO.abi;

    icoContract = new ethers.Contract(icoAddress , abiICO , signer);
}

function bindEvents(){

    $(document).on('click', '#activate', activateICO);
    $(document).on('click', '#deactivate', deactivateICO);

    $(document).on('click', '#deposit_token', deposit);

    $(document).on('click', '#getAirdrop', getAirdrop);
    $(document).on('click', '#buy', buyToken);

    $(document).on('click', '#withdraw_token', withdrawToken);
    $(document).on('click', '#withdraw_eth', withdrawEth);
}

async function activateICO(){
    
    if($('#days_amount').val() === ""){
        alert('Please fill duration!');
        return false;
    }
    await connectWallet();
    try{

        const seconds = $('#days_amount').val() * (24 * 60 * 60);
        const tx = await icoContract.active(seconds);
        await tx.wait();
        console.log("Activate Success!");

        await populateInfo();

    }catch(err){
        console.error("Error in activateICO():", err);
    }
}

async function deactivateICO(){

    try{
        await connectWallet();
        const tx = await icoContract.deactive();
        await tx.wait();
        console.log("Deactivate Success!");

        await populateInfo();

    }catch(err){
        console.error("Error in deactivateICO():",err);
    }
}

async function deposit(){

    if($('#deposit_token_amount').val() === "") {
        alert('Please fill token_amount to deposit!');
        return false;
    } 
    await approveToken();
}

async function approveToken(){

    try{

        const amount = ethers.parseEther( $('#deposit_token_amount').val() );
        const tx = await myTokenContract.approve(icoAddress, amount);
        await tx.wait();
        console.log("Approve Success!");

        await depositTokens();
    }catch(err){
        console.error("Error in approveToken():", err);
    }
}

async function depositTokens(){

    try{
        const amount = ethers.parseEther( $('#deposit_token_amount').val() );
        const tx = await icoContract.depositTokens(amount);
        await tx.wait();
        console.log("Deposit Token Success!");

        await populateInfo();
    }catch(err){
        console.error("Error in depositTokens():", err);
    }
}

async function getAirdrop(){

    try{

        const tx = await icoContract.airdrop(currentAccount);
        await tx.wait();
        console.log("Airdrop Success!");

        await populateInfo();
    }catch(err){
        console.error("Error in getAirdrop():", err);
    }
}

async function buyToken(){

     const input = $('#buy_token_amount').val();

        if(input === ""){
            alert("Enter token amount!");
            return;
        }

        try{

        const tokenAmount = ethers.parseUnits(input, 18);
        const tokenCount = tokenAmount / ethers.parseUnits("1", 18);
        const ethAmount = tokenCount * tokenPrice;
        
        const tx = await icoContract.purchase(tokenAmount, {
            value: ethAmount
        });
        await tx.wait();
        console.log("Purchase Success!");

        await populateInfo();
        }catch(err){
        console.error("Error in buyToken():", err);
    }
}

async function withdrawToken(){

    if($('#deposit_token_amount').val() === "") {
        alert('Please fill token_amount to withdraw!');
        return false;
    } 

    try{
        
        const amount = ethers.parseEther( $('#deposit_token_amount').val() );
        const tx = await icoContract.withdrawTokens(amount);
        await tx.wait();
        console.log("Withdraw Tokens Success!");

        await populateInfo();
    }catch(err){
        console.error("Error in withdrawToken():", err);
    }
}

async function withdrawEth(){

    if($('#withdraw_eth_amount').val() === "") {
        alert('Please fill ETH amount to withdraw!');
        return false;
    } 

    try{

        const amount = ethers.parseEther( $('#withdraw_eth_amount').val() );
        const tx = await icoContract.withdrawEth(amount);
        await tx.wait();
        console.log("Withdraw ETH Success!");

        await populateInfo();
    }catch(err){
        console.error("Error in withdrawEth():", err);
    }
}





//****** */


function populateInfo(){
    getICOAdr();
}

async function getICOAdr(){

    try{

        const tx =  await icoContract.getICOAdr();
        console.log("ICO address:", tx);
        await getTokenAdr();
    }catch(err){
        console.error("Error in getICOAdr():",err);
    }
}

async function getTokenAdr(){

    try{
        
        const tx = await icoContract.getTokenAdr();

        await getHoldersCount();
    }catch(err){
        console.error("Error in getTokenAdr():", err);
    }
}

async function getHoldersCount(){

    try{

        const tx = await icoContract.holdersCount();
        await $('#holders_count').text(thousandSeprator(tx));

        await getTotalSupply();

    }catch(err){
        console.error("Error in getHoldersCount():", err);
    }
}

async function getTotalSupply(){

    try{

        const tx = await myTokenContract.totalSupply();
        await $('#totalsupply').text(thousandSeprator(ethers.formatEther(tx)));
        await getRemainedTokens();
    }catch(err){
        console.error("Error in getTotalSupply():", err);
    }
}

async function getRemainedTokens(){

    try{

        const tx = await myTokenContract.balanceOf(icoAddress);
        await $('#remained_tokens').text(thousandSeprator(ethers.formatEther(tx)));
        await $('#ico_token_balance').text(thousandSeprator(ethers.formatEther(tx)) + ' Tokens');
        await getUserBalance();
    }catch(err){
        console.error("Error getRemainedTokens():", err);
    }
}

async function getUserBalance(){

    try{

        const tx = await myTokenContract.balanceOf(currentAccount);
        await $('#user_tokens').text(thousandSeprator(ethers.formatEther(tx)));
        await getAirdropDeadLine();
    }catch(err){
        console.error("Error in getUserBalance():", err);
    }
}

async function getAirdropDeadLine(){

    try{

        const tx = await icoContract.icoEndTime();
        icoDeadline = Number(tx);
        setInterval(updateDeadline, 1000);
        await getTokenPrice();
    }catch(err){
        console.error("Error in getAirdropDeadLine():", err);
    }
}

async function getTokenPrice(){

    try{

        const tx = await icoContract.tokenPrice();
        tokenPrice = tx;
        await $('#token_price').text(ethers.formatEther(tx) + ' Eth');
        await getEthBalanceOfIco();
    }catch(err){
        console.error("Error in getTokenPrice():", err);
    }
}

async function getEthBalanceOfIco(){

    try{

        const tx = await icoContract.balanceOfEth(icoAddress);
        await $('#ico_eth_balance').text(ethers.formatEther(tx) + ' Eth');

    }catch(err){
        console.error("Error in getEthBalanceOfIco()", err);
    }
}
/////////////////////////////////////////////////////////////////////
///////////////////////////  Utils  ////////////////////////////////
///////////////////////////////////////////////////////////////////


function thousandSeprator(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g , ",");
}

function updateDeadline() {

    if(icoDeadline == 0) {
        $('#ico_timer').text("(ICO isn't Active!)");
        return;
    }

    const deadlineEpock = icoDeadline;
    const nowEpock = Math.round(Date.now()/1000);
    const deadline = deadlineEpock - nowEpock;

    const d = Math.floor(deadline / (24 * 60 * 60));
    let rem = Math.floor(deadline % (24 * 60 * 60));

    const h = Math.floor(rem / (60 * 60));
    rem = Math.floor(rem % (60 * 60));

    const m = Math.floor(rem / (60));
    rem = Math.floor(rem % (60));

    const s = rem;

    const finalText = 
                    d  + ' Days, ' +
                    h  + ' H : ' +
                    m  + ' M : ' +
                    s  + ' S';

    $('#ico_timer').text(finalText);
}