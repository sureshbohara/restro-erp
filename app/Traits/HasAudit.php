<?php

namespace App\Traits;

use App\Models\Security\AuditTrail;

trait HasAudit
{
    public static function bootHasAudit(): void
    {
        static::created(fn($model) => self::logActivity('created', $model));
        static::updated(fn($model) => self::logActivity('updated', $model));
        static::deleted(fn($model) => self::logActivity('deleted', $model));
    }

    protected static function logActivity(string $action, $model): void
    {
        if (!auth()->check()) {
            return;
        }

        $user = auth()->user();
        $newValues = $model->getAttributes();
        
        unset($newValues['password'], $newValues['password_confirmation']);

        AuditTrail::create([
            'user_id'        => $user->id,
            'event'          => $action, 
            'auditable_type' => get_class($model),
            'auditable_id'   => $model->id,
            'old_values'     => $action === 'updated' ? json_encode($model->getOriginal()) : null,
            'new_values'     => $action !== 'deleted' ? json_encode($newValues) : null,
            'url'            => request()->fullUrl(),
            'ip_address'     => request()->ip(),
        ]);
    }
}