<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Models\Notification\MessageLog;
use App\Services\Notification\MessageLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MessageLogController extends Controller
{
    public function __construct(protected MessageLogService $service) {}

    public function index(Request $request){
        $logs = $this->service->getAll($request->all());

        $formattedLogs = $logs->getCollection()->map(function ($log) {
            return [
                'id' => $log->id,
                'channel' => $log->channel,
                'recipient' => $log->recipient,
                'template' => $log->template,
                'message' => $log->message,
                'status' => $log->status,
                'error' => $log->error,
                'customer' => $log->customer ? [
                    'name' => $log->customer->name,
                    'phone' => $log->customer->phone,
                ] : null,
                'sent_at' => $log->sent_at?->diffForHumans(),
                'sent_at_exact' => $log->sent_at?->format('Y-m-d H:i:s'),
                'created_at' => $log->created_at->diffForHumans(),
            ];
        });

        return Inertia::render('Notification/MessageLogs', [
            'logs' => [
                'data' => $formattedLogs,
                'links' => $logs->linkCollection()->toArray(),
                'total' => $logs->total(),
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
            ],
            'filters' => $request->only(['search', 'channel', 'status', 'date_from', 'date_to']),
            'channels' => $this->service->getChannels(),
            'statuses' => $this->service->getStatuses(),
        ]);
    }

    public function show(MessageLog $messageLog){
        $messageLog->load(['customer:id,name,phone,email', 'branch:id,name']);

        return Inertia::render('Notification/MessageLogShow', [
            'log' => [
                'id' => $messageLog->id,
                'channel' => $messageLog->channel,
                'recipient' => $messageLog->recipient,
                'template' => $messageLog->template,
                'message' => $messageLog->message,
                'status' => $messageLog->status,
                'error' => $messageLog->error,
                'customer' => $messageLog->customer ? [
                    'name' => $messageLog->customer->name,
                    'phone' => $messageLog->customer->phone,
                    'email' => $messageLog->customer->email,
                ] : null,
                'branch' => $messageLog->branch?->name,
                'sent_at' => $messageLog->sent_at?->format('Y-m-d H:i:s'),
                'created_at' => $messageLog->created_at->format('Y-m-d H:i:s'),
            ],
        ]);
    }
}