let provider;
let signer;
let awakeContract;
let currentAccount;
let contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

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

    try {
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        });

        currentAccount = accounts[0];
        console.log('Current Account :', currentAccount);
        $('#connect_wallet').text(
            currentAccount.slice(0, 4) + '...' + currentAccount.slice(-4)
        );

        signer = await provider.getSigner();
        await initContract();

    }catch(err){
        console.error(err);
        alert('Please check Metamask and Login!');
    }
}

async function initContract(){

    const response = await fetch('/Awake.json');
    const artifact = await response.json();
    const abi = artifact.abi;

    awakeContract = new ethers.Contract(contractAddress, abi , signer);
}

function bindEvents(){
    $('#connect_wallet').on('click', connectWallet);
    $('#register').on('click', register);
    $('#awake').on('click', awake);
    $('#cancel').on('click', cancel);
    $('#pay_share').on('click', payShare);
    $('#withdraw').on('click', withdrawEth);
}


async function register(){

    try{

        const tx = await awakeContract.register({value: ethers.parseEther("1")});
        await tx.wait();
     // alert('Transaction successful!');
        console.log("registered!");
        
    }catch(err){
    console.log(err);
    alert(err.shortMessage || err.message);
    }
}

async function awake(){

    try{
        const tx = await awakeContract.awake();
        await tx.wait();

        console.log("awake!");
    }catch(err){
        console.log("error",err);
    }
}
async function cancel(){

    try{
        const tx = await awakeContract.cancel();
        await tx.wait();

        console.log("cancel!");
    }catch(err){
        console.log("error",err);
    }
}
async function payShare(){

    try{
        const tx = await awakeContract.payShare();
        await tx.wait();

        console.log("payShare!");
    }catch(err){
        console.log("error",err);
    }
}

async function withdrawEth(){

    try{
        const value = $("#withdraw_eth_amount").val();
        const toEth = ethers.parseEther(value);
        const tx = await awakeContract.paySend(currentAccount, toEth);
        await tx.wait();

        console.log("withdraw successful!");
    }catch(err){
        console.log("error",err);
    }
}