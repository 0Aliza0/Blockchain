// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

contract MarketPlace is ReentrancyGuardTransient{

    address payable public immutable feeAccount;
    uint public immutable feePercent;
    uint public offerCount; // active listings
    uint public lastIndex;

    struct Item{
        uint itemIndex;
        IERC721 nft; //address
        uint tokenId;
        uint price;
        address payable seller;
        bool sold;
    }

    //itemIndex => Item(itemIndex, nft, tokenId, price, seller, sold)
    mapping(uint => Item) public items;

    event Offered(uint offerIndex, address indexed nft, uint tokenId, uint price, address indexed seller);
    event Bought(uint offerIndex, address indexed nft, uint tokenId, uint price, address indexed seller, address indexed buyer);
    //%%%%%%%%%%%%%%%%%%%%%%%%%
    event PriceUpdated(uint indexed offerIndex, uint newPrice);
    event  Cancelled(uint indexed offerIndex);

    modifier onlyActiveSeller(uint _itemIndex){

        require(items[_itemIndex].seller == msg.sender, "Not the seller");
        require(!items[_itemIndex].sold, "Item already sold");
        _;
    }
    //%%%%%%%%%%%%%%%%%%%%%%%%%


    constructor(uint _feePercent){
        //%%%%%%%%%%%%%%%%%%%%%%
        require(_feePercent <= 10, "Fee too high");
        //%%%%%%%%%%%%%%%%%%%%%%
        feePercent = _feePercent;
        feeAccount = payable(msg.sender);
    }

    //List
    function makeOffer(IERC721 _nft, uint _tokenId, uint _price) external nonReentrant{

        require(_price > 0, "Price must be greater then zero!");

        offerCount++;
        lastIndex++;
        items[lastIndex] = Item(lastIndex, _nft, _tokenId, _price, payable(msg.sender), false);

        _nft.transferFrom(msg.sender, address(this), _tokenId);


        emit Offered(lastIndex, address(_nft), _tokenId,  _price, msg.sender);
    }

    //Buy
    function purchase(uint _itemIndex) external payable nonReentrant{

        Item storage item = items[_itemIndex];

        // uint _totalPrice = getTotalPrice(_itemIndex);

        // require(_itemIndex > 0 && _itemIndex <= lastIndex, "Item Doesnt exist!");
        // require(msg.value >= _totalPrice, "Not enough ether to cover item price!");
        //%%%%%%%%%%%%%%%%%%%%%%
        require(item.seller != address(0), "Item does not exist!");
        //%%%%%%%%%%%%%%%%%%%%%%
        require(!item.sold, "Item already SOLD!");

        //%%%%%%%%%%%%%%%%%%%%%%
        uint price = item.price;
        uint total = getTotalPrice(_itemIndex);
        require(msg.value == total, "Wrong ETH amount!");

        item.sold = true;
        offerCount--;

        item.nft.safeTransferFrom(address(this), msg.sender, item.tokenId);

        (bool success, ) =item.seller.call{value: price}("");
        require(success, "Seller payment failed!");

        (success, ) = feeAccount.call{value: total - price}("");
        require(success, "Fee payment failed!");
        //%%%%%%%%%%%%%%%%%%%%%%

        // item.nft.transferFrom(address(this), msg.sender, item.tokenId);
        // item.sold = true;
        
        emit Bought(_itemIndex, address(item.nft), item.tokenId, price, item.seller, msg.sender); //%%%%%%%

    }

    //Edit %%%%%%%%%%%%
    function editOffer(uint _itemIndex, uint _newPrice) external nonReentrant onlyActiveSeller(_itemIndex) {

        require(_newPrice > 0, "Price must be greater that zero.");
        items[_itemIndex].price = _newPrice;

        emit PriceUpdated(_itemIndex, _newPrice);
    }

    //UnListing %%%%%%%%%%%
    function cancelOffer(uint _itemIndex) external nonReentrant onlyActiveSeller(_itemIndex){

        Item memory item = items[_itemIndex];
        // items[_itemIndex].nft.transferFrom(address(this), msg.sender, items[_itemIndex].tokenId);

        delete items[_itemIndex];
        offerCount--;

        item.nft.safeTransferFrom(address(this), msg.sender, item.tokenId);

        emit Cancelled(_itemIndex);
    }

    //get TotalPrice = Price + Fee %%%
    function getTotalPrice(uint _itemIndex) public view returns(uint){
        return items[_itemIndex].price * (100 + feePercent) / 100;
    }

    //get Count of unSold NFTs
    // function getUnsoldNFTs() public view returns(uint count){
    //     for(uint i=1; i<=lastIndex; i++)
    //         if(items[i].tokenId != 0 && items[i].sold == false)
    //         count++;
    // }
}