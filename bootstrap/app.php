<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Inertia\Inertia;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'auth'             => \Illuminate\Auth\Middleware\Authenticate::class,
            'guest'            => \Illuminate\Auth\Middleware\RedirectIfAuthenticated::class,
            'verified'         => \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,
            'permission'       => \App\Http\Middleware\CheckPermission::class,
            'password.changed' => \App\Http\Middleware\EnsurePasswordIsChanged::class,
        ]);

        $middleware->redirectGuestsTo(fn () => route('login'));
        $middleware->redirectUsersTo(fn () => route('dashboard.index'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->inertia()) {
                return back()->withErrors($e->errors())->withInput($request->except('password'));
            }
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->inertia()) {
                return redirect()->route('login');
            }
        });

        $exceptions->render(function (HttpException $e, Request $request) {
            if ($request->inertia()) {
                $code = $e->getStatusCode();
                return Inertia::render('Errors/Error', [
                    'status'  => $code,
                    'message' => $e->getMessage() ?: match ($code) {
                        403 => 'Tapaai lai yo page access garne permission chaina.',
                        404 => 'Page bhetiena.',
                        419 => 'Session expired. Kripya feri login garnuhos.',
                        500 => 'Server error bhayo.',
                        default => 'Kehi gadbad bhayo.',
                    },
                ])->toResponse($request)->setStatusCode($code);
            }
        });
    })->create();