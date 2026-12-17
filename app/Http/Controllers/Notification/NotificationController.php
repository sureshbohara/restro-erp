<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationController extends Controller
{
   
    public function recent(Request $request){
        $user = $request->user();
        if (!$user) {
            return response()->json([
                'notifications' => [],
                'unread_count' => 0,
            ]);
        }
        $notifications = $user->notifications()
            ->latest('created_at')
            ->take(10)
            ->get()
            ->map(function ($notif) {
                $data = $notif->data;

                return [
                    'id' => $notif->id,
                    'title' => $data['title'] ?? $data['subject'] ?? 'Notification',
                    'message' => $data['message'] ?? $data['body'] ?? '',
                    'priority' => $data['priority'] ?? 'normal',
                    'is_read' => !is_null($notif->read_at),
                    'created_at' => $notif->created_at?->diffForHumans() ?? '',
                    'url' => $data['url'] ?? $data['action_url'] ?? null,
                ];
            });

        $unreadCount = $user->unreadNotifications()->count();
        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ]);
    }

    public function index(Request $request){
        $user = $request->user();
        $notifications = $user->notifications()
            ->when($request->filled('unread'), fn($q) => $q->whereNull('read_at'))
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();
        $unreadCount = $user->unreadNotifications()->count();
        return Inertia::render('Notification/Index', [
            'notifications' => [
                'data' => $notifications->getCollection()->map(function ($notif) {
                    return [
                        'id' => $notif->id,
                        'type' => class_basename($notif->type),
                        'data' => $notif->data,
                        'read_at' => $notif->read_at?->diffForHumans(),
                        'created_at' => $notif->created_at->diffForHumans(),
                        'created_at_exact' => $notif->created_at->format('Y-m-d H:i:s'),
                    ];
                }),
                'links' => $notifications->linkCollection()->toArray(),
                'total' => $notifications->total(),
                'current_page' => $notifications->currentPage(),
                'last_page' => $notifications->lastPage(),
            ],
            'unreadCount' => $unreadCount,
            'filters' => $request->only(['unread']),
        ]);
    }

    public function markAsRead(Request $request, $notificationId){
        $request->user()
            ->notifications()
            ->where('id', $notificationId)
            ->first()
            ?->markAsRead();
        return back()->with('success', 'Notification marked as read.');
    }

    public function markAllAsRead(Request $request){
        $request->user()->unreadNotifications->markAsRead();
        return back()->with('success', 'All notifications marked as read.');
    }
    
}