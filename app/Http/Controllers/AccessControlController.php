<?php

namespace App\Http\Controllers;

use App\Models\AuditTrail;
use App\Models\User;
use Illuminate\Http\Request;
use Laratrust\Models\Role;
use Laratrust\Models\Permission;

class AccessControlController extends Controller
{
    public function index()
    {
        // Load roles with user count and permissions
        $roles = Role::withCount('users')
            ->with('permissions')
            ->get()
            ->map(fn ($role) => [
                'id'          => $role->id,
                'name'        => $role->name,
                'display_name'=> $role->display_name ?? ucfirst(str_replace('_', ' ', $role->name)),
                'description' => $role->description,
                'users_count' => $role->users_count,
                'permissions' => $role->permissions->pluck('name'),
            ]);

        // All permissions in the system
        $permissions = Permission::all()->map(fn ($p) => [
            'id'           => $p->id,
            'name'         => $p->name,
            'display_name' => $p->display_name ?? ucfirst(str_replace('-', ' ', $p->name)),
        ]);

        return inertia('access-control/index', [
            'roles'       => $roles,
            'permissions' => $permissions,
        ]);
    }

    public function updateRolePermissions(Request $request, Role $role)
    {
        $request->validate([
            'permissions' => ['array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $role->syncPermissions($request->permissions ?? []);

        AuditTrail::record(
            action:     'Role Permissions Updated',
            actionType: AuditTrail::TYPE_PERMISSION,
            target:     $role->name,
            targetType: 'Role',
            details:    "Updated permissions for role: {$role->display_name}",
        );

        return back()->with('success', "Permissions updated for {$role->display_name}.");
    }

    public function assignRole(Request $request, User $user)
    {
        $request->validate([
            'role' => ['required', 'string', 'exists:roles,name'],
        ]);

        $user->syncRoles([$request->role]);

        AuditTrail::record(
            action:     'Role Assigned',
            actionType: AuditTrail::TYPE_PERMISSION,
            target:     $user->email,
            targetType: 'User',
            details:    "Assigned role '{$request->role}' to {$user->name}",
        );

        return back()->with('success', "Role assigned to {$user->name}.");
    }

    public function revokeRole(Request $request, User $user)
    {
        $request->validate([
            'role' => ['required', 'string', 'exists:roles,name'],
        ]);

        $user->removeRole($request->role);

        AuditTrail::record(
            action:     'Role Revoked',
            actionType: AuditTrail::TYPE_PERMISSION,
            target:     $user->email,
            targetType: 'User',
            details:    "Revoked role '{$request->role}' from {$user->name}",
        );

        return back()->with('success', "Role revoked from {$user->name}.");
    }
}
