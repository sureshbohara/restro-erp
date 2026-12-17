<?php

namespace App\Services\Menu;

use App\Models\Menu\ComboMeal;
use App\Models\Menu\ComboMealItem;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class ComboMealService extends BaseService
{
    protected array $searchable = [
        'name',
    ];

    protected array $filterable = [
        'branch_id',
        'is_active',
    ];

    protected array $relations = [
        'items.menuItem:id,name,price',
    ];

    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return ComboMeal::class;
    }

    public function create(array $data): ComboMeal
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $combo = $this->model()::create($data);

            if (!empty($items)) {
                foreach ($items as $item) {
                    ComboMealItem::create([
                        'combo_meal_id' => $combo->id,
                        'menu_item_id'  => $item['menu_item_id'],
                        'quantity'      => $item['quantity'] ?? 1,
                    ]);
                }
            }

            return $combo->load('items.menuItem');
        });
    }

    public function update($model, array $data): ComboMeal
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $model->update($data);

            $model->items()->delete();

            if (!empty($items)) {
                foreach ($items as $item) {
                    ComboMealItem::create([
                        'combo_meal_id' => $model->id,
                        'menu_item_id'  => $item['menu_item_id'],
                        'quantity'      => $item['quantity'] ?? 1,
                    ]);
                }
            }

            return $model->load('items.menuItem');
        });
    }
}