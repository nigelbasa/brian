<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'name'           => $this->name,
            'national_id'    => $this->national_id,
            'email'          => $this->email,
            'phone'          => $this->phone,
            'department'     => $this->department,
            'status'         => $this->status,
            'initials'       => $this->initials,       // accessor
            'role_name'      => $this->role_name,      // accessor
            'is_online'      => $this->is_online,      // accessor
            'last_seen_at'   => $this->last_seen_at?->toISOString(),
            'email_verified_at' => $this->email_verified_at?->toISOString(),
            'created_at'     => $this->created_at?->toISOString(),

            // roles — only when loaded
            'roles' => $this->whenLoaded('roles', fn () =>
                $this->roles->map(fn ($role) => [
                    'id'          => $role->id,
                    'name'        => $role->name,
                    'display_name'=> $role->display_name,
                ])
            ),
        ];
    }
}
