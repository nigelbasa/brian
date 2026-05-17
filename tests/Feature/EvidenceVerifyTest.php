<?php

use App\Models\Evidence;
use App\Services\BlockchainService;
use RuntimeException;

function makeRegisteredEvidence(string $hash, string $txHash): Evidence
{
    return Evidence::create([
        'case_number'        => 'CR-VERIFY-001',
        'evidence_number'    => 'EVD-CR-VERIFY-001-0001',
        'title'              => 'Verify flow fixture',
        'description'        => 'Fixture for verification test',
        'category'           => 'document',
        'collected_date'     => now()->subHour(),
        'collected_location' => 'Evidence intake room',
        'collected_by'       => 'Officer V1',
        'files'              => [[
            'original_name' => 'report.pdf',
            'stored_path'   => 'evidence/EVD-CR-VERIFY-001-0001/report.pdf',
            'mime_type'     => 'application/pdf',
            'size'          => 1234,
            'sha256_hash'   => $hash,
        ]],
        'metadata'                 => ['hash_algorithm' => 'SHA-256'],
        'uploaded_by'              => null,
        'status'                   => Evidence::STATUS_REGISTERED,
        'blockchain_tx_hash'       => $txHash,
        'blockchain_registered_at' => now()->subMinutes(5),
    ]);
}

test('verify treats a receipt with status "success" as a confirmed transaction', function () {
    $this->withoutMiddleware();

    $hash = str_repeat('a', 64);
    $txHash = '0x' . str_repeat('b', 64);
    $evidence = makeRegisteredEvidence($hash, $txHash);

    $blockchain = Mockery::mock(BlockchainService::class);
    $blockchain->shouldReceive('hasDeployedContract')->andReturn(true);
    $blockchain->shouldReceive('getTransactionReceipt')
        ->with($txHash)
        ->andReturn([
            'block_number' => 16,
            'block_hash'   => '0x' . str_repeat('c', 64),
            'gas_used'     => 21000,
            'status'       => 'success', // ← new string shape, not int 1
        ]);
    $blockchain->shouldReceive('verifyEvidence')
        ->with($evidence->evidence_number, $hash)
        ->andReturn(true);
    $this->app->instance(BlockchainService::class, $blockchain);

    $response = $this->get(route('evidence.verify', ['query' => $evidence->evidence_number]));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('evidence/verify')
            ->where('result.found', true)
            ->where('result.verified', true)
            ->where('result.tx_exists', true)
            ->where('result.on_chain', true)
            ->where('result.receipt.status', 'success')
        );
});

test('verify reports a clear message when the blockchain RPC is unreachable', function () {
    $this->withoutMiddleware();

    $hash = str_repeat('a', 64);
    $txHash = '0x' . str_repeat('b', 64);
    $evidence = makeRegisteredEvidence($hash, $txHash);

    $blockchain = Mockery::mock(BlockchainService::class);
    $blockchain->shouldReceive('hasDeployedContract')->andReturn(true);
    $blockchain->shouldReceive('getTransactionReceipt')
        ->andThrow(new RuntimeException(
            'Cannot reach blockchain RPC at http://127.0.0.1:8545'
        ));
    $this->app->instance(BlockchainService::class, $blockchain);

    $response = $this->get(route('evidence.verify', ['query' => $evidence->evidence_number]));

    // The page still renders rather than hanging or 500'ing — the user
    // sees a "Verification Failed" panel with the RPC error in the message.
    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('evidence/verify')
            ->where('result.found', true)
            ->where('result.verified', false)
            ->where('result.tx_exists', false)
            ->where('result.message', fn ($msg) => str_contains((string) $msg, 'Cannot reach blockchain RPC'))
        );
});
