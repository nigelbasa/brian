<?php

namespace App\Http\Controllers;

use App\Models\AuditTrail;
use Illuminate\Http\Request;

class AuditTrailController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search     = $request->input('search', '');
        $actionType = $request->input('action_type', '');
        $dateRange  = $request->input('date_range', '');
        $perPage    = 20;

        $query = AuditTrail::with('user')->latest();

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('action',  'like', "%{$search}%")
                  ->orWhere('target',  'like', "%{$search}%")
                  ->orWhere('details', 'like', "%{$search}%")
                  ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
            });
        }

        if (!empty($actionType) && $actionType !== 'all') {
            $query->where('action_type', $actionType);
        }

        if (!empty($dateRange) && $dateRange !== 'all') {
            $query->where('created_at', '>=', match ($dateRange) {
                'today' => now()->startOfDay(),
                'week'  => now()->subDays(7),
                'month' => now()->subDays(30),
                default => now()->subDays(30),
            });
        }

        $logs = $query->paginate($perPage);

        // ── Stats ─────────────────────────────────────────────────────────────
        $totalEvents    = AuditTrail::count();
        $todayEvents    = AuditTrail::where('created_at', '>=', now()->startOfDay())->count();
        $accessEvents   = AuditTrail::where('action_type', AuditTrail::TYPE_ACCESS)->count();
        $securityEvents = AuditTrail::where('action_type', AuditTrail::TYPE_SECURITY)->count();
        $failedAttempts = AuditTrail::where('action', 'like', '%Failed%')
            ->orWhere('action', 'like', '%failed%')
            ->count();

        return inertia('audit/index', [
            'logs' => [
                'data'         => $logs->items(),
                'current_page' => $logs->currentPage(),
                'per_page'     => $logs->perPage(),
                'total'        => $logs->total(),
                'last_page'    => $logs->lastPage(),
                'from'         => $logs->firstItem() ?? 0,
                'to'           => $logs->lastItem()  ?? 0,
            ],
            'stats' => [
                'total_events'    => $totalEvents,
                'today_events'    => $todayEvents,
                'access_events'   => $accessEvents,
                'security_events' => $securityEvents,
                'failed_attempts' => $failedAttempts,
            ],
            'filters' => [
                'search'      => $search,
                'action_type' => $actionType,
                'date_range'  => $dateRange,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(AuditTrail $auditTrail)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(AuditTrail $auditTrail)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AuditTrail $auditTrail)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AuditTrail $auditTrail)
    {
        //
    }
}
