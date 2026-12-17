<?php

namespace App\Services\Auth;

use App\Models\Auth\Permission;
use App\Services\BaseService;

class PermissionService extends BaseService
{
    protected array $searchable = ['permission_name', 'permission_code', 'module'];
    protected array $filterable = ['module', 'action'];

    protected function model(): string
    {
        return Permission::class;
    }

    public function getDropdownData(): array
    {
        return [];
    }

    public function getAllGrouped()
    {
        return Permission::orderBy('module')->orderBy('action')
            ->get()
            ->groupBy('module');
    }
}