<?php

use Inertia\Inertia;
use Laravel\Fortify\Features;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BlockchainController;
use App\Http\Controllers\EvidenceVaultController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('dashboard', function () {
    return Inertia::render('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('audit-trail', function () {
    return Inertia::render('audit/index');
})->middleware(['auth', 'verified'])->name('audit-trail');

Route::get('chain-of-custody', function () {
    return Inertia::render('chain-of-custody/index');
})->middleware(['auth', 'verified'])->name('chain-of-custody');

Route::get('users', function () {
    return Inertia::render('users/index');
})->middleware(['auth', 'verified'])->name('users');

Route::get('access-control', function () {
    return Inertia::render('access-control/index');
})->middleware(['auth', 'verified'])->name('access-control');

Route::middleware(['auth', 'verified'])->group(function () {

    // Only admins and super-admins can access these resources
   Route::resource('evidence-vault', EvidenceVaultController::class);
   Route::resource('blockchain', BlockchainController::class);

   Route::get('/evidence-verify',[EvidenceVaultController::class,'verify'])->name('evidence.verify');
});

require __DIR__.'/settings.php';
