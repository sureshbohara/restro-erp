<?php

namespace App\Services\Online;

use App\Models\Online\ScheduledOrder;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class ScheduledOrderService extends BaseService
{
    protected array $filterable = ['status'];
    protected string $defaultSort = 'scheduled_at';
    protected string $defaultDirection = 'asc';

    protected function model(): string
    {
        return ScheduledOrder::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['order']);

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->whereHas('order', function ($oq) use ($search) {
                    $oq->where('order_no', 'like', "%{$search}%");
                });
            });
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function processOrder(ScheduledOrder $scheduledOrder): ScheduledOrder
    {
        $scheduledOrder->update(['status' => 'processing']);
        return $scheduledOrder->fresh();
    }
}