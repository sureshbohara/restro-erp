<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePasswordIsChanged
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && !$user->password_changed_at 
            && !$request->routeIs('password.*') 
            && !$request->routeIs('logout')) {
            
            return redirect()->route('password.update.auth')
                ->with('warning', 'Security ko lagi kripya aafno password change garnuhos.');
        }

        return $next($request);
    }
}