<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Evidence extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The table associated with the model.
     */
    protected $table = 'evidence';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'case_number',
        'evidence_number',
        'title',
        'description',
        'category',
        'collected_date',
        'collected_location',
        'collected_by',
        'files',
        'metadata',
        'uploaded_by',
        'status',
        'blockchain_tx_hash',
        'blockchain_registered_at',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'files'                    => 'array',
        'metadata'                 => 'array',
        'collected_date'           => 'datetime',
        'blockchain_registered_at' => 'datetime',
    ];

    /**
     * The attributes that should be hidden for serialization.
     */
    protected $hidden = [];

    // -------------------------------------------------------------------------
    // Status constants
    // -------------------------------------------------------------------------

    const STATUS_PENDING_BLOCKCHAIN = 'pending_blockchain';
    const STATUS_REGISTERED         = 'registered';
    const STATUS_FAILED             = 'failed';

    const STATUSES = [
        self::STATUS_PENDING_BLOCKCHAIN,
        self::STATUS_REGISTERED,
        self::STATUS_FAILED,
    ];

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    /**
     * The user who uploaded this evidence.
     */
    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    // -------------------------------------------------------------------------
    // Scopes
    // -------------------------------------------------------------------------

    /**
     * Filter by case number.
     */
    public function scopeForCase($query, string $caseNumber)
    {
        return $query->where('case_number', $caseNumber);
    }

    /**
     * Filter by status.
     */
    public function scopeWithStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Only evidence pending blockchain registration.
     */
    public function scopePendingBlockchain($query)
    {
        return $query->where('status', self::STATUS_PENDING_BLOCKCHAIN);
    }

    // -------------------------------------------------------------------------
    // Accessors
    // -------------------------------------------------------------------------

    /**
     * Return the primary SHA-256 hash (from the first uploaded file).
     */
    public function getPrimaryHashAttribute(): ?string
    {
        return $this->files[0]['sha256_hash'] ?? null;
    }

    /**
     * Human-readable category label.
     */
    public function getCategoryLabelAttribute(): string
    {
        return match ($this->category) {
            'digital_image'   => 'Digital Image',
            'video'           => 'Video Recording',
            'document'        => 'Document',
            'audio'           => 'Audio Recording',
            'disk_image'      => 'Disk Image',
            'mobile_data'     => 'Mobile Device Data',
            'network_capture' => 'Network Capture',
            default           => 'Other',
        };
    }

    /**
     * Whether the evidence has been registered on the blockchain.
     */
    public function getIsOnChainAttribute(): bool
    {
        return $this->status === self::STATUS_REGISTERED
            && ! empty($this->blockchain_tx_hash);
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /**
     * Mark this evidence as successfully registered on the blockchain.
     */
    public function markAsRegistered(string $txHash): void
    {
        $this->update([
            'status'                   => self::STATUS_REGISTERED,
            'blockchain_tx_hash'       => $txHash,
            'blockchain_registered_at' => now(),
        ]);
    }

    /**
     * Mark this evidence as failed during blockchain registration.
     */
    public function markAsFailed(): void
    {
        $this->update(['status' => self::STATUS_FAILED]);
    }
}
