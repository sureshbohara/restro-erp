<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (!$user || !$user->hasPermission($permission)) {
            if ($request->inertia()) {
                abort(403, 'Tapaai lai yo kaam garne permission chaina.');
            }
            return redirect()->back()->with('error', 'Unauthorized action.');
        }

        return $next($request);
    }
}