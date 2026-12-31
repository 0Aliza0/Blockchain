# AliZA-NFT Marketplace

Mint, list, buy, edit and unlist NFTs on the Polygon Amoy testnet.

![Home page](docs/screenshot.png)

## Features
- Free minting and 2% marketplace fee
- Images and metadata stored on IPFS via Pinata
- Seller-only access control and reentrancy protection
- Responsive UI

## Tech Stack
Solidity, OpenZeppelin, Hardhat, ethers v6, Express, Tailwind CSS v4

## Contracts (Amoy)
- NFT: `0xC7A4D9b133cA692c15AFC3C72d2983c7d0833Ee2`
- MarketPlace: `0x05902043f5B097bbf0F41fcF603972Db6B274eB4`

## Getting Started
```bash
cd contract
npm install
npx hardhat test

cd ../app
npm install
npm start
```
Copy each `.env.example` to `.env` and fill in the values.
Then open http://localhost:3000

## Disclaimer
Learning project on testnet. The contracts are not audited.