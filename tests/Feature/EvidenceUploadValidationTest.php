<?php

use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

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
