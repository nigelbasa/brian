<?php

use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config([
        'blockchain.rpc_url' => 'http://127.0.0.1:8545',
        'blockchain.chain_id' => '31337',
        'blockchain.contract_address' => '0xd9145CCE52D386f254917e481eB44e9943F39138',
        'blockchain.wallet_address' => '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        'blockchain.private_key' => '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
    ]);
});

test('it does not register evidence when the configured contract address has no bytecode', function () {
    Http::fake([
        '127.0.0.1:8545' => Http::response([
            'jsonrpc' => '2.0',
            'id' => 1,
            'result' => '0x',
        ]),
    ]);

    $evidence = new Evidence([
        'evidence_number' => 'EVD-TEST-0001',
        'case_number' => 'TEST',
        'category' => 'document',
        'files' => [
            ['sha256_hash' => str_repeat('a', 64)],
        ],
    ]);

    app(BlockchainService::class)->registerEvidence($evidence);
})->throws(\RuntimeException::class, 'No deployed EvidenceVault contract found');

test('it reports whether the configured contract is deployed', function () {
    Http::fake([
        '127.0.0.1:8545' => Http::response([
            'jsonrpc' => '2.0',
            'id' => 1,
            'result' => '0x60806040',
        ]),
    ]);

    expect(app(BlockchainService::class)->hasDeployedContract())->toBeTrue();
});
