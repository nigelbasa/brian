<?php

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
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('audit-trail', fn () => Inertia::render('audit/index'))->name('audit-trail');
    Route::get('chain-of-custody', fn () => Inertia::render('chain-of-custody/index'))->name('chain-of-custody');
   // Route::get('users', fn () => Inertia::render('users/index'))->name('users');
    Route::get('access-control', fn () => Inertia::render('access-control/index'))->name('access-control');

    Route::resource('users', UserController::class);

    // Evidence — route names: evidence.index, evidence.store, evidence.show, etc.
    Route::resource('evidence-vault', EvidenceVaultController::class)
        ->names('evidence');

    Route::get('evidence-verify', [EvidenceVaultController::class, 'verify'])
        ->name('evidence.verify');

    // Blockchain — route names: blockchain.index, blockchain.store, etc.
    Route::resource('blockchain', BlockchainController::class);

    // Add to web.php alongside the evidence routes
    Route::get('evidence-vault/{evidence}/download/{fileIndex}', [EvidenceVaultController::class, 'download'])
        ->name('evidence.download')
        ->middleware(['auth']);

    Route::get('audit-trail', [AuditTrailController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('audit.index');
});

require __DIR__.'/settings.php';
