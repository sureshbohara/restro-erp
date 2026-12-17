<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Http\Requests\CRM\WalletTransactionRequest;
use App\Models\CRM\Customer;
use App\Services\CRM\WalletTransactionService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WalletTransactionController extends Controller
{
    public function __construct(protected WalletTransactionService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('CRM/WalletTransactions/Index', [
            'transactions' => $this->service->getAll($request->all()),
            'customers' => Customer::where('is_active', true)->get(['id', 'name', 'phone']),
        ]);
    }

    public function store(WalletTransactionRequest $request)
    {
        $data = $request->validated();
        
        if ($data['type'] === 'credit') {
            $this->service->credit($data['customer_id'], $data['amount'], $data['remarks'] ?? null, $data['reference_type'] ?? null, $data['reference_id'] ?? null);
        } else {
            $this->service->debit($data['customer_id'], $data['amount'], $data['remarks'] ?? null, $data['reference_type'] ?? null, $data['reference_id'] ?? null);
        }

        return back()->with('success', 'Wallet transaction processed successfully.');
    }
}