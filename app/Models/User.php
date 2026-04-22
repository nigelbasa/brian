<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laratrust\Contracts\LaratrustUser;
use Laratrust\Traits\HasRolesAndPermissions;
use Laravel\Fortify\TwoFactorAuthenticatable;

class User extends Authenticatable implements LaratrustUser
{
    use HasFactory, Notifiable, TwoFactorAuthenticatable, HasRolesAndPermissions;

    protected $fillable = [
        'name',
        'national_id',
        'email',
        'password',
        'phone',
        'department',
        'status',
        'last_seen_at',
    ];

    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at'       => 'datetime',
            'password'                => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'last_seen_at'            => 'datetime',
        ];
    }

    // ── Status constants ──────────────────────────────────────────────────────
    const STATUS_ACTIVE    = 'active';
    const STATUS_INACTIVE  = 'inactive';
    const STATUS_SUSPENDED = 'suspended';

    // ── Accessors ─────────────────────────────────────────────────────────────

    /**
     * Get user initials for avatar display.
     */
    public function getInitialsAttribute(): string
    {
        $words = explode(' ', trim($this->name));
        if (count($words) >= 2) {
            return strtoupper($words[0][0] . $words[1][0]);
        }
        return strtoupper(substr($this->name, 0, 2));
    }

    /**
     * Get the user's primary role name.
     */
    public function getRoleNameAttribute(): string
    {
        return $this->roles->first()?->name ?? 'No Role';
    }

    /**
     * Check if user is currently online (active in last 5 minutes).
     */
    public function getIsOnlineAttribute(): bool
    {
        return $this->last_seen_at?->gt(now()->subMinutes(5)) ?? false;
    }

    // ── Relationships ─────────────────────────────────────────────────────────

    public function evidence()
    {
        return $this->hasMany(Evidence::class, 'uploaded_by');
    }

    public function auditTrails()
    {
        return $this->hasMany(AuditTrail::class);
    }
}
