<?php

use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

function validEvidencePayload(UploadedFile $file, string $hash): array
{
    return [
        'files' => [$file],
        'file_hashes' => [$hash],
        'case_number' => 'CR-2026-VALID',
        'title' => 'Recovered laptop report',
        'description' => 'Forensic report collected from the recovered laptop.',
        'category' => 'document',
        'collected_date' => now()->subHour()->format('Y-m-d H:i:s'),
        'collected_location' => 'Evidence intake room',
        'collected_by' => 'Officer A1',
    ];
}

test('evidence uploads reject hashes that do not match the uploaded file', function () {
    Storage::fake('local');
    $this->withoutMiddleware();

    $file = UploadedFile::fake()->createWithContent('report.pdf', 'trusted report content');

    $this->from('/evidence-vault/create')
        ->post(route('evidence.store'), validEvidencePayload($file, str_repeat('a', 64)))
        ->assertRedirect('/evidence-vault/create')
        ->assertSessionHasErrors('file_hashes.0');

    expect(Evidence::count())->toBe(0);
});

test('evidence uploads store the server calculated hash', function () {
    Storage::fake('local');
    $this->withoutMiddleware();

    $content = 'trusted report content';
    $hash = hash('sha256', $content);
    $file = UploadedFile::fake()->createWithContent('report.pdf', $content);

    $blockchain = Mockery::mock(BlockchainService::class);
    $blockchain->shouldReceive('registerEvidence')
        ->once()
        ->andReturn('0x' . str_repeat('b', 64));
    $this->app->instance(BlockchainService::class, $blockchain);

    $this->post(route('evidence.store'), validEvidencePayload($file, $hash))
        ->assertRedirect(route('evidence.index'));

    $evidence = Evidence::firstOrFail();

    expect($evidence->files[0]['sha256_hash'])->toBe($hash);
});

test('evidence is kept as pending when blockchain registration fails', function () {
    Storage::fake('local');
    $this->withoutMiddleware();

    $content = 'trusted report content';
    $hash = hash('sha256', $content);
    $file = UploadedFile::fake()->createWithContent('report.pdf', $content);

    $blockchain = Mockery::mock(BlockchainService::class);
    $blockchain->shouldReceive('registerEvidence')
        ->once()
        ->andThrow(new RuntimeException('Cannot reach blockchain RPC at http://127.0.0.1:8545'));
    $this->app->instance(BlockchainService::class, $blockchain);

    $response = $this->post(route('evidence.store'), validEvidencePayload($file, $hash));

    $response->assertRedirect(route('evidence.index'))
        ->assertSessionHas('warning');

    $evidence = Evidence::firstOrFail();

    // Record was committed despite blockchain failure
    expect($evidence->status)->toBe(Evidence::STATUS_PENDING_BLOCKCHAIN);
    expect($evidence->blockchain_tx_hash)->toBeNull();

    // File on disk was preserved so the record can be re-registered later
    Storage::disk('local')->assertExists($evidence->files[0]['stored_path']);
});

test('uploaded files are cleaned up if the DB write fails', function () {
    Storage::fake('local');
    $this->withoutMiddleware();

    $content = 'trusted report content';
    $hash = hash('sha256', $content);
    $file = UploadedFile::fake()->createWithContent('report.pdf', $content);

    // Force the Evidence::create call to throw, simulating a DB failure mid-write.
    Evidence::creating(function () {
        throw new RuntimeException('forced db failure');
    });

    $this->from('/evidence-vault/create')
        ->post(route('evidence.store'), validEvidencePayload($file, $hash))
        ->assertRedirect('/evidence-vault/create')
        ->assertSessionHasErrors('general');

    expect(Evidence::count())->toBe(0);
    // The store() handler should have removed the file it just wrote.
    expect(Storage::disk('local')->allFiles())->toBeEmpty();
});

test('evidence uploads reject invalid collector and location characters', function () {
    Storage::fake('local');
    $this->withoutMiddleware();

    $content = 'trusted report content';
    $hash = hash('sha256', $content);
    $file = UploadedFile::fake()->createWithContent('report.pdf', $content);
    $payload = validEvidencePayload($file, $hash);
    $payload['collected_by'] = 'Officer <script>';
    $payload['collected_location'] = 'Evidence room @ HQ';

    $this->from('/evidence-vault/create')
        ->post(route('evidence.store'), $payload)
        ->assertRedirect('/evidence-vault/create')
        ->assertSessionHasErrors(['collected_by', 'collected_location']);

    expect(Evidence::count())->toBe(0);
});
