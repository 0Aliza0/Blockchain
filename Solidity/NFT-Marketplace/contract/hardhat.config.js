require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

const { AMOY_RPC_URL, PRIVATE_KEY } = process.env;

module.exports = {
    solidity: {
        version: '0.8.28',
        settings: { evmVersion: 'cancun' },
    },
    networks: {
        amoy: {
            url: AMOY_RPC_URL || 'https://rpc-amoy.polygon.technology',
            chainId: 80002,
            accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
        },
    },
};