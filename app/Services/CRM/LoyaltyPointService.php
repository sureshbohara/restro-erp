<?php

namespace App\Services\CRM;

use App\Models\CRM\Customer;
use App\Models\CRM\LoyaltyPoint;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Pagination\LengthAwarePaginator;

class LoyaltyPointService extends BaseService
{
    protected function model(): string { return LoyaltyPoint::class; }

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

    public function addPoints(int $customerId, int $points, ?string $remarks = null, ?int $orderId = null): LoyaltyPoint
    {
        return DB::transaction(function () use ($customerId, $points, $remarks, $orderId) {
            $customer = Customer::findOrFail($customerId);
            $customer->increment('loyalty_points', $points);

            return LoyaltyPoint::create([
                'branch_id' => Auth::user()->staff?->branch_id ?? null,
                'customer_id' => $customerId,
                'order_id' => $orderId,
                'type' => 'earned',
                'points' => $points,
                'remarks' => $remarks ?? 'Points earned from purchase',
            ]);
        });
    }

    public function redeemPoints(int $customerId, int $points, ?string $remarks = null): LoyaltyPoint
    {
        return DB::transaction(function () use ($customerId, $points, $remarks) {
            $customer = Customer::findOrFail($customerId);

            if ($customer->loyalty_points < $points) {
                throw new \RuntimeException('Insufficient loyalty points.');
            }

            $customer->decrement('loyalty_points', $points);

            return LoyaltyPoint::create([
                'branch_id' => Auth::user()->staff?->branch_id ?? null,
                'customer_id' => $customerId,
                'type' => 'redeemed',
                'points' => $points,
                'remarks' => $remarks ?? 'Points redeemed',
            ]);
        });
    }
}