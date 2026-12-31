// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract Staking{
	
	IERC20 public stakingToken;
	IERC20 public rewardToken;
	
	uint public rewardRate = 3*10**13;
	uint public lastUpdateTime;
	uint public rewardPerTokenStored;
	uint public _totalStakedTokens;
	uint public activeInvestors;
	
	mapping(address => uint) public userRewardPerTokenPaid;
	mapping(address => uint) public userTotalRewardPaid;
	mapping(address => uint) public rewards;
	mapping(address => uint) private _balances;
	
	event Stake(address indexed Investor_address, uint indexed amount);
	event Withdraw(address indexed Received_address, uint indexed amount);
	event getReward(address indexed Received_address, uint indexed amount);
	
	constructor(address _stakingToken, address _rewardToken){
		stakingToken = IERC20(_stakingToken);
		rewardToken = IERC20(_rewardToken);
	}
	// stake --->
	//msg.sender ~ Investor 
	function stake(uint _amount) external updateReward(msg.sender){
		
		if(_balances[msg.sender] == 0)
		activeInvestors++;
		
		_totalStakedTokens += _amount;
		_balances[msg.sender] += _amount;
		
		/*
			UI:
			stakingToken.approve(stakingContract, _amount);
		*/
		
		//msg.sender ~ stakingContract
		stakingToken.transferFrom(msg.sender, address(this) , _amount);
		emit Stake(msg.sender , _amount);
	}
	modifier updateReward(address account){
		
		rewardPerTokenStored = rewardPerToken();
		lastUpdateTime = block.timestamp;
		rewards[account] = earned(account);
		userRewardPerTokenPaid[account] = rewardPerTokenStored;
		_;
	}
	function rewardPerToken() public view returns(uint){
		
		if(_totalStakedTokens == 0)
		return 0;
		
		return rewardPerTokenStored + (( block.timestamp - lastUpdateTime) * rewardRate * 1e18 / _totalStakedTokens);
	}
	function earned(address account) public view returns(uint){
		
		return (rewards[account] + (_balances[account] * (rewardPerToken() - userRewardPerTokenPaid[account])) /1e18);
	}
	
	//withdraw --->
	
	modifier isInvestor(address account , _amount){
	
		require(_balances[account] >= _amount, "you havnt enough stakedtokens!");
		_;
	}
	
	function withdraw(uint _amount) public isInvestor(msg.sender , _amount) updateReward(msg.sender){
		
		_totalStakedTokens -= _amount;
		_balances[msg.sender] -= _amount;
		
		if(_balances[msg.sender] == 0)
		activeInvestors--;
		
		stakingToken.transfer(msg.sender , _amount);
		emit Withdraw(msg.sender , _amount);
	}
	
	//getReward --->
	
	modifer isValiReward(address account){
		
		require(rewards[account] > 0, "you havnt any reward!);
		_;
	}
	
	function getReward() public isValiReward(msg.sender) updateReward(msg.sender){
		
		uint reward = rewards[msg.sender];
		rewards[msg.sender] = 0;
		rewardToken.transfer(msg.sender , reward);
		userTotalRewardPaid[msg.sender] += reward;
		
		emit getReward(msg.sender, reward);
	}
	
	//Exit --->
	
	function exit() external{
		
		withdraw(_balances[msg.sender]);
		getReward();
	}
	
	//Other Functions --->
	
	function getStakingAddress() public view returns(address){
		return address(this);
	}
	
	function getTotalStakedTokens() public view returns(uint){
		return _totalStakedTokens;
	}
	
	function getUserStakedTokens(address account) public view returns(uint){
		return _balances[account];
	}
}