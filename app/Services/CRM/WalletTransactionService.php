<?php

namespace App\Services\CRM;

use App\Models\CRM\Customer;
use App\Models\CRM\WalletTransaction;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Pagination\LengthAwarePaginator;

class WalletTransactionService extends BaseService
{
    protected function model(): string { return WalletTransaction::class; }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['customer', 'branch']);

        if (!empty($filters['customer_id'])) {
            $query->where('customer_id', $filters['customer_id']);
        }
        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        return $query->latest()->paginate($perPage)->withQueryString();
    }

    public function credit(int $customerId, float $amount, ?string $remarks = null, ?string $refType = null, ?int $refId = null): WalletTransaction
    {
        return DB::transaction(function () use ($customerId, $amount, $remarks, $refType, $refId) {
            $customer = Customer::findOrFail($customerId);
            $newBalance = $customer->wallet_balance + $amount;

            $customer->increment('wallet_balance', $amount);

            return WalletTransaction::create([
                'branch_id' => Auth::user()->staff?->branch_id ?? null,
                'customer_id' => $customerId,
                'type' => 'credit',
                'amount' => $amount,
                'balance_after' => $newBalance,
                'reference_type' => $refType,
                'reference_id' => $refId,
                'remarks' => $remarks ?? 'Wallet credited',
            ]);
        });
    }

    public function debit(int $customerId, float $amount, ?string $remarks = null, ?string $refType = null, ?int $refId = null): WalletTransaction
    {
        return DB::transaction(function () use ($customerId, $amount, $remarks, $refType, $refId) {
            $customer = Customer::findOrFail($customerId);

            if ($customer->wallet_balance < $amount) {
                throw new \RuntimeException('Insufficient wallet balance.');
            }

            $newBalance = $customer->wallet_balance - $amount;
            $customer->decrement('wallet_balance', $amount);

            return WalletTransaction::create([
                'branch_id' => Auth::user()->staff?->branch_id ?? null,
                'customer_id' => $customerId,
                'type' => 'debit',
                'amount' => $amount,
                'balance_after' => $newBalance,
                'reference_type' => $refType,
                'reference_id' => $refId,
                'remarks' => $remarks ?? 'Wallet debited',
            ]);
        });
    }
}