<?php

return [

    /*
    |--------------------------------------------------------------------------
    | RPC Endpoint
    |--------------------------------------------------------------------------
    | Your EVM node URL. Examples:
    |   Infura:  https://polygon-mumbai.infura.io/v3/{PROJECT_ID}
    |   Alchemy: https://polygon-mumbai.g.alchemy.com/v2/{API_KEY}
    |   Local:   http://127.0.0.1:8545  (Hardhat / Anvil)
    */
    'rpc_url' => env('BLOCKCHAIN_RPC_URL', 'http://127.0.0.1:8545'),

    /*
    |--------------------------------------------------------------------------
    | Chain ID
    |--------------------------------------------------------------------------
    | 1        = Ethereum Mainnet
    | 137      = Polygon Mainnet
    | 80001    = Polygon Mumbai Testnet
    | 31337    = Hardhat / Anvil local
    */
    'chain_id' => env('BLOCKCHAIN_CHAIN_ID', '31337'),

    /*
    |--------------------------------------------------------------------------
    | Contract Address
    |--------------------------------------------------------------------------
    | The deployed EvidenceVault contract address.
    */
    'contract_address' => env('BLOCKCHAIN_CONTRACT_ADDR', ''),

    /*
    |--------------------------------------------------------------------------
    | Wallet
    |--------------------------------------------------------------------------
    | The officer/system wallet used to sign transactions.
    | NEVER commit the private key — keep it in .env only.
    */
    'wallet_address' => env('BLOCKCHAIN_WALLET_ADDRESS', ''),
    'private_key'    => env('BLOCKCHAIN_PRIVATE_KEY', ''),

];
