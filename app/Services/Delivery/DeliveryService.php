<?php

namespace App\Services\Delivery;

use App\Models\Delivery\Delivery;
use App\Models\Delivery\Rider;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class DeliveryService extends BaseService
{
    protected array $filterable = ['status', 'rider_id', 'branch_id'];
    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return Delivery::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['order', 'rider', 'zone']);

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['rider_id'])) {
            $query->where('rider_id', $filters['rider_id']);
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->whereHas('order', function ($oq) use ($search) {
                    $oq->where('order_no', 'like', "%{$search}%");
                })
                ->orWhere('receiver_name', 'like', "%{$search}%")
                ->orWhere('receiver_phone', 'like', "%{$search}%");
            });
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function assignRider(Delivery $delivery, int $riderId): Delivery
    {
        return DB::transaction(function () use ($delivery, $riderId) {
            $delivery->update([
                'rider_id' => $riderId,
                'status'   => 'assigned',
            ]);

            Rider::where('id', $riderId)->update(['status' => 'busy']);

            return $delivery->fresh(['rider']);
        });
    }

    public function dispatch(Delivery $delivery): Delivery
    {
        return DB::transaction(function () use ($delivery) {
            $delivery->update([
                'status'        => 'on_way',
                'dispatched_at' => now(),
            ]);

            return $delivery->fresh();
        });
    }

    public function markDelivered(Delivery $delivery): Delivery
    {
        return DB::transaction(function () use ($delivery) {
            $delivery->update([
                'status'       => 'delivered',
                'delivered_at' => now(),
            ]);

            if ($delivery->rider_id) {
                Rider::where('id', $delivery->rider_id)->update(['status' => 'available']);
            }

            return $delivery->fresh();
        });
    }

    public function cancel(Delivery $delivery): Delivery
    {
        return DB::transaction(function () use ($delivery) {
            $delivery->update(['status' => 'cancelled']);

            if ($delivery->rider_id) {
                Rider::where('id', $delivery->rider_id)->update(['status' => 'available']);
            }

            return $delivery->fresh();
        });
    }
}