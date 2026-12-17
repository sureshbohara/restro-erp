<?php

namespace App\Services\Audit;

use App\Models\Security\AuditTrail;
use App\Models\Auth\User;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;

class AuditTrailService extends BaseService
{
    protected array $searchable = ['event', 'auditable_type', 'ip_address', 'url'];
    protected array $filterable = ['event', 'auditable_type', 'user_id'];
    protected array $relations = ['user:id,username,email'];

    protected function model(): string
    {
        return AuditTrail::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        // Custom date range filter
        if (!empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->latest('created_at')->paginate($perPage)->withQueryString();
    }

    public function getDropdownData(): array
    {
        $events = AuditTrail::select('event')
            ->distinct()
            ->pluck('event')
            ->map(fn($e) => ['value' => $e, 'label' => ucfirst($e)])
            ->values()
            ->all();

        $subjectTypes = AuditTrail::select('auditable_type')
            ->distinct()
            ->pluck('auditable_type')
            ->map(fn($t) => ['value' => $t, 'label' => class_basename($t)])
            ->values()
            ->all();

        $users = User::where('is_active', true)
            ->orderBy('username')
            ->get(['id', 'username', 'email'])
            ->map(fn($u) => ['value' => $u->id, 'label' => $u->username ?? $u->email])
            ->all();

        return [
            'events' => $events,
            'subjectTypes' => $subjectTypes,
            'users' => $users,
        ];
    }

    public function log(
        string $event,
        $auditable,
        array $oldValues = [],
        array $newValues = [],
        ?string $url = null,
        ?string $ipAddress = null
    ): AuditTrail {
        return AuditTrail::create([
            'user_id' => auth()->id(),
            'event' => $event,
            'auditable_type' => get_class($auditable),
            'auditable_id' => $auditable->id,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'url' => $url ?? request()->url(),
            'ip_address' => $ipAddress ?? request()->ip(),
        ]);
    }
}