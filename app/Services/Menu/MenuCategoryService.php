<?php

namespace App\Services\Menu;

use App\Models\Menu\MenuCategory;
use App\Services\BaseService;

class MenuCategoryService extends BaseService
{
    protected array $searchable = [
        'name',
    ];

    protected array $filterable = [
        'branch_id',
        'parent_id',
        'is_active',
    ];

    protected array $relations = [
        'parent:id,name',
        'children:id,name,parent_id',
    ];

    protected string $defaultSort = 'sort_order';
    protected string $defaultDirection = 'asc';
    protected string $statusColumn = 'is_active';

    protected function model(): string
    {
        return MenuCategory::class;
    }

   
    public function getParentCategories(): array
    {
        return MenuCategory::whereNull('parent_id')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn($c) => [
                'value' => $c->id,
                'label' => $c->name,
            ])
            ->values()
            ->all();
    }

    public function getCategoriesTree(): array
    {
        return MenuCategory::with('children')
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'children' => $c->children->map(fn($child) => [
                    'id' => $child->id,
                    'name' => $child->name,
                ]),
            ])
            ->toArray();
    }
}