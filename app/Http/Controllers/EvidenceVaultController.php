<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateEvidenceRequest;
use App\Models\Evidence;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EvidenceVaultController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return inertia('evidence/index');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return inertia('evidence/create');
    }

    public function verify()
    {
        return inertia('evidence/verify');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CreateEvidenceRequest $request)
    {
        try {
            DB::beginTransaction();

            // Auto-generate evidence number if not provided
            $evidenceNumber = $request->input('evidence_number')
                ?: $this->generateEvidenceNumber($request->input('case_number'));

            // Persist all uploaded files and collect their storage paths + hashes
            $fileRecords = [];
            foreach ($request->file('files') as $index => $file) {
                $hash      = $request->input("file_hashes.{$index}");
                $directory = "evidence/{$evidenceNumber}";
                $path      = $file->store($directory, 'private'); // stored privately

                $fileRecords[] = [
                    'original_name' => $file->getClientOriginalName(),
                    'stored_path'   => $path,
                    'mime_type'     => $file->getMimeType(),
                    'size'          => $file->getSize(),
                    'sha256_hash'   => $hash,
                ];
            }

            // Decode optional metadata (already decoded via passedValidation())
            $metadata = array_merge(
                [
                    'device_info'    => '',
                    'hash_algorithm' => 'SHA-256',
                    'notes'          => '',
                ],
                is_array($request->input('metadata')) ? $request->input('metadata') : [],
            );

            // Create the evidence record
            $evidence = Evidence::create([
                'case_number'         => $request->input('case_number'),
                'evidence_number'     => $evidenceNumber,
                'title'               => $request->input('title'),
                'description'         => $request->input('description'),
                'category'            => $request->input('category'),
                'collected_date'      => $request->input('collected_date'),
                'collected_location'  => $request->input('collected_location'),
                'collected_by'        => $request->input('collected_by'),
                'files'               => $fileRecords,        // cast as JSON in the model
                'metadata'            => $metadata,           // cast as JSON in the model
                'uploaded_by'         => auth()->id(),
                'status'              => 'pending_blockchain', // awaiting on-chain registration
            ]);

            // TODO: Dispatch a job to register the evidence hash on the blockchain.
            // Example: RegisterEvidenceOnBlockchain::dispatch($evidence);

            DB::commit();

            return redirect()
                ->route('evidence.show', $evidence)
                ->with('success', 'Evidence uploaded and registered successfully!');

        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Evidence upload failed', [
                'error'   => $e->getMessage(),
                'user_id' => auth()->id(),
            ]);

            return back()
                ->withInput()
                ->withErrors(['general' => 'Failed to upload evidence. Please try again.']);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Evidence $evidence)
    {
        return inertia('evidence/show', compact('evidence'));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Evidence $evidence)
    {
        return inertia('evidence/edit', compact('evidence'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Evidence $evidence)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Evidence $evidence)
    {
        //
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /**
     * Generate a unique, human-readable evidence number.
     * Pattern: EVD-{CASE_NUMBER}-{ZERO_PADDED_SEQUENCE}
     * e.g. EVD-CR-2024-001-0001
     */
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
