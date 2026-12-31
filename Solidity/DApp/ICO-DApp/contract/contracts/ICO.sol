// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
contract ICO{

    address public admin;
    IERC20 public token;
    uint public tokenPrice = 10**15 wei; // = 0.001 Eth
    uint public airdropAmount = 100 * 1e18;
    uint public totalReleasedAirdrop;
    uint public maxAirdropAmount = 1_000_000 * 1e18;
    uint public icoEndTime;
    uint public holdersCount;

    mapping(address => uint) public airdrops;
    mapping(address => uint) public holders;
    mapping(address => bool) public isInList;

    event Buy(address indexed Buyer_address , uint indexed amount);
    event Airdrop(address indexed Received_address, uint indexed amount);

    constructor(address _token, address _admin){
        admin = _admin;
        token = IERC20(_token);
    }

    modifier onlyAdmin(){
        require(msg.sender == admin ,"only Admin can call this function!");
        _;
    }
    modifier icoIsInactive(){
        require(icoEndTime == 0,"Ico already activated!");
        _;
    }
    modifier icoIsActive(){
        require(icoEndTime > 0 && block.timestamp < icoEndTime, "Ico have been ended!");
        _;
    }

    function active(uint duration) external onlyAdmin icoIsInactive{

        require(duration > 0,"duration must be > 0");
        icoEndTime = block.timestamp + duration;
    }

    function deactive() external onlyAdmin icoIsActive{
        icoEndTime = 0;
    }

    function airdrop(address receiver) external icoIsActive{

        require(airdrops[receiver] == 0, "airdrop: Already done!");
        require(airdropAmount + totalReleasedAirdrop <= maxAirdropAmount,"airdrop:No enough tokens for airdrop!");

        token.transfer(receiver, airdropAmount);
        airdrops[receiver] = airdropAmount;
        totalReleasedAirdrop += airdropAmount;
        
        if(!isInList[receiver]){
            isInList[receiver] = true;
            holdersCount++;
        }

        holders[receiver] += airdropAmount;
        emit Airdrop(receiver, airdropAmount);
    }

    //msg.sender ~ holder
    function purchase(uint amount) external payable icoIsActive{

        require(msg.value == (amount/1e18 * tokenPrice), "purchase: Not correct value!");
        //msg.sender ~ ico
        token.transfer(msg.sender, amount);
        
        if(!isInList[msg.sender]){
            isInList[msg.sender] = true;
            holdersCount++;
        }
        holders[msg.sender] += amount;
        emit Buy(msg.sender, amount);
    }

    //msg.sender ~ admin
    function depositTokens(uint amount) external onlyAdmin{
        /* call from UI, msg.sender = admin, token.approve(ico,amount);*/
        //msg.sender ~ ico
        token.transferFrom(admin, address(this), amount);
    }

    //msg.sender ~ admin
    function withdrawTokens(uint amount) external onlyAdmin{

        require(amount <= balanceOfToken(address(this)), "withdrawTokens:amount is higher than the balance!");
        //msg.sender ~ ico
        token.transfer(admin, amount);
    }

    function withdrawEth(uint amount) external onlyAdmin{
        require(amount <= balanceOfEth(address(this)), "withdrawEth:amount is higher than the balance!");
        payable(admin).transfer(amount);
    }

    function balanceOfEth(address account) public view returns(uint){
        return account.balance;
    }

    function balanceOfToken(address account) public view returns(uint){
        return token.balanceOf(account);
    }

    function getICOAdr() public view returns(address){
        return address(this);
    }
    function getTokenAdr() public view returns(address){
        return address(token);
    }
    function updateAdmin(address newAdmin) external onlyAdmin{
        admin = newAdmin;
    }
}