<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Auth\LoginHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LoginHistoryController extends Controller
{
    public function index(Request $request){
        $query = LoginHistory::query()->with('user:id,username,email');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('email_attempted', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('login_status', $request->status);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $histories = $query->latest('created_at')->paginate(20)->withQueryString();

        $formattedHistories = $histories->getCollection()->map(function ($log) {
            return [
                'id' => $log->id,
                'user' => $log->user ? [
                    'name' => $log->user->username ?? $log->user->email,
                    'email' => $log->user->email,
                ] : null,
                'email_attempted' => $log->email_attempted,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'login_status' => $log->login_status,
                'failure_reason' => $log->failure_reason,
                'created_at_human' => $log->created_at->diffForHumans(),
                'created_at_exact' => $log->created_at->format('Y-m-d H:i:s'),
            ];
        });

        return Inertia::render('Auth/LoginHistory', [
            'histories' => [
                'data' => $formattedHistories,
                'links' => $histories->linkCollection()->toArray(),
                'total' => $histories->total(),
                'current_page' => $histories->currentPage(),
                'last_page' => $histories->lastPage(),
            ],
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to']),
        ]);
    }
}