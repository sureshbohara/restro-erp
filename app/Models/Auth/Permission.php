<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Permission extends Model
{
    use HasFactory;

    protected $fillable = [
        'module',
        'permission_name',
        'permission_code',
        'action',
    ];

    public function roles()
    {
        return $this->belongsToMany(
                Role::class,
                'role_has_permissions',
                'permission_id',
                'role_id'
            )
            ->withTimestamps(); 
    }
}