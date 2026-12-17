<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        $permissions = [];
        $isSuperAdmin = false;

        if ($user) {
            // ─── Roles load───
            $roles = $user->roles()->get();

            // ─── Super Admin check ───
            $isSuperAdmin = $roles->contains(function ($role) {
                return in_array($role->role_code, ['super_admin', 'admin'])
                    || str_contains(strtolower($role->role_name ?? ''), 'super');
            });

            // ─── Super Admin permissions 
            if ($isSuperAdmin) {
                $permissions = ['*'];
            } else {
                // ─── Normal user role and permissions  ───
                $permissions = $roles
                    ->load('permissions:id,permission_code')
                    ->flatMap(fn ($role) => $role->permissions->pluck('permission_code'))
                    ->unique()
                    ->values()
                    ->all();
            }
        }

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user ? [
                    'id'          => $user->id,
                    'name'        => $user->name,
                    'email'       => $user->email,
                    'role'        => $user->roles->first()?->role_name ?? 'User',
                    'role_code'   => $user->roles->first()?->role_code ?? null,
                    'permissions' => $permissions,
                    'is_super_admin' => $isSuperAdmin,
                ] : null,
            ],

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error'   => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
        ]);
    }
}