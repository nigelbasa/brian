<?php

use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('blockchain:recover-evidence {--dry-run : Show what would be recovered without sending transactions}', function () {
    /** @var BlockchainService $blockchain */
    $blockchain = app(BlockchainService::class);
    $dryRun = (bool) $this->option('dry-run');

    if (! $blockchain->hasDeployedContract()) {
        $this->error('No EvidenceVault contract is deployed at the configured BLOCKCHAIN_CONTRACT_ADDR.');
        return self::FAILURE;
    }

    $evidenceRecords = Evidence::orderBy('id')->get();

    if ($evidenceRecords->isEmpty()) {
        $this->info('No evidence records found.');
        return self::SUCCESS;
    }

    $recovered = 0;
    $alreadyValid = 0;
    $failed = 0;

    foreach ($evidenceRecords as $evidence) {
        $hash = $evidence->primary_hash;

        if (! $hash) {
            $failed++;
            $this->warn("Skipping {$evidence->evidence_number}: missing primary SHA-256 hash.");
            continue;
        }

        if ($blockchain->verifyEvidence($evidence->evidence_number, $hash)) {
            $alreadyValid++;
            $this->line("Already valid: {$evidence->evidence_number}");
            continue;
        }

        if ($dryRun) {
            $this->line("Would recover: {$evidence->evidence_number}");
            continue;
        }

        try {
            $txHash = $blockchain->registerEvidence($evidence);
            $receipt = null;

            for ($attempt = 0; $attempt < 20; $attempt++) {
                usleep(250_000);
                $receipt = $blockchain->getTransactionReceipt($txHash);

                if ($receipt !== null) {
                    break;
                }
            }

            if (! $receipt || (int) $receipt['status'] !== 1) {
                $evidence->markAsFailed();
                $failed++;
                $this->error("Failed: {$evidence->evidence_number} ({$txHash})");
                continue;
            }

            $evidence->markAsRegistered($txHash);
            $recovered++;
            $this->info("Recovered: {$evidence->evidence_number} ({$txHash})");
        } catch (Throwable $e) {
            $evidence->markAsFailed();
            $failed++;
            $this->error("Failed: {$evidence->evidence_number} ({$e->getMessage()})");
        }
    }

    $this->newLine();
    $this->info("Recovered: {$recovered}");
    $this->info("Already valid: {$alreadyValid}");

    if ($failed > 0) {
        $this->warn("Failed or skipped: {$failed}");
    }

    return $failed > 0 ? self::FAILURE : self::SUCCESS;
})->purpose('Replay local evidence records onto the configured EvidenceVault contract');
