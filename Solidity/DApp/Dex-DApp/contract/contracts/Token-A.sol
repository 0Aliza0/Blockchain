// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract TokenA is ERC20{
	
	uint public INITIAL_SUPPLY;
	address owner;
	
	constructor() ERC20("Token A" , "TKA"){
		
		owner = msg.sender;
		INITIAL_SUPPLY = 600 * (10**uint(decimals()));
		_mint(owner , INITIAL_SUPPLY);
		emit Transfer(address(0) ,  owner , INITIAL_SUPPLY);
	}
	
	function transfer(address to , uint value) override public returns(bool){
		
		bool result = super.transfer(to , value *(10**uint(decimals())));
		return result;
	}
	
	function transferFrom(address from , address to , uint value) override public returns(bool){
		
		bool result = super.transferFrom(from , to, value *(10**uint(decimals())));
		return result;
	}
}
