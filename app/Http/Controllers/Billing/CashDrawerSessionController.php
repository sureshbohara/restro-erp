<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\CashDrawerSessionRequest;
use App\Models\Billing\CashDrawerSession;
use App\Models\Billing\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CashDrawerSessionController extends Controller
{
    public function index(Request $request): Response
    {
        $sessions = CashDrawerSession::with(['branch', 'user'])
            ->orderByDesc('opened_at')
            ->paginate(20);

        return Inertia::render('Billing/CashDrawerSessions/Index', [
            'sessions' => $sessions,
        ]);
    }

    public function store(CashDrawerSessionRequest $request)
    {
        CashDrawerSession::create([
            'branch_id'       => $request->branch_id,
            'user_id'         => Auth::id(),
            'opened_at'       => now(),
            'opening_balance' => $request->opening_balance ?? 0,
            'status'          => 'open',
        ]);

        return back()->with('success', 'Cash drawer opened successfully.');
    }

    public function close(Request $request, CashDrawerSession $session)
    {
        $request->validate([
            'closing_balance' => 'required|numeric|min:0',
            'remarks'         => 'nullable|string|max:2000',
        ]);

        DB::transaction(function () use ($session, $request) {
            $expectedBalance = $this->calculateExpectedBalance($session);

            $session->update([
                'closed_at'        => now(),
                'closing_balance'  => $request->closing_balance,
                'expected_balance' => $expectedBalance,
                'difference'       => $request->closing_balance - $expectedBalance,
                'remarks'          => $request->remarks,
                'status'           => 'closed',
            ]);
        });

        return back()->with('success', 'Cash drawer closed successfully.');
    }

    private function calculateExpectedBalance(CashDrawerSession $session): float
    {
        $cashPayments = Payment::where('branch_id', $session->branch_id)
            ->whereBetween('created_at', [$session->opened_at, $session->closed_at ?? now()])
            ->whereHas('paymentMethod', function ($query) {
                $query->where('code', 'cash');
            })
            ->where('status', 'success')
            ->sum('amount');

        return $session->opening_balance + $cashPayments;
    }
}