<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\UpdateLastSeen;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            UpdateLastSeen::class,
        ]);

        // Laratrust middleware aliases
        $middleware->alias([
            'role'       => \Laratrust\Middleware\RoleMiddleware::class,
            'permission' => \Laratrust\Middleware\PermissionMiddleware::class,
            'ability'    => \Laratrust\Middleware\AbilityMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response) {
            if ($response->getStatusCode() === 403) {
                return Inertia::render('errors/403')
                    ->toResponse(request())
                    ->setStatusCode(403);
            }
            if ($response->getStatusCode() === 404) {
                return Inertia::render('errors/404')
                    ->toResponse(request())
                    ->setStatusCode(404);
            }
            return $response;
        });
    })->create();
