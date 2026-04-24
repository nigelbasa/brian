<?php

use App\Http\Controllers\AccessControlController;
use App\Http\Controllers\AuditTrailController;
use App\Http\Controllers\BlockchainController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EvidenceVaultController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {

    // ── Dashboard ─────────────────────────────────────────────────────────────
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // ── Evidence ──────────────────────────────────────────────────────────────
    Route::middleware('permission:evidence-read')->group(function () {
        Route::get('evidence-vault', [EvidenceVaultController::class, 'index'])->name('evidence.index');
        Route::get('evidence-verify', [EvidenceVaultController::class, 'verify'])->name('evidence.verify');
    });

    // create MUST come before {evidence} to avoid route conflict
    Route::middleware('permission:evidence-create')->group(function () {
        Route::get('evidence-vault/create', [EvidenceVaultController::class, 'create'])->name('evidence.create');
        Route::post('evidence-vault', [EvidenceVaultController::class, 'store'])->name('evidence.store');
    });

    Route::middleware('permission:evidence-read')->group(function () {
        Route::get('evidence-vault/{evidence}', [EvidenceVaultController::class, 'show'])->name('evidence.show');
        Route::get('evidence-vault/{evidence}/download/{fileIndex}', [EvidenceVaultController::class, 'download'])->name('evidence.download');
    });

    Route::middleware('permission:evidence-update')->group(function () {
        Route::get('evidence-vault/{evidence}/edit', [EvidenceVaultController::class, 'edit'])->name('evidence.edit');
        Route::put('evidence-vault/{evidence}', [EvidenceVaultController::class, 'update'])->name('evidence.update');
        Route::patch('evidence-vault/{evidence}', [EvidenceVaultController::class, 'update']);
    });

    Route::middleware('permission:evidence-delete')->group(function () {
        Route::delete('evidence-vault/{evidence}', [EvidenceVaultController::class, 'destroy'])->name('evidence.destroy');
    });

    // ── Admin only ────────────────────────────────────────────────────────────
    Route::middleware('role:admin')->group(function () {
        Route::get('audit-trail', [AuditTrailController::class, 'index'])->name('audit.index');
        Route::resource('users', UserController::class);
        Route::get('access-control', [AccessControlController::class, 'index'])->name('access-control.index');
        Route::put('access-control/roles/{role}/permissions', [AccessControlController::class, 'updateRolePermissions'])->name('access-control.role.permissions');
        Route::post('access-control/users/{user}/assign-role', [AccessControlController::class, 'assignRole'])->name('access-control.assign-role');
        Route::post('access-control/users/{user}/revoke-role', [AccessControlController::class, 'revokeRole'])->name('access-control.revoke-role');
    });

    // ── Blockchain ────────────────────────────────────────────────────────────
    Route::get('blockchain', [BlockchainController::class, 'index'])->name('blockchain.index');

    // ── Chain of custody ──────────────────────────────────────────────────────
    Route::get('chain-of-custody', fn () => Inertia::render('chain-of-custody/index'))->name('chain-of-custody');

});

require __DIR__.'/settings.php';
