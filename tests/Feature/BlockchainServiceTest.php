<?php

use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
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

test('getTransactionReceipt returns status as a success string when the tx succeeded', function () {
    Http::fake([
        '127.0.0.1:8545' => Http::response([
            'jsonrpc' => '2.0',
            'id' => 1,
            'result' => [
                'blockNumber' => '0x10',
                'blockHash'   => '0x' . str_repeat('a', 64),
                'gasUsed'     => '0x5208',
                'status'      => '0x1',
            ],
        ]),
    ]);

    $receipt = app(BlockchainService::class)->getTransactionReceipt('0x' . str_repeat('b', 64));

    expect($receipt)->toBe([
        'block_number' => 16,
        'block_hash'   => '0x' . str_repeat('a', 64),
        'gas_used'     => 21000,
        'status'       => 'success',
    ]);
});

test('getTransactionReceipt returns status as failed when the tx reverted', function () {
    Http::fake([
        '127.0.0.1:8545' => Http::response([
            'jsonrpc' => '2.0',
            'id' => 1,
            'result' => [
                'blockNumber' => '0x1',
                'blockHash'   => '0x' . str_repeat('c', 64),
                'gasUsed'     => '0x5208',
                'status'      => '0x0',
            ],
        ]),
    ]);

    $receipt = app(BlockchainService::class)->getTransactionReceipt('0x' . str_repeat('b', 64));

    expect($receipt['status'])->toBe('failed');
});

test('hasDeployedContract swallows connection errors and returns false', function () {
    Http::fake(function () {
        throw new ConnectionException('cURL error 7: Failed to connect to 127.0.0.1 port 8545');
    });

    expect(app(BlockchainService::class)->hasDeployedContract())->toBeFalse();
});

test('verifyEvidence translates a connection failure into a friendly RuntimeException', function () {
    // eth_getCode (called by hasDeployedContract via assertContractDeployed)
    // must succeed so we actually reach the eth_call that throws.
    Http::fake(function (Request $request) {
        $body = json_decode($request->body(), true);
        if (($body['method'] ?? null) === 'eth_getCode') {
            return Http::response([
                'jsonrpc' => '2.0', 'id' => 1, 'result' => '0x60806040',
            ]);
        }
        throw new ConnectionException('cURL error 28: Operation timed out');
    });

    expect(fn () => app(BlockchainService::class)->verifyEvidence(
        'EVD-TEST-0001',
        str_repeat('a', 64),
    ))->toThrow(
        \RuntimeException::class,
        'Cannot reach blockchain RPC at http://127.0.0.1:8545',
    );
});
