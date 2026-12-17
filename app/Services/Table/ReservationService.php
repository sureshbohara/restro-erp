<?php

namespace App\Services\Table;

use App\Models\Table\Reservation;
use App\Models\Table\Table;
use App\Models\Order\Order;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB; 

class ReservationService extends BaseService
{
    protected array $searchable = ['customer_name', 'phone'];
    protected array $filterable = ['status', 'branch_id', 'table_id'];
    protected array $relations = ['table', 'customer'];
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return Reservation::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('customer_name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['date'])) {
            $query->whereDate('reservation_date', $filters['date']);
        } else {
            $query->whereDate('reservation_date', today());
        }

        return $query->orderBy('reservation_date', 'desc')
                     ->orderBy('reservation_time', 'asc')
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function confirm(Reservation $reservation): Reservation
    {
        return DB::transaction(function () use ($reservation) {
            $reservation->update(['status' => 'confirmed']);
            if ($reservation->table_id) {
                Table::where('id', $reservation->table_id)
                     ->update(['status' => 'reserved']);
            }
            
            return $reservation->fresh(['table']);
        });
    }


    public function seat(Reservation $reservation): Reservation
    {
        return DB::transaction(function () use ($reservation) {
            $reservation->update(['status' => 'seated']);
            
            if ($reservation->table_id) {
                Table::where('id', $reservation->table_id)
                     ->update(['status' => 'occupied']);
            }
            
            return $reservation->fresh(['table']);
        });
    }

 
    public function cancel(Reservation $reservation): Reservation
    {
        return DB::transaction(function () use ($reservation) {
            $reservation->update(['status' => 'cancelled']);
            if ($reservation->table_id) {
                $hasOtherActiveReservation = Reservation::where('table_id', $reservation->table_id)
                    ->where('id', '!=', $reservation->id)
                    ->whereIn('status', ['pending', 'confirmed', 'seated'])
                    ->exists();
                $hasActiveOrder = Order::where('table_id', $reservation->table_id)
                    ->whereIn('status', ['draft', 'hold', 'confirmed', 'in_kitchen', 'ready', 'served', 'billed'])
                    ->exists();
                if (!$hasOtherActiveReservation && !$hasActiveOrder) {
                    Table::where('id', $reservation->table_id)
                         ->update(['status' => 'available']);
                }
            }
            
            return $reservation->fresh(['table']);
        });
    }
}