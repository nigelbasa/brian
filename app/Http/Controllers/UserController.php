<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\AuditTrail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $search     = $request->input('search', '');
        $status     = $request->input('status', '');
        $department = $request->input('department', '');
        $perPage    = 20;

        $query = User::with('roles')->latest();

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name',        'like', "%{$search}%")
                  ->orWhere('email',       'like', "%{$search}%")
                  ->orWhere('national_id', 'like', "%{$search}%")
                  ->orWhere('department',  'like', "%{$search}%")
                  ->orWhere('phone',       'like', "%{$search}%");
            });
        }

        if (!empty($status) && $status !== 'all') {
            $query->where('status', $status);
        }

        if (!empty($department) && $department !== 'all') {
            $query->where('department', $department);
        }

        $users = $query->paginate($perPage);

        // ── Stats ─────────────────────────────────────────────────────────────
        $totalUsers     = User::count();
        $activeUsers    = User::where('status', User::STATUS_ACTIVE)->count();
        $suspendedUsers = User::where('status', User::STATUS_SUSPENDED)->count();
        $onlineUsers    = User::where('last_seen_at', '>=', now()->subMinutes(5))->count();

        // ── Departments list for filter dropdown ──────────────────────────────
        $departments = User::whereNotNull('department')
            ->distinct()
            ->pluck('department')
            ->sort()
            ->values();

        return inertia('users/index', [
            'users' => [
                'data'         => UserResource::collection($users->items()),
                'current_page' => $users->currentPage(),
                'per_page'     => $users->perPage(),
                'total'        => $users->total(),
                'last_page'    => $users->lastPage(),
                'from'         => $users->firstItem() ?? 0,
                'to'           => $users->lastItem()  ?? 0,
            ],
            'stats' => [
                'total'     => $totalUsers,
                'active'    => $activeUsers,
                'suspended' => $suspendedUsers,
                'online'    => $onlineUsers,
            ],
            'departments' => $departments,
            'filters' => [
                'search'     => $search,
                'status'     => $status,
                'department' => $department,
            ],
            'success' =>  session('success'),
            'status' =>  session('status'),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'national_id' => ['nullable', 'string', 'max:50', 'unique:users,national_id'],
            'email'       => ['required', 'email', 'unique:users,email'],
            'phone'       => ['nullable', 'string', 'max:20'],
            'department'  => ['nullable', 'string', 'max:100'],
            'status'      => ['required', 'in:active,inactive,suspended'],
            'role'        => ['required', 'string', 'exists:roles,name'],
            'password'    => ['required', Password::defaults()],
        ]);

        $user = User::create([
            'name'        => $request->name,
            'national_id' => $request->national_id,
            'email'       => $request->email,
            'phone'       => $request->phone,
            'department'  => $request->department,
            'status'      => $request->status,
            'password'    => Hash::make($request->password),
        ]);

        $user->addRole($request->role);

        AuditTrail::record(
            action:     'User Created',
            actionType: AuditTrail::TYPE_CREATE,
            target:     $user->email,
            targetType: 'User',
            details:    "Created user {$user->name} with role {$request->role}",
        );

        //return back()->with('success', 'User created successfully.');
        return to_route('users.index')
            ->with('success', 'Evidence uploaded and registered on the blockchain!');
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'national_id' => ['nullable', 'string', 'max:50', "unique:users,national_id,{$user->id}"],
            'email'       => ['required', 'email', "unique:users,email,{$user->id}"],
            'phone'       => ['nullable', 'string', 'max:20'],
            'department'  => ['nullable', 'string', 'max:100'],
            'status'      => ['required', 'in:active,inactive,suspended'],
            'role'        => ['nullable', 'string', 'exists:roles,name'],
            'password'    => ['nullable', Password::defaults()],
        ]);

        $user->update([
            'name'        => $request->name,
            'national_id' => $request->national_id,
            'email'       => $request->email,
            'phone'       => $request->phone,
            'department'  => $request->department,
            'status'      => $request->status,
        ]);

        if ($request->filled('password')) {
            $user->update(['password' => Hash::make($request->password)]);
        }

        if ($request->filled('role')) {
            $user->syncRoles([$request->role]);
        }

        AuditTrail::record(
            action:     'User Updated',
            actionType: AuditTrail::TYPE_UPDATE,
            target:     $user->email,
            targetType: 'User',
            details:    "Updated user {$user->name}",
        );

        return back()->with('success', 'User updated successfully.');
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            return back()->withErrors(['general' => 'You cannot delete your own account.']);
        }

        AuditTrail::record(
            action:     'User Deleted',
            actionType: AuditTrail::TYPE_DELETE,
            target:     $user->email,
            targetType: 'User',
            details:    "Deleted user {$user->name}",
        );

        $user->delete();

        return back()->with('status', 'User deleted successfully.');
    }

    public function show(User $user)
    {
        return inertia('users/show', [
            'user' => new UserResource($user->load('roles')),
        ]);
    }
}
