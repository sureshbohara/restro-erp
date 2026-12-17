<?php

namespace App\Http\Controllers\Audit;

use App\Http\Controllers\Controller;
use App\Models\Security\AuditTrail;
use App\Services\Audit\AuditTrailService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditTrailController extends Controller
{
    public function __construct(protected AuditTrailService $service) {}

    public function index(Request $request){
        $filters = $request->only(['search', 'event', 'subject_type', 'user_id', 'date_from', 'date_to']);
        $logs = $this->service->getAll($filters);

        $formattedLogs = $logs->getCollection()->map(function ($log) {
            return [
                'id' => $log->id,
                'event' => $log->event,
                'subject_type' => class_basename($log->auditable_type),
                'subject_type_full' => $log->auditable_type,
                'subject_id' => $log->auditable_id,
                'user' => $log->user ? [
                    'id' => $log->user->id,
                    'name' => $log->user->username ?? $log->user->email,
                    'email' => $log->user->email,
                ] : null,
                'old_values' => $log->old_values ?? [],
                'new_values' => $log->new_values ?? [],
                'ip_address' => $log->ip_address,
                'url' => $log->url,
                'created_at_human' => $log->created_at->diffForHumans(),
                'created_at_exact' => $log->created_at->format('Y-m-d H:i:s'),
            ];
        });

        return Inertia::render('Audit/Index', [
            'logs' => [
                'data' => $formattedLogs,
                'links' => $logs->linkCollection()->toArray(),
                'total' => $logs->total(),
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
            ],
            'filters' => $filters,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function show(AuditTrail $log){
        $log->load('user:id,username,email');

        $oldValues = is_string($log->old_values) ? json_decode($log->old_values, true) ?? [] : ($log->old_values ?? []);
        $newValues = is_string($log->new_values) ? json_decode($log->new_values, true) ?? [] : ($log->new_values ?? []);

        return Inertia::render('Audit/Show', [
            'log' => [
                'id' => $log->id,
                'event' => $log->event,
                'subject_type' => class_basename($log->auditable_type),
                'subject_type_full' => $log->auditable_type,
                'subject_id' => $log->auditable_id,
                'user' => $log->user ? [
                    'id' => $log->user->id,
                    'name' => $log->user->username ?? $log->user->email,
                    'email' => $log->user->email,
                ] : null,
                'old_values' => $oldValues,
                'new_values' => $newValues,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'url' => $log->url,
                'created_at_exact' => $log->created_at->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    public function export(Request $request){
        $filters = $request->only(['search', 'event', 'subject_type', 'user_id', 'date_from', 'date_to']);
        $logs = $this->service->getAll(array_merge($filters, ['per_page' => 1000]));

        $csv = "ID,Event,Subject Type,Subject ID,User,IP Address,URL,Created At\n";

        foreach ($logs as $log) {
            $csv .= sprintf(
                "%d,%s,%s,%d,%s,%s,%s,%s\n",
                $log->id,
                $log->event,
                class_basename($log->auditable_type),
                $log->auditable_id,
                $log->user?->username ?? $log->user?->email ?? 'System',
                $log->ip_address ?? '',
                $log->url ?? '',
                $log->created_at->format('Y-m-d H:i:s')
            );
        }

        return response($csv)
            ->header('Content-Type', 'text/csv')
            ->header('Content-Disposition', 'attachment; filename="audit_trail_' . date('Y-m-d') . '.csv"');
    }
}