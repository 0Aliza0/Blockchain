// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
contract MyToken is ERC20{
    
    constructor() ERC20("MyToken", "MYK"){
        _mint(msg.sender, 100_000_000 *10**decimals());
    }
}