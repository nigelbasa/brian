<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\AuditTrail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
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
        $validated = $this->validateUser($request);

        $user = User::create([
            'name'        => $validated['name'],
            'national_id' => $validated['national_id'] ?? null,
            'email'       => $validated['email'],
            'phone'       => $validated['phone'] ?? null,
            'department'  => $validated['department'] ?? null,
            'status'      => $validated['status'],
            'password'    => Hash::make($validated['password']),
        ]);

        $user->addRole($validated['role']);

        AuditTrail::record(
            action:     'User Created',
            actionType: AuditTrail::TYPE_CREATE,
            target:     $user->email,
            targetType: 'User',
            details:    "Created user {$user->name} with role {$validated['role']}",
        );

        return to_route('users.index')
            ->with('success', 'User created successfully.');
    }

    public function update(Request $request, User $user)
    {
        $validated = $this->validateUser($request, $user);

        $user->update([
            'name'        => $validated['name'],
            'national_id' => $validated['national_id'] ?? null,
            'email'       => $validated['email'],
            'phone'       => $validated['phone'] ?? null,
            'department'  => $validated['department'] ?? null,
            'status'      => $validated['status'],
        ]);

        if (! empty($validated['password'])) {
            $user->update(['password' => Hash::make($validated['password'])]);
        }

        if (! empty($validated['role'])) {
            $user->syncRoles([$validated['role']]);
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

    private function validateUser(Request $request, ?User $user = null): array
    {
        $request->merge([
            'name'        => $this->normalizeText($request->input('name')),
            'national_id' => $this->normalizeNationalId($request->input('national_id')),
            'email'       => strtolower((string) $this->normalizeText($request->input('email'))),
            'phone'       => $this->normalizePhone($request->input('phone')),
            'department'  => $this->normalizeText($request->input('department')),
        ]);

        $userId = $user?->id;
        $passwordRules = $user
            ? ['nullable']
            : ['required'];

        $passwordRules[] = Password::min(10)
            ->mixedCase()
            ->numbers()
            ->symbols();

        return $request->validate([
            'name'        => ['required', 'string', 'min:2', 'max:255', 'regex:/\A[\pL .\'-]+\z/u'],
            'national_id' => [
                'nullable',
                'string',
                'min:5',
                'max:50',
                'regex:/\A[A-Z0-9][A-Z0-9\/ -]*\z/',
                Rule::unique('users', 'national_id')->ignore($userId),
            ],
            'email'       => [
                'required',
                'string',
                'max:255',
                'email:rfc',
                Rule::unique('users', 'email')->ignore($userId),
            ],
            'phone'       => ['nullable', 'string', 'min:7', 'max:20', 'regex:/\A\+?[0-9][0-9 ()-]*\z/'],
            'department'  => ['nullable', 'string', 'min:2', 'max:100', 'regex:/\A[\pL\pN &.,()\/-]+\z/u'],
            'status'      => ['required', Rule::in([User::STATUS_ACTIVE, User::STATUS_INACTIVE, User::STATUS_SUSPENDED])],
            'role'        => [$user ? 'nullable' : 'required', 'string', 'exists:roles,name'],
            'password'    => $passwordRules,
        ], [
            'name.regex' => 'Names may only contain letters, spaces, dots, apostrophes, and dashes.',
            'national_id.regex' => 'National ID may only contain uppercase letters, numbers, spaces, dashes, and slashes.',
            'email.email' => 'Enter a valid email address.',
            'phone.regex' => 'Phone numbers may only contain digits, spaces, parentheses, dashes, and an optional leading plus.',
            'department.regex' => 'Department may only contain letters, numbers, spaces, and common punctuation.',
            'password.min' => 'Passwords must be at least 10 characters.',
            'password.mixed' => 'Passwords must include uppercase and lowercase letters.',
            'password.numbers' => 'Passwords must include at least one number.',
            'password.symbols' => 'Passwords must include at least one symbol.',
        ]);
    }

    private function normalizeText(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $value = preg_replace('/\s+/', ' ', trim($value));

        return $value === '' ? null : $value;
    }

    private function normalizeNationalId(mixed $value): ?string
    {
        $value = $this->normalizeText($value);

        return $value ? strtoupper($value) : null;
    }

    private function normalizePhone(mixed $value): ?string
    {
        $value = $this->normalizeText($value);

        if (! $value) {
            return null;
        }

        return preg_replace('/\s+/', ' ', $value);
    }
}
