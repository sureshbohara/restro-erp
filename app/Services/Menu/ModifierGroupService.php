<?php

namespace App\Services\Menu;

use App\Models\Menu\Modifier;
use App\Models\Menu\ModifierGroup;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class ModifierGroupService extends BaseService
{
    protected array $searchable = ['name'];
    protected array $filterable = ['is_required'];
    protected array $relations = ['modifiers'];
    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return ModifierGroup::class;
    }


    public function create(array $data): ModifierGroup
    {
        return DB::transaction(function () use ($data) {
            $modifiers = $data['modifiers'] ?? [];
            unset($data['modifiers']);

            $group = $this->model()::create($data);

            if (!empty($modifiers)) {
                foreach ($modifiers as $modifier) {
                    Modifier::create([
                        'modifier_group_id' => $group->id, 
                        'name' => $modifier['name'],
                        'price' => $modifier['price'] ?? 0,
                        'is_active' => $modifier['is_active'] ?? true,
                    ]);
                }
            }

            return $group->load('modifiers');
        });
    }

   
    public function update($model, array $data): ModifierGroup
    {
        return DB::transaction(function () use ($model, $data) {
            $modifiers = $data['modifiers'] ?? [];
            unset($data['modifiers']);

        
            $model->update($data);

    
            $model->modifiers()->delete();

     
            if (!empty($modifiers)) {
                foreach ($modifiers as $modifier) {
                    Modifier::create([
                        'modifier_group_id' => $model->id, 
                        'name' => $modifier['name'],
                        'price' => $modifier['price'] ?? 0,
                        'is_active' => $modifier['is_active'] ?? true,
                    ]);
                }
            }

            return $model->load('modifiers');
        });
    }
}