// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol"; //%%%%%%%%%%

error Need_More_ETH();

contract NFT is ERC721URIStorage, Ownable {  //%%%%%%%%

    uint internal immutable mintFee;
    uint256 private _tokenIdCounter;

    event NftMinted(address indexed minter, uint tokenId);

    constructor(uint _mintFee) ERC721("My NFT", "MNF") Ownable(msg.sender){ //%%%%%%%%%%
        mintFee = _mintFee;
    }

    function mintNFT(string memory _tokenURI) external payable returns(uint newTokenId){ //%%%%%%%
        
        require(msg.value == mintFee, "Wrong ETH amount!"); //%%%%%

        newTokenId = ++_tokenIdCounter; //%%%%
        // uint256 newTokenId = _tokenIdCounter;
        _setTokenURI(newTokenId, _tokenURI);
        emit NftMinted(msg.sender, newTokenId);
        _safeMint(msg.sender, newTokenId);
        // return newTokenId;
    }

    //%%%%%%%
    function withdraw() external onlyOwner {

        (bool success, ) = owner().call{value: address(this).balance}("");
        require(success, "Withdraw Failed!");
    }
    
    function getMintFee() external view returns(uint){ //%%%%
        return mintFee;
    }

    function getTokenCounter() external view returns(uint){ //%%%%%
        return _tokenIdCounter;
    }
}