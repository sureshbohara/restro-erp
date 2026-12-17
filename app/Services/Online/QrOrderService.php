<?php

namespace App\Services\Online;

use App\Models\Online\QrOrder;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;

class QrOrderService extends BaseService
{
    protected array $searchable = ['session_token', 'customer_phone'];
    protected array $filterable = ['status', 'branch_id'];
    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return QrOrder::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['table', 'order']);

        $user = Auth::user();
        if ($user && ! $user->hasRole('super_admin')) {
            $branchId = $user->staff?->branch_id;
            if ($branchId) {
                $query->where('branch_id', $branchId);
            }
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('session_token', 'like', "%{$search}%")
                  ->orWhere('customer_phone', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function closeSession(QrOrder $qrOrder): QrOrder
    {
        $qrOrder->update(['status' => 'closed']);
        return $qrOrder->fresh();
    }
}