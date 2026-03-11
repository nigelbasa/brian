<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EvidenceVaultResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'                       => $this->id,

            // Identifiers
            'case_number'              => $this->case_number,
            'evidence_number'          => $this->evidence_number,

            // Core metadata
            'title'                    => $this->title,
            'description'              => $this->description,
            'category'                 => $this->category,
            'category_label'           => $this->category_label, // accessor

            // Collection details
            'collected_date'           => $this->collected_date?->toISOString(),
            'collected_location'       => $this->collected_location,
            'collected_by'             => $this->collected_by,

            // Files — array of { original_name, stored_path, mime_type, size, sha256_hash }
            'files'                    => $this->files ?? [],

            // Metadata — { device_info, hash_algorithm, notes }
            'metadata'                 => $this->metadata ?? [],

            // Computed helpers
            'primary_hash'             => $this->primary_hash,  // accessor
            'is_on_chain'              => $this->is_on_chain,   // accessor

            // Blockchain
            'status'                   => $this->status,
            'blockchain_tx_hash'       => $this->blockchain_tx_hash,
            'blockchain_registered_at' => $this->blockchain_registered_at?->toISOString(),

            // Ownership
            'uploaded_by'              => $this->uploaded_by,
            'uploader'                 => $this->whenLoaded('uploader', fn () => [
                'id'    => $this->uploader->id,
                'name'  => $this->uploader->name,
                'email' => $this->uploader->email,
            ]),

            // Timestamps
            'created_at'               => $this->created_at?->toISOString(),
            'updated_at'               => $this->updated_at?->toISOString(),
        ];
    }
}
