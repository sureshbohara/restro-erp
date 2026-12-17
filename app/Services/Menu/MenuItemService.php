<?php

namespace App\Services\Menu;

use App\Models\Menu\MenuItem;
use App\Models\Menu\MenuCategory;
use App\Models\Menu\ModifierGroup;
use App\Models\Master\TaxRate;
use App\Models\Branch\Branch;
use App\Models\Kitchen\PreparationCounter; 
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class MenuItemService extends BaseService
{
    protected array $searchable = ['name', 'sku', 'description'];

    protected array $filterable = [
        'branch_id', 'menu_category_id', 'is_active', 'in_stock', 'is_veg',
    ];

    protected array $relations = [
        'category:id,name',
        'taxRate:id,name,rate', 
        'modifierGroups:id,name',
        'variants',
    ];

    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return MenuItem::class;
    }

    public function create(array $data): MenuItem
    {
        return DB::transaction(function () use ($data) {
            $variants = $data['variants'] ?? [];
            $modifierGroupIds = $data['modifier_group_ids'] ?? [];

            unset($data['variants'], $data['modifier_group_ids']);

            $item = $this->model()::create($data);

            if (!empty($variants)) {
                foreach ($variants as $variant) {
                    if (empty($variant['name']) || !isset($variant['price'])) continue;
                    $item->variants()->create([
                        'name'       => $variant['name'],
                        'price'      => $variant['price'],
                        'cost_price' => $variant['cost_price'] ?? 0,
                    ]);
                }
            }

            if (!empty($modifierGroupIds)) {
                $item->modifierGroups()->sync($modifierGroupIds);
            }

            return $item->load(['variants', 'modifierGroups', 'category', 'taxRate']);
        });
    }

    public function update($model, array $data): MenuItem
    {
        return DB::transaction(function () use ($model, $data) {
            $variants = $data['variants'] ?? [];
            $modifierGroupIds = $data['modifier_group_ids'] ?? [];

            unset($data['variants'], $data['modifier_group_ids']);

            $model->update($data);

            $model->variants()->delete();
            if (!empty($variants)) {
                foreach ($variants as $variant) {
                    if (empty($variant['name']) || !isset($variant['price'])) continue;
                    $model->variants()->create([
                        'name'       => $variant['name'],
                        'price'      => $variant['price'],
                        'cost_price' => $variant['cost_price'] ?? 0,
                    ]);
                }
            }

            if (!empty($modifierGroupIds)) {
                $model->modifierGroups()->sync($modifierGroupIds);
            } else {
                $model->modifierGroups()->detach();
            }

            return $model->load(['variants', 'modifierGroups', 'category', 'taxRate']);
        });
    }

    public function getDropdownData(): array
    {
        return [
            'categories' => MenuCategory::where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn($c) => ['value' => $c->id, 'label' => $c->name])
                ->values()
                ->all(),

            'tax_rates' => TaxRate::where('is_active', true)
                ->get(['id', 'name', 'rate']) 
                ->map(fn($t) => [
                    'value' => $t->id,
                    'label' => "{$t->name} ({$t->rate}%)",
                ])
                ->values()
                ->all(),

            'branches' => Branch::where('status', 'active')
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn($b) => ['value' => $b->id, 'label' => $b->name])
                ->values()
                ->all(),


            'preparation_counters' => PreparationCounter::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn($c) => [
                    'value' => $c->id,
                    'label' => $c->name,
                ])
                ->values()
                ->all(),

            

            'modifier_groups' => ModifierGroup::with('modifiers')
                ->get()
                ->map(fn($g) => [
                    'value' => $g->id,
                    'label' => $g->name,
                    'modifiers' => $g->modifiers->map(fn($m) => [
                        'id'    => $m->id,
                        'name'  => $m->name,
                        'price' => $m->price,
                    ]),
                ])
                ->values()
                ->all(),
        ];
    }
}