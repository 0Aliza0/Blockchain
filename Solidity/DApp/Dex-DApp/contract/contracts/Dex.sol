// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract Dex{
	
	//Liquidity pool
	address public tokenA;
	address public tokenB;
	
	constructor(address _tokenA , address _tokenB){
	
		tokenA = _tokenA;
		tokenB = _tokenB;
	}
	
	function addLiquidity(address tokenAddress, uint amount) public{
		
		IERC20(tokenAddress).transferFrom(msg.sender , address(this) , amount);
	}
	
	function swap(address from , address to , uint amount) public {
		
		require((from == tokenA && to == tokenB) || (from == tokenB && to == tokenA),"Invalid Token Pair!");
		require(IERC20(from).balanceOf(msg.sender) >= amount,"Not enough balance to Swap!");
		
		uint swapAmount = getSwapRate(from, to, amount);
		
		IERC20(from).transferFrom(msg.sender , address(this), amount);
		IERC20(to).transfer(msg.sender , swapAmount);
	}
	
	function getSwapRate(address from , address to, uint amount) public view returns(uint){
		
		return amount * IERC20(to).balanceOf(address(this)) / IERC20(from).balanceOf(address(this));
	}
	
	function balanceOf(address tokenAdr, address accountAdr) public view returns(uint){
		
		return IERC20(tokenAdr).balanceOf(accountAdr);
	}
	
	function dexAddress() public view returns(address){
		return address(this);
	}
}