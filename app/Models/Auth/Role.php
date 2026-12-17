<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\Auth\User;
class Role extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'role_name',
        'role_code',
        'description',
        'is_system_role',
        'is_active',
    ];

    protected $casts = [
        'is_system_role' => 'boolean',
        'is_active'      => 'boolean',
    ];

   
    public function permissions()
    {
        return $this->belongsToMany(
                Permission::class,
                'role_has_permissions',
                'role_id',
                'permission_id'
            )
            ->withTimestamps(); 
    }

    public function users()
    {
        return $this->belongsToMany(
            User::class,
            'user_roles',
            'role_id',
            'user_id'
        )->withPivot('branch_id', 'assigned_by', 'assigned_at')
         ->withTimestamps();
    }
}