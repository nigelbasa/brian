<?php

namespace App\Http\Controllers;

use App\Models\Evidence;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        // ── Stats ─────────────────────────────────────────────────────────────
        $totalEvidence      = Evidence::count();
        $verifiedEvidence   = Evidence::where('status', 'registered')->count();
        $pendingEvidence    = Evidence::where('status', 'pending_blockchain')->count();
        $failedEvidence     = Evidence::where('status', 'failed')->count();
        $totalTransactions  = Evidence::whereNotNull('blockchain_tx_hash')->count();
        $totalUsers         = User::count();
        $onlineUsers        = User::where('last_seen_at', '>=', now()->subMinutes(5))->count();

        $verificationRate = $totalEvidence > 0
            ? round(($verifiedEvidence / $totalEvidence) * 100, 1)
            : 0;

        // Month-over-month change
        $lastMonthEvidence = Evidence::where('created_at', '<', now()->startOfMonth())
            ->where('created_at', '>=', now()->subMonth()->startOfMonth())
            ->count();

        $thisMonthEvidence = Evidence::where('created_at', '>=', now()->startOfMonth())->count();

        $evidenceChange = $lastMonthEvidence > 0
            ? round((($thisMonthEvidence - $lastMonthEvidence) / $lastMonthEvidence) * 100, 1)
            : 0;

        // ── Recent Evidence ───────────────────────────────────────────────────
        $recentEvidence = Evidence::with('uploader')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($e) => [
                'id'                     => $e->id,
                'evidence_number'        => $e->evidence_number,
                'title'                  => $e->title,
                'category'               => $e->category,
                'category_label'         => $e->category_label,
                'status'                 => $e->status,
                'is_on_chain'            => $e->is_on_chain,
                'blockchain_tx_hash'     => $e->blockchain_tx_hash,
                'uploader'               => $e->uploader?->name ?? 'Unknown',
                'files_count'            => count($e->files ?? []),
                'created_at'             => $e->created_at->toISOString(),
            ]);

        // ── Blockchain Activity (last 7 transactions) ─────────────────────────
        $blockchainActivity = Evidence::whereNotNull('blockchain_tx_hash')
            ->latest('blockchain_registered_at')
            ->take(7)
            ->get()
            ->map(fn ($e) => [
                'evidence_number'        => $e->evidence_number,
                'title'                  => $e->title,
                'blockchain_tx_hash'     => $e->blockchain_tx_hash,
                'blockchain_registered_at' => $e->blockchain_registered_at?->toISOString(),
            ]);

        // ── Audit Timeline (last 10 evidence records with timestamps) ─────────
        $auditTimeline = Evidence::with('uploader')
            ->latest()
            ->take(10)
            ->get()
            ->map(fn ($e) => [
                'id'             => $e->id,
                'evidence_number'=> $e->evidence_number,
                'title'          => $e->title,
                'action'         => $e->is_on_chain ? 'Registered on Blockchain' : 'Uploaded to Vault',
                'user'           => $e->uploader?->name ?? 'Unknown',
                'status'         => $e->status,
                'created_at'     => $e->created_at->toISOString(),
            ]);

        // ── Category breakdown for SecurityOverview ───────────────────────────
        $categoryBreakdown = Evidence::select('category', DB::raw('count(*) as total'))
            ->groupBy('category')
            ->get()
            ->map(fn ($row) => [
                'category' => $row->category,
                'total'    => $row->total,
            ]);

        return inertia('dashboard', [
            'stats' => [
                'total_evidence'      => $totalEvidence,
                'verified_evidence'   => $verifiedEvidence,
                'pending_evidence'    => $pendingEvidence,
                'failed_evidence'     => $failedEvidence,
                'total_transactions'  => $totalTransactions,
                'verification_rate'   => $verificationRate,
                'total_users'         => $totalUsers,
                'online_users'        => $onlineUsers,
                'evidence_change'     => $evidenceChange,
            ],
            'recent_evidence'    => $recentEvidence,
            'blockchain_activity'=> $blockchainActivity,
            'audit_timeline'     => $auditTimeline,
            'category_breakdown' => $categoryBreakdown,
        ]);
    }
}
