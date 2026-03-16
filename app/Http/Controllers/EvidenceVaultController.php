<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateEvidenceRequest;
use App\Http\Resources\EvidenceVaultResource;
use App\Models\Evidence;
use App\Services\BlockchainService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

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

    public function verify()
    {
        return inertia('evidence/verify');
    }

    public function store(CreateEvidenceRequest $request)
    {
        try {
            DB::beginTransaction();

            $evidenceNumber = $request->input('evidence_number')
                ?: $this->generateEvidenceNumber($request->input('case_number'));

            // 1. Store each file
            $fileRecords = [];
            foreach ($request->file('files') as $index => $file) {
                $path = $file->store("evidence/{$evidenceNumber}", 'local');

                $fileRecords[] = [
                    'original_name' => $file->getClientOriginalName(),
                    'stored_path'   => $path,
                    'mime_type'     => $file->getMimeType(),
                    'size'          => $file->getSize(),
                    'sha256_hash'   => $request->input("file_hashes.{$index}"),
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

            // 4. Register on blockchain synchronously
            $txHash = $this->blockchain->registerEvidence($evidence);

            // 5. Mark as registered with tx hash
            $evidence->markAsRegistered($txHash);

            DB::commit();
            return redirect()
                ->route('evidence-vault.index')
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
}
