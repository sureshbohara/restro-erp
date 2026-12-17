<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\Auth\LoginHistory; 
use App\Models\Auth\User; 
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LoginController extends Controller
{
    public function show(){
        return Inertia::render('Auth/Login');
    }

    public function userLogin(LoginRequest $request){
        $validated = $request->validated();
        $login = trim($validated['login']); 
        $password = $validated['password'];
        $remember = $request->boolean('remember');
        
        $field = filter_var($login, FILTER_VALIDATE_EMAIL) ? 'email' : 'username';

    
        if (!Auth::attempt([$field => $login, 'password' => $password], $remember)) {
            LoginHistory::create([
                'email_attempted' => $login,
                'ip_address'      => $request->ip(),
                'user_agent'      => $request->userAgent(),
                'login_status'    => 'failed',
                'failure_reason'  => 'invalid_credentials',
            ]);

            return back()
                ->withErrors(['login' => 'Invalid credentials.'])
                ->onlyInput('login');
        }
        $user = Auth::user();

        $user->update(['last_login_at' => now()]);
        
        LoginHistory::create([
            'user_id'         => $user->id,
            'email_attempted' => $login,
            'ip_address'      => $request->ip(),
            'user_agent'      => $request->userAgent(),
            'login_status'    => 'success',
            'failure_reason'  => null,
        ]);

        $request->session()->regenerate();
        
        return redirect()->intended(route('dashboard.index'))
            ->with('success', 'Welcome back!');
    }

    public function userLogout(Request $request){
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login')->with('success', 'Logged out successfully.');
    }
}