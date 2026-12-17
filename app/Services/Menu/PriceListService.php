<?php

namespace App\Services\Menu;

use App\Models\Menu\PriceList;
use App\Models\Menu\PriceListItem;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class PriceListService extends BaseService
{
    protected array $searchable = [
        'name',
    ];

    protected array $filterable = [
        'branch_id',
        'type',
        'is_active',
    ];

    protected array $relations = [
        'items.menuItem:id,name',
    ];

    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return PriceList::class;
    }

  
    public function create(array $data): PriceList
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $priceList = $this->model()::create($data);

            if (!empty($items)) {
                foreach ($items as $item) {
                    PriceListItem::create([
                        'price_list_id' => $priceList->id,
                        'menu_item_id' => $item['menu_item_id'],
                        'price' => $item['price'],
                    ]);
                }
            }

            return $priceList->load('items.menuItem');
        });
    }

 
    public function update($model, array $data): PriceList
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $model->update($data);

            $model->items()->delete();

            if (!empty($items)) {
                foreach ($items as $item) {
                    PriceListItem::create([
                        'price_list_id' => $model->id,
                        'menu_item_id' => $item['menu_item_id'],
                        'price' => $item['price'],
                    ]);
                }
            }

            return $model->load('items.menuItem');
        });
    }
}