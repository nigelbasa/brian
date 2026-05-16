<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateEvidenceRequest;
use App\Http\Resources\EvidenceVaultResource;
use App\Models\AuditTrail;
use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class EvidenceVaultController extends Controller
{
    public function __construct(private BlockchainService $blockchain) {}

    public function index(Request $request)
    {
        $search  = $request->input('search', '');
        $perPage = 10;

        $query = Evidence::with('uploader')->latest();

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('evidence_number', 'like', '%' . $search . '%')
                ->orWhere('case_number',   'like', '%' . $search . '%')
                ->orWhere('title',         'like', '%' . $search . '%')
                ->orWhere('collected_by',  'like', '%' . $search . '%');
            });
        }

        $evidence = $query->paginate($perPage);

        return inertia('evidence/index', [
            'evidence' => [
                'data'         => EvidenceVaultResource::collection($evidence->items()),
                'current_page' => $evidence->currentPage(),
                'per_page'     => $evidence->perPage(),
                'total'        => $evidence->total(),
                'last_page'    => $evidence->lastPage(),
                'from'         => $evidence->firstItem() ?? 0,
                'to'           => $evidence->lastItem()  ?? 0,
            ],
        ]);
    }
    public function create()
    {
        return inertia('evidence/create');
    }

    public function verify(Request $request)
    {
        $query  = trim($request->input('query', ''));
        $result = null;

        if ($query) {
            $evidence = Evidence::with('uploader')
                ->where('evidence_number', $query)
                ->orWhere('blockchain_tx_hash', $query)
                ->orWhereRaw("JSON_SEARCH(files, 'one', ?) IS NOT NULL", [$query])
                ->first();

            if (! $evidence) {
                $result = [
                    'found'    => false,
                    'verified' => false,
                    'message'  => 'Evidence not found',
                ];
            } else {

                $receipt = null;
                $onChain = false;
                $txExists = false;
                $contractDeployed = $this->blockchain->hasDeployedContract();
                $verificationError = null;

                try {
                    //  STEP 1: Always check transaction first
                    if ($evidence->blockchain_tx_hash) {
                        $receipt = $this->blockchain->getTransactionReceipt(
                            $evidence->blockchain_tx_hash
                        );

                        if ($receipt && isset($receipt['status']) && $receipt['status'] == 1) {
                            $txExists = true;
                        }
                    }

                    //  STEP 2: Only verify contract if tx exists
                    if ($contractDeployed && $txExists && $evidence->is_on_chain) {
                        $onChain = $this->blockchain->verifyEvidence(
                            $evidence->evidence_number,
                            $evidence->primary_hash ?? ''
                        );
                    }

                } catch (\Throwable $e) {
                    $verificationError = $e->getMessage();

                    Log::warning('Blockchain verify failed', [
                        'error'   => $e->getMessage(),
                        'tx_hash' => $evidence->blockchain_tx_hash,
                    ]);
                }

                //  STEP 3: Final decision
                $verified = $txExists && $onChain;

                $result = [
                    'found'      => true,
                    'verified'   => $verified,
                    'tx_exists'  => $txExists,
                    'on_chain'   => $onChain,
                    'receipt'    => $receipt,
                    'evidence'   => new EvidenceVaultResource($evidence),
                    'message'    => $this->verificationMessage(
                        verified: $verified,
                        txExists: $txExists,
                        contractDeployed: $contractDeployed,
                        verificationError: $verificationError,
                    ),
                ];
            }
        }

        return inertia('evidence/verify', [
            'query'  => $query,
            'result' => $result,
        ]);
    }

    private function verificationMessage(
        bool $verified,
        bool $txExists,
        bool $contractDeployed,
        ?string $verificationError = null,
    ): string {
        if ($verified) {
            return 'Verified on blockchain';
        }

        if (! $contractDeployed) {
            return 'EvidenceVault contract is not deployed at the configured blockchain address';
        }

        if ($verificationError) {
            return 'Blockchain verification failed: ' . $verificationError;
        }

        return $txExists
            ? 'Transaction exists but data mismatch'
            : 'Transaction not found on blockchain';
    }

 public function store(CreateEvidenceRequest $request)
{
    try {
        DB::beginTransaction();

        $evidenceNumber = $request->input('evidence_number')
            ?: $this->generateEvidenceNumber($request->input('case_number'));

        // 1. Store each file
        $fileRecords = [];
        foreach ($request->file('files') as $index => $uploadedFile) {
            $path = $uploadedFile->store("evidence/{$evidenceNumber}", 'local');

            $fileRecords[] = [
                'original_name' => $uploadedFile->getClientOriginalName(),
                'stored_path'   => $path,
                'mime_type'     => $uploadedFile->getMimeType(),
                'size'          => $uploadedFile->getSize(),
                'sha256_hash'   => hash_file(
                    'sha256',
                    Storage::disk('local')->path($path),
                ),
            ];
        }

        // 2. Reassemble metadata
        $metadata = [
            'device_info'    => $request->input('device_info', ''),
            'hash_algorithm' => 'SHA-256',
            'notes'          => $request->input('notes', ''),
        ];

        // 3. Save to database
        $evidence = Evidence::create([
            'case_number'        => $request->input('case_number'),
            'evidence_number'    => $evidenceNumber,
            'title'              => $request->input('title'),
            'description'        => $request->input('description'),
            'category'           => $request->input('category'),
            'collected_date'     => $request->input('collected_date'),
            'collected_location' => $request->input('collected_location'),
            'collected_by'       => $request->input('collected_by'),
            'files'              => $fileRecords,
            'metadata'           => $metadata,
            'uploaded_by'        => auth()->id(),
            'status'             => Evidence::STATUS_PENDING_BLOCKCHAIN,
        ]);

        // 4. Register on blockchain
        $txHash = $this->blockchain->registerEvidence($evidence);

        // 5. Mark as registered
        $evidence->markAsRegistered($txHash);

        // 6. Audit log — upload only
        AuditTrail::record(
            action:     'Evidence Uploaded',
            actionType: AuditTrail::TYPE_CREATE,
            target:     $evidence->evidence_number,
            targetType: 'Evidence',
            details:    "Uploaded {$evidence->title} for case {$evidence->case_number} and registered on blockchain",
        );

        DB::commit();

        return to_route('evidence.index')
            ->with('success', 'Evidence uploaded and registered on the blockchain!');

    } catch (\Throwable $e) {
        DB::rollBack();
        Log::error('Evidence upload failed', [
            'error'   => $e->getMessage(),
            'trace'   => $e->getTraceAsString(),
            'user_id' => auth()->id(),
        ]);

        return back()
            ->withInput()
            ->withErrors(['general' => 'Failed to upload evidence: ' . $e->getMessage()]);
    }
}

public function show(string $id)
{
    $evidence = Evidence::findOrFail($id);
    AuditTrail::record(
        action:     'Evidence Accessed',
        actionType: AuditTrail::TYPE_ACCESS,
        target:     $evidence->evidence_number,
        targetType: 'Evidence',
        details:    "Viewed evidence details for: {$evidence->title}",
    );

    return inertia('evidence/show', [
        'evidence' => new EvidenceVaultResource($evidence->load('uploader')),
    ]);
}

    public function edit(Evidence $evidence)
    {
        return inertia('evidence/edit', compact('evidence'));
    }

    public function update(Request $request, Evidence $evidence)
    {
        abort(403, 'Registered evidence cannot be modified.');
    }

    public function destroy(Evidence $evidence)
    {
        abort(403, 'Registered evidence cannot be deleted.');
    }

    private function generateEvidenceNumber(string $caseNumber): string
    {
        $prefix = 'EVD-' . strtoupper($caseNumber);

        $lastNumber = Evidence::where('evidence_number', 'like', $prefix . '-%')
            ->orderByDesc('evidence_number')
            ->value('evidence_number');

        $sequence = 1;
        if ($lastNumber) {
            $parts    = explode('-', $lastNumber);
            $sequence = ((int) end($parts)) + 1;
        }

        return $prefix . '-' . str_pad($sequence, 4, '0', STR_PAD_LEFT);
    }

// Add this method to BlockchainService.php

    public function getTransactionReceipt(string $txHash): ?array
    {
        $response = Http::post(config('blockchain.rpc_url'), [
            'jsonrpc' => '2.0',
            'method'  => 'eth_getTransactionReceipt',
            'params'  => [$txHash],
            'id'      => 1,
        ]);

        $result = $response->json('result');

        if (!$result) return null;

        return [
            'block_number' => hexdec($result['blockNumber']),
            'block_hash'   => $result['blockHash'],
            'gas_used'     => hexdec($result['gasUsed']),
            'status'       => hexdec($result['status']) === 1 ? 'success' : 'failed',
        ];
    }


public function download(Evidence $evidence, int $fileIndex)
{
    $files = $evidence->files;

    if (!isset($files[$fileIndex])) {
        abort(404, 'File not found.');
    }

    $fileRecord = $files[$fileIndex];
    $path       = $fileRecord['stored_path'];

    if (!Storage::disk('local')->exists($path)) {
        abort(404, 'File no longer exists on disk.');
    }

    AuditTrail::record(
        action:     'File Downloaded',
        actionType: AuditTrail::TYPE_ACCESS,
        target:     $evidence->evidence_number,
        targetType: 'Evidence',
        details:    "Downloaded file: {$fileRecord['original_name']}",
    );

    return response()->download(
        Storage::disk('local')->path($path),
        $fileRecord['original_name'],
        [
            'Content-Type'        => $fileRecord['mime_type'],
            'Content-Disposition' => 'attachment; filename="' . $fileRecord['original_name'] . '"',
        ]
    );
}
}
