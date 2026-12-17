<?php

namespace App\Services\CRM;

use App\Models\CRM\Customer;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class CustomerService extends BaseService
{
    protected array $searchable = ['name', 'phone', 'email', 'code'];
    protected array $filterable = ['membership_tier_id', 'segment', 'is_active'];
    protected string $defaultSort = 'name';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

    protected function model(): string { return Customer::class; }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['membershipTier']);

        if (!empty($filters['search'])) {
            $query->where(function (Builder $q) use ($filters) {
                $q->where('name', 'like', "%{$filters['search']}%")
                  ->orWhere('phone', 'like', "%{$filters['search']}%")
                  ->orWhere('email', 'like', "%{$filters['search']}%");
            });
        }

        if (!empty($filters['membership_tier_id'])) {
            $query->where('membership_tier_id', $filters['membership_tier_id']);
        }

        if (!empty($filters['segment'])) {
            $query->where('segment', $filters['segment']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)->paginate($perPage)->withQueryString();
    }

    public function generateCode(): string
    {
        $last = Customer::orderBy('id', 'desc')->first();
        $nextId = $last ? $last->id + 1 : 1;
        return 'CUST-' . str_pad($nextId, 5, '0', STR_PAD_LEFT);
    }

    public function updateSegment(Customer $customer): void
    {
        if ($customer->total_spent >= 50000) {
            $segment = 'vip';
        } elseif ($customer->total_spent >= 10000) {
            $segment = 'regular';
        } elseif ($customer->total_orders > 0) {
            $segment = 'new';
        } else {
            $segment = 'inactive';
        }
        
        if ($customer->segment !== $segment) {
            $customer->update(['segment' => $segment]);
        }
    }
}