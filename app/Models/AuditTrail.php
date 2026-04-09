<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditTrail extends Model
{
    protected $fillable = [
        'user_id',
        'action',
        'action_type',
        'target',
        'target_type',
        'details',
        'ip_address',
        'user_agent',
    ];

    // ── Action type constants ─────────────────────────────────────────────────
    const TYPE_CREATE     = 'create';
    const TYPE_ACCESS     = 'access';
    const TYPE_UPDATE     = 'update';
    const TYPE_DELETE     = 'delete';
    const TYPE_AUTH       = 'auth';
    const TYPE_PERMISSION = 'permission';
    const TYPE_SECURITY   = 'security';
    const TYPE_BLOCKCHAIN = 'blockchain';

    // ── Relationships ─────────────────────────────────────────────────────────
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ── Static helper ─────────────────────────────────────────────────────────
    public static function record(
        string  $action,
        string  $actionType,
        ?string $target     = null,
        ?string $targetType = null,
        ?string $details    = null,
    ): self {
        return self::create([
            'user_id'     => auth()->id(),
            'action'      => $action,
            'action_type' => $actionType,
            'target'      => $target,
            'target_type' => $targetType,
            'details'     => $details,
            'ip_address'  => request()->ip(),
            'user_agent'  => request()->userAgent(),
        ]);
    }
}
