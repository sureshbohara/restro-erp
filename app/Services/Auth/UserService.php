<?php

namespace App\Services\Auth;

use App\Models\Auth\User;
use App\Models\Auth\Role;
use App\Models\Branch\Branch;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Model;

class UserService extends BaseService
{
    protected array $searchable = ['username', 'email', 'name'];
    protected array $filterable = ['is_active']; 
    protected array $relations  = ['staff', 'roles']; 

    protected function model(): string
    {
        return User::class;
    }

    public function create(array $data): Model
    {
        $data['password'] = Hash::make($data['password']);
        if (empty($data['name'])) {
            $data['name'] = ucfirst(str_replace(['_', '.', '-'], ' ', $data['username'] ?? 'User'));
        }
        
        $roles = $data['roles'] ?? [];
        unset($data['roles']); 
        
        $user = parent::create($data);
        
        if (!empty($roles)) {
            $user->roles()->sync($roles);
        }
        
        return $user;
    }

    public function update(Model $model, array $data): Model
    {
        if (empty($data['name']) && !empty($data['username'])) {
            $data['name'] = ucfirst(str_replace(['_', '.', '-'], ' ', $data['username']));
        }
        
        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $roles = $data['roles'] ?? null;
        unset($data['roles']);

        $user = parent::update($model, $data);

        if ($roles !== null) {
            $user->roles()->sync($roles);
        }
        
        return $user;
    }

    public function getDropdownData(): array
    {
        return [
            'roles' => Role::where('is_active', true)
                           ->get(['id', 'role_name', 'role_code']),
            'branches' => Branch::where('status', 'active')
                                ->get(['id', 'name']), 
        ];
    }
}