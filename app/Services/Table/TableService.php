<?php

namespace App\Services\Table;

use App\Models\Table\Table;
use App\Models\Table\Floor;
use App\Models\Table\Section;
use App\Models\Order\Order;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;

class TableService extends BaseService
{
    protected array $searchable = ['name', 'code'];
    protected array $filterable = ['floor_id', 'status', 'branch_id'];
    protected array $relations = ['floor:id,name', 'section:id,name'];
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return Table::class;
    }

 

    public function getLiveStatus(int $branchId): array
    {
        $floors = Floor::where('branch_id', $branchId)
            ->where('is_active', true)
            ->with(['sections.tables' => function ($query) {
                $query->orderBy('name');
            }])
            ->orderBy('sort_order')
            ->get();

        return $floors->map(function ($floor) {
            return [
                'id'       => $floor->id,
                'name'     => $floor->name,
                'sections' => $floor->sections->map(function ($section) {
                    return [
                        'id'     => $section->id,
                        'name'   => $section->name,
                        'tables' => $section->tables->map(function ($table) {
                            $activeOrder = Order::where('table_id', $table->id)
                                ->whereIn('status', ['draft', 'hold', 'confirmed', 'in_kitchen', 'ready', 'served', 'billed'])
                                ->orderByDesc('created_at')
                                ->first();

                            $durationText = '—';
                            $totalText = '—';

                            if ($activeOrder) {
                                $minutes = now()->diffInMinutes($activeOrder->created_at);
                                $hours = floor($minutes / 60);
                                $mins = $minutes % 60;
                                $durationText = $hours > 0 ? "{$hours}h {$mins}m" : "{$mins} mins";
                                $totalText = 'Rs. ' . number_format($activeOrder->total_amount, 2);
                            }

                            return [
                                'id'              => $table->id,
                                'name'            => $table->name,
                                'capacity'        => $table->capacity,
                                'status'          => $table->status,
                                'is_virtual'      => $table->is_virtual,
                                'active_duration' => $durationText,
                                'active_total'    => $totalText,
                            ];
                        })->values(),
                    ];
                })->values(),
            ];
        })->toArray();
    }

    public function getFloors(?int $branchId = null): array
    {
        $query = Floor::where('is_active', true);
        
        if ($branchId) {
            $query->where('branch_id', $branchId);
        }

        return $query->orderBy('sort_order')
            ->get(['id', 'name'])
            ->map(fn ($f) => ['value' => $f->id, 'label' => $f->name])
            ->all();
    }

    public function getSections(?int $branchId = null): array
    {
        return Section::with('floor:id,name')
            ->when($branchId, function ($query) use ($branchId) {
                $query->whereHas('floor', function ($q) use ($branchId) {
                    $q->where('branch_id', $branchId);
                });
            })
            ->orderBy('name')
            ->get(['id', 'name', 'floor_id'])
            ->all();
    }
}