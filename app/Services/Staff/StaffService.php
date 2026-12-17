<?php

namespace App\Services\Staff;

use App\Models\Staff\Staff;
use App\Services\BaseService;

class StaffService extends BaseService
{
    protected array $searchable = ['name', 'employee_code', 'phone', 'email'];
    protected array $filterable = ['branch_id', 'designation', 'status'];
    protected array $relations = ['branch:id,name', 'user:id,name,email'];
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return Staff::class;
    }

    public function getDesignations(): array
    {
        return [
            ['value' => 'manager', 'label' => 'Manager'],
            ['value' => 'cashier', 'label' => 'Cashier'],
            ['value' => 'waiter', 'label' => 'Waiter'],
            ['value' => 'chef', 'label' => 'Chef'],
            ['value' => 'rider', 'label' => 'Rider'],
            ['value' => 'cleaner', 'label' => 'Cleaner'],
        ];
    }
}