<?php

namespace App\Services\Online;

use App\Models\Online\OnlineOrder;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class OnlineOrderService extends BaseService
{
    protected array $filterable = ['status', 'source', 'branch_id'];
    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return OnlineOrder::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['order', 'branch']);

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['source'])) {
            $query->where('source', $filters['source']);
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_phone', 'like', "%{$search}%")
                  ->orWhere('external_order_id', 'like', "%{$search}%");
            });
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function accept(OnlineOrder $order): OnlineOrder
    {
        $order->update(['status' => 'accepted']);
        return $order->fresh();
    }

    public function cancel(OnlineOrder $order): OnlineOrder
    {
        $order->update(['status' => 'cancelled']);
        return $order->fresh();
    }
}