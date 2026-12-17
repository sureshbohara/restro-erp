<?php

namespace App\Services\Auth;

use App\Models\Auth\Role;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;

class RoleService extends BaseService
{
    protected array $searchable = ['role_name', 'role_code'];
    protected array $filterable = ['is_active']; 
    protected array $relations = ['permissions']; 

    protected function model(): string
    {
        return Role::class;
    }

    public function create(array $data): Model
    {
        $permissions = $data['permissions'] ?? [];
        unset($data['permissions']); 

        $role = parent::create($data);
        
        if (!empty($permissions)) {
            $role->permissions()->sync($permissions);
        }
        
        return $role;
    }

    public function update(Model $model, array $data): Model
    {
        $permissions = $data['permissions'] ?? null;
        unset($data['permissions']);

        $role = parent::update($model, $data);
        
        if ($permissions !== null) {
            $role->permissions()->sync($permissions);
        }
        
        return $role;
    }
}