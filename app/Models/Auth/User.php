<?php

namespace App\Models\Auth;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Notifications\Notifiable;
use App\Models\Staff\Staff;

class User extends Authenticatable
{
    use SoftDeletes, Notifiable;

    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'staff_id',
        'is_active',
        'is_locked',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'is_active' => 'boolean',
        'is_locked' => 'boolean',
        'password' => 'hashed',
    ];

    public function routeNotificationForMail($notification)
    {
        return $this->email;
    }

    public function routeNotificationForDatabase($notification)
    {
        return $this->id;
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'user_roles')
            ->withPivot(['branch_id', 'assigned_by', 'assigned_at'])
            ->withTimestamps();
    }

    public function hasPermission(string $permissionCode, ?int $branchId = null): bool
    {
        $query = $this->roles()
            ->where('roles.is_active', true)
            ->whereHas('permissions', function ($q) use ($permissionCode) {
                $q->where('permission_code', $permissionCode);
            });

        if ($branchId !== null) {
            $query->wherePivot('branch_id', $branchId);
        }

        return $query->exists();
    }

    public function hasRole(string $roleCode, ?int $branchId = null): bool
    {
        $query = $this->roles()
            ->where('roles.is_active', true)
            ->where('role_code', $roleCode);

        if ($branchId !== null) {
            $query->wherePivot('branch_id', $branchId);
        }

        return $query->exists();
    }

    public function hasAnyPermission(array $permissionCodes, ?int $branchId = null): bool
    {
        $query = $this->roles()
            ->where('roles.is_active', true)
            ->whereHas('permissions', function ($q) use ($permissionCodes) {
                $q->whereIn('permission_code', $permissionCodes);
            });

        if ($branchId !== null) {
            $query->wherePivot('branch_id', $branchId);
        }

        return $query->exists();
    }

    public function isActive(): bool
    {
        return $this->is_active && !$this->is_locked;
    }
}