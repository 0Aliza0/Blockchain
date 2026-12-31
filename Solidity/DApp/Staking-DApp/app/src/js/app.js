let currentAccount;
let stkAddress = "";
let rtkAddress = "";
let stakingAddress = "";
let provider;
let signer;
let stakingContract;
let stkContract;
let rtkContract;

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

    const responseStakingToken = await fetch('/StakingToken.json');
    const artifactStakingToken = await responseStakingToken.json();
    const abiStakingToken = artifactStakingToken.abi;

    stkContract = new ethers.Contract(stkAddress , abiStakingToken , signer);

    const responseRewardToken = await fetch('/RewardToken.json');
    const artifactRewardToken = await responseRewardToken.json();
    const abiRewardToken = artifactRewardToken.abi;

    rtkContract = new ethers.Contract(rtkAddress , abiRewardToken , signer);

    const responseStaking = await fetch('/Staking.json');
    const artifactStaking = await responseStaking.json();
    const abiStaking = artifactStaking.abi;

    stakingContract = new ethers.Contract(stakingAddress , abiStaking , signer);
}

function bindEvents(){

    $(document).on('click', '#stake', stake);
    $(document).on('click', '#withdraw', withdraw);
    $(document).on('click', '#getReward', getReward);
}

function stake(){
    return approveStakingToken();
}
async function approveStakingToken(){

    if($('#stake_amount').val() === ""){
        alert("Please fill amount to stake!");
        return false;
    }

    try{
        //toWei
        const amount = ethers.parseEther( $('#stake_amount').val() );
        const tx = await stkContract.approve(stakingAddress, amount);
        await tx.wait();
        console.log("Approve Success!");

        await stakeToken();
    }catch(err){
        console.error("Error in approveStakingToken():", err);
    }
}

async function stakeToken(){

    try{

        const amount = ethers.parseEther( $('#stake_amount').val() );
        const tx = await stakingContract.stake(amount);
        await tx.wait();
        console.log("stakeToken() =>", tx);

        await populateInfo();

    }catch(err){
        console.error("Error in stakeToken():", err);
    }
}

async function withdraw(){

    try{
        
        const amount = ethers.parseEther( $('#stake_amount').val() );
        const tx = await stakingContract.withdraw(amount);
        await tx.wait();
        console.log("stakeToken() =>", tx);

        await populateInfo();

    }catch(err){
        console.error("Error in withdraw():", err);
    }
}

async function getReward(){

    try{

        const tx = await stakingContract.getReward();
        await tx.wait();
        console.log("getReward() =>", tx);

        await populateInfo();

    }catch(err){
        console.error("Error in getReward():", err);
    }
}



//****** */


function populateInfo(){
    getSTKAdr();
}

async function getSTKAdr(){

    try{

        const tx =  await stkContract.address();
        console.log("stk address:", tx);
        await getRTKAdr();
    }catch(err){
        console.error("Error in getSTKAdr():",err);
    }
}

async function getRTKAdr(){

    try{
        
        const tx = await rtkContract.address();

        await getStakingAdr();
    }catch(err){
        console.error("Error in getRTKAdr():", err);
    }
}

async function getStakingAdr(){

    try{

        const tx = await stakingContract.address();

        await getActiveInvestorsCount();

    }catch(err){
        console.error("Error in getStakingAdr():", err);
    }
}

async function getActiveInvestorsCount(){

    try{

        const tx = await stakingContract.activeInvestors();
        $('#investors_count').text(thousandSeprator(tx));
        await getStakedTokens();
    }catch(err){
        console.error("Error in getActiveInvestorsCount():", err);
    }
}

async function getStakedTokens(){

    try{

        const tx = await stakingContract.getTotalStakedTokens();
        await $('#staked_tokens_count').text(thousandSeprator(ethers.formatEther(tx)));
        await getRewardRate();
    }catch(err){
        console.error("Error getStakedTokens():", err);
    }
}

async function getRewardRate(){

    try{

        const tx = await stakingContract.rewardRate();
        await $('#reward_rate').text(ethers.formatEther(tx));
        await getUserSTKBalance();
    }catch(err){
        console.error("Error in getRewardRate():", err);
    }
}

async function getUserSTKBalance(){

    try{

        const tx = await stkContract.balanceOf(currentAccount);
        await $('#stk_balance').text(thousandSeprator(ethers.formatEther(tx)));
        await getUserRTKBalance();
    }catch(err){
        console.error("Error in getUserSTKBalance():", err);
    }
}

async function getUserRTKBalance(){

    try{

        const tx = await rtkContract.balanceOf(currentAccount);
        await $('#rtk_balance').text(thousandSeprator(ethers.formatEther(tx)));
        await getUserStakedTokens();
    }catch(err){
        console.error("Error in getUserRTKBalance():", err);
    }
}

async function getUserStakedTokens(){

    try{

        const tx = await stakingContract.getUserStakedTokens(currentAccount);
        await $('#user_staked_tokens').text(thousandSeprator(ethers.formatEther(tx)));
        await getUserRewardsTokens();

    }catch(err){
        console.error("Error in getUserStakedTokens()", err);
    }
}
async function getUserRewardsTokens(){

    try{

        const tx = await stakingContract.userTotalRewardPaid(currentAccount);
        await $('#user_paid_reward').text(thousandSeprator(ethers.formatEther(tx)));

    }catch(err){
        console.error("Error in getUserRewardsTokens()", err);
    }
}
/////////////////////////////////////////////////////////////////////
///////////////////////////  Utils  ////////////////////////////////
///////////////////////////////////////////////////////////////////


function thousandSeprator(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g , ",");
}