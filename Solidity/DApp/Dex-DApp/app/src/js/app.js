let provider;
let signer;
let currentAccount;

let tokenA_Adr = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
let tokenB_Adr = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
let dex_Adr = '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0';

let tokenA_Liquid;
let tokenB_Liquid;

let swapFrom;
let swapTo;

let SwapFrom = "TokenA";
let SwapTo = "TokenB";

let swapRate;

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
        $('#walletconnect').text(currentAccount.slice(0,7) + '...' + currentAccount.slice(-4));

        signer = await provider.getSigner();
        await initContract();
    }catch(err){
        console.error(err);
        alert('Please chcek Metamask and Login!');
    }
}

async function initContract(){

    const responseTokenA = await fetch('/TokenA.json');
    const artifactTokenA = await responseTokenA.json();
    const abiTokenA = artifactTokenA.abi;

    TokenA_Contract = new ethers.Contract(tokenA_Adr , abiTokenA , signer);

    const responseTokenB = await fetch('/TokenB.json');
    const artifactTokenB = await responseTokenB.json();
    const abiTokenB = artifactTokenB.abi;

    TokenB_Contract = new ethers.Contract(tokenB_Adr , abiTokenB , signer);

    const responseDex = await fetch('/Dex.json');
    const artifactDex = await responseDex.json();
    const abiDex = artifactDex.abi;

    Dex_Contract = new ethers.Contract(dex_Adr , abiDex , signer);

    await populateInfo();
}

function populateInfo(){

    $('#liq_token_a_address').text("");
    $('#liq_token_b_address').text("");
    $('#swap_from_address').text("");
    $('#swap_to_address').text("");

    return populateDexInfo();
}

async function populateDexInfo(){

    try{

        const tx =  await Dex_Contract.getAddress();
        console.log("Dex Address:", tx);
        await populateTokenAInfo();
    }catch(err){
        console.error("Error in populateDexInfo():", err);
    }
}

async function populateTokenAInfo(){

    try{
        
        const tx = await Dex_Contract.tokenA();

        tokenA_Adr = tx;
        console.log("TokenA Address:", tokenA_Adr);
        const tag = '<option value="' + tokenA_Adr + '">' + 'TokenA' + '</option>';
        $('#liq_token_a_address').append(tag);
        $('#swap_from_address').append(tag);
        $('#swap_to_address').append(tag);
        $('#swap_from_address').val(tokenA_Adr);

        await populateTokenBInfo();
    }catch(err){
        console.error("Error in populateTokenAInfo():", err);
    }
}

async function populateTokenBInfo(){

    try{
        
        const tx = await Dex_Contract.tokenB();

        tokenB_Adr = tx;
        console.log("TokenB Address:", tokenB_Adr);
        const tag = '<option value="' + tokenB_Adr + '">' + 'TokenB' + '</option>';
        $('#liq_token_b_address').append(tag);
        $('#swap_from_address').append(tag);
        $('#swap_to_address').append(tag);
        $('#swap_to_address').val(tokenB_Adr);

        await getUserBalanceFrom();
    }catch(err){
        console.error("Error in populateTokenBInfo():", err);
    }
}

async function getUserBalanceFrom(){

    try{

        const fromAdr = $('#swap_from_address').val();
        const tx = await Dex_Contract.balanceOf(fromAdr, currentAccount);
        $('#user_from_ballance').text('balance:' + thousandSeprator(Math.round(ethers.formatEther(tx))));

        await getUserBalanceTo();
    }catch(err){
        console.error("Error in getUserBalanceFrom():", err);
    }
}

async function getUserBalanceTo(){

    try{

        const toAdr = $('#swap_to_address').val();
        const tx = await Dex_Contract.balanceOf(toAdr, currentAccount);
        $('#user_to_ballance').text('balance:' + thousandSeprator(Math.round(ethers.formatEther(tx)) ));

        await getLiquidTokenA();
    }catch(err){
        console.error("Error getUserBalanceTo():", err);
    }
}

async function getLiquidTokenA(){

    try{

        const tx = await Dex_Contract.balanceOf(tokenA_Adr, dex_Adr);
        tokenA_Liquid = ethers.formatEther(tx);
        $('#liq_token_a_bal').text(thousandSeprator(Math.round(tokenA_Liquid) ));
        await getLiquidTokenB();
    }catch(err){
        console.error("Error in getLiquidTokenA():", err);
    }
}

async function getLiquidTokenB(){

    try{

        const tx = await Dex_Contract.balanceOf(tokenB_Adr, dex_Adr);
        tokenB_Liquid = ethers.formatEther(tx);
        $('#liq_token_b_bal').text(thousandSeprator(Math.round(tokenB_Liquid) ));
        await getSwapRate(tokenA_Adr, tokenB_Adr, 1);
    }catch(err){
        console.error("Error in getLiquidTokenB():", err);
    }
}

async function getSwapRate(from, to, amount){

    if(tokenA_Liquid == 0 || tokenB_Liquid == 0){
        swapRate = 0;
        $('#swap_rate').text(swapRate);
        return false;
    }
    try{

        const tx = await Dex_Contract.getSwapRate(from, to, amount*100);
        swapRate = tx/100;
        const tk_0 = getTokenSymbolByAddress(from);
        const tk_1 = getTokenSymbolByAddress(to);

        $('#rtk_balance').text(amount + ' ' + tk_0 + ' = ' + swapRate + ' ' + tk_1);
        return swapRate;
    }catch(err){
        console.error("Error in getSwapRate():", err);
    }
}

function getTokenSymbolByAddress(tokenAdr){

    if(tokenAdr == tokenA_Adr)
        return "TKA";
    else if(tokenAdr == tokenB_Adr)
        return "TKB";
}

async function bindEvents(){ 

    $(document).on('click', '#walletconnect', connectWallet);
    $(document).on('click', '#add_liquidity', Liquidity);
    $(document).on('click', '#swap', swap);

}

async function Liquidity(){

    if( $('#liq_token_a_amount').val() === "" || $('#liq_token_b_amount').val() === ""){

        alert("Please Fill both Liquidity amounts!");
        return false;
    }
    await approveTokenA();
}

async function approveTokenA(){

    try{
        
        const amount = ethers.parseEther( $('#liq_token_a_amount').val() );
        const tx = await TokenA_Contract.approve(dex_Adr, amount)
        await tx.wait();
        console.log("approveTokenA() => success!");

        await approveTokenB();
    }catch(err){
        console.error("Error in approveTokenA():", err);
    }
}

async function approveTokenB(){

    try{
        
        const amount = ethers.parseEther( $('#liq_token_b_amount').val() );
        const tx = await TokenB_Contract.approve(dex_Adr, amount)
        await tx.wait();
        console.log("approveTokenB() => success!");

        await addLiquidity();
    }catch(err){
        console.error("Error in approveTokenB():", err);
    }
}

async function addLiquidity(){

    try{

        const tokenA = $('#liq_token_a_address').val();
        const amountA = ethers.parseEther( $('#liq_token_a_amount').val() );

        const tokenB = $('#liq_token_b_address').val();
        const amountB = ethers.parseEther( $('#liq_token_b_amount').val() );

        const tx = await Dex_Contract.addLiquidity(tokenA, amountA, tokenB, amountB);
        await tx.wait();
        console.log("Add Liquidity Successful!");

        await populateInfo();
    }catch(err){
        console.error("Error in addLiquidity():", err);
    }
}

async function swap(){

    if( $('#swap_token_a_amount').val() === "" || $('#swap_token_b_amount').val() === ""){

        alert("Please Fill swap amount!");
        return false;
    }

        const el = document.getElementById('swap_from_address');
        SwapFrom = el.options[el.selectedIndex].text;

        if(SwapFrom == "TokenA"){
            await swapApproveA();
        }else if(SwapFrom == "TokenB"){
            await swapApproveB();
        }

}

async function swapApproveA(){

    try{

        const amount = ethers.parseEther( $('#swap_from_amount').val() );
        const tx = await TokenA_Contract.approve(dex_Adr, amount);
        await tx.wait();
        console.log("Swap Approve A Success!");

        await swapTokens();
    }catch(err){
        console.error("Error in swapApproveA():", err);
    }
}

async function swapApproveB(){

    try{

        const amount = ethers.parseEther( $('#swap_from_amount').val() );
        const tx = await TokenB_Contract.approve(dex_Adr, amount);
        await tx.wait();
        console.log("Swap Approve B Success!");

        await swapTokens();
    }catch(err){
        console.error("Error in swapApproveB():", err);
    }
}

async function swapTokens(){

    try{

    const from = $('#swap_from_address').val();
    const to = $('#swap_to_address').val();
    const amount = ethers.parseEther( $('#swap_from_amount').val() );

    const tx = await Dex_Contract.swap(from, to, amount);
    await tx.wait();
    console.log("Swap Token Success!");

    await populateInfo();
    }catch(err){
        console.error("Error in swapApproveB():", err);
    }
}

//////////////////////////////////////////////////////////////////////
////////////////////////////  Events  ///////////////////////////////
////////////////////////////////////////////////////////////////////


async function liqToAmountChanged(e){

    getSwapRate(tokenA_Adr, tokenB_Adr, 1);

    let toAmount = e.value;  // $('#liq_token_b_amount').val();
    let fromAmount = toAmount;

    if(swapRate != 0 && swapRate != 1)
        fromAmount = toAmount / swapRate;

    $('#liq_token_a_amount').val(fromAmount);
}

async function liqFromAmountChanged(e){

    getSwapRate(tokenA_Adr, tokenB_Adr, 1);

    let fromAmount = e.value;  // $('#liq_token_a_amount').val();
    let toAmount = fromAmount;

    if(swapRate != 0 && swapRate != 1)
        toAmount = fromAmount * swapRate;

    $('#liq_token_b_amount').val(toAmount);
}

async function swapFromTokenChanged(e){

    let fromAmount = $('#swap_from_amount').val();
    let toAmount = fromAmount;

    SwapFrom = e.options[e.selectedIndex].text;

    console.log("SwapFrom:", SwapFrom);

    let swap_rate = 0;
    if(SwapFrom == "TokenA"){

        $("#swap_to_address").val(tokenB_Adr);
        swap_rate = swapRate;
         //getSwapRate(tokenA_Adr, tokenB_Adr, 1);

    } else if(SwapFrom == "TokenB"){

        $('#swap_to_address').val(tokenA_Adr);
        swap_rate = 1/swapRate;
        //getSwapRate(tokenB_Adr, tokenA_Adr, 1);
    }

    console.log("SwapRate: ", swap_rate);

    if(swap_rate != 0 && swap_rate != 1)
        toAmount = fromAmount * swap_rate;

    $('#swap_to_amount').val(toAmount);
    await getUserBalanceFrom();
}

async function swapToTokenChanged(e){

    let toAmount = $('#swap_to_amount').val();
    let fromAmount = toAmount;

    SwapTo = e.options[e.selectedIndex].text;

    console.log("SwapTo:", SwapTo);

    let swap_rate = 0;
    if(SwapTo == "TokenA"){

        $("#swap_from_address").val(tokenB_Adr);
        swap_rate = swapRate;
         //getSwapRate(tokenA_Adr, tokenB_Adr, 1);

    } else if(SwapFrom == "TokenB"){

        $('#swap_from_address').val(tokenA_Adr);
        swap_rate = 1/swapRate;
        //getSwapRate(tokenB_Adr, tokenA_Adr, 1);
    }

    console.log("getSwapRate: ", swapRate);

    if(swap_rate != 0 && swap_rate != 1)
        fromAmount = toAmount / swap_rate;

    $('#swap_from_amount').val(fromAmount);
    await getUserBalanceTo();
}

async function swapFromAmountChanged(e) {
    let fromAmount = e.value;
    let toAmount = fromAmount;

    const el = document.getElementById('swap_from_address');
    const SwapFrom = el.options[el.selectedIndex].text;

    console.log("SwapFrom: ", SwapFrom);

    let swap_rate = 0;
    if(SwapFrom == "TokenA") {
        swap_rate = swapRate;
        //getSwapRate(tokenA_Adr, tokenB_Adr, 1);

    } else if (SwapFrom == "TokenB") {
        $('#swap_to_address').val(tokenA_Adr);
        swap_rate = 1/swapRate;
        //getSwapRate(tokenB_Adr, tokenA_Adr, 1);
    }

    if(swap_rate != 0 && swap_rate != 1)
            toAmount =  fromAmount * swap_rate;

    $('#swap_to_amount').val(toAmount);
}

async function swapToAmountChanged(e) {
    let toAmount = e.value;
    let fromAmount = toAmount;

    const el = document.getElementById('swap_to_address');
    const SwapTo = el.options[el.selectedIndex].text;

    console.log("SwapTo: ", SwapTo);

    let swap_rate = 0;
    if(SwapTo == "TokenA") {
        swap_rate = 1/swapRate;
    } else if (SwapTo == "TokenB") {
        swap_rate = swapRate;
    }

    if(swap_rate != 0 && swap_rate != 1)
            fromAmount = toAmount / swap_rate;

    $('#swap_from_amount').val(fromAmount);
}
/////////////////////////////////////////////////////////////////////
///////////////////////////  Utils  ////////////////////////////////
///////////////////////////////////////////////////////////////////


function thousandSeprator(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g , ",");
}