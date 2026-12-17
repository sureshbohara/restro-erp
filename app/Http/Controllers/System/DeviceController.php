<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Models\Security\Device;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DeviceController extends Controller
{
    public function index(Request $request){
        $devices = Device::with('branch:id,name')
            ->when($request->filled('search'), function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('device_id', 'like', "%{$request->search}%");
            })
            ->when($request->filled('type'), fn($q) => $q->where('type', $request->type))
            ->when($request->filled('is_active'), fn($q) => $q->where('is_active', $request->boolean('is_active')))
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        $formattedDevices = $devices->getCollection()->map(function ($d) {
            return [
                'id' => $d->id,
                'name' => $d->name,
                'type' => $d->type,
                'device_id' => $d->device_id,
                'branch' => $d->branch?->name,
                'is_active' => $d->is_active,
                'is_online' => $d->isOnline(),
                'last_seen_at' => $d->last_seen_at?->diffForHumans(),
                'last_seen_exact' => $d->last_seen_at?->format('Y-m-d H:i:s'),
                'created_at' => $d->created_at->diffForHumans(),
            ];
        });

        return Inertia::render('System/Devices/Index', [
            'devices' => [
                'data' => $formattedDevices,
                'links' => $devices->linkCollection()->toArray(),
                'total' => $devices->total(),
                'current_page' => $devices->currentPage(),
                'last_page' => $devices->lastPage(),
            ],
            'filters' => $request->only(['search', 'type', 'is_active']),
            'deviceTypes' => [
                ['value' => 'pos', 'label' => 'POS Terminal'],
                ['value' => 'kds', 'label' => 'Kitchen Display'],
                ['value' => 'printer', 'label' => 'Printer'],
                ['value' => 'tablet', 'label' => 'Tablet'],
            ],
            'branches' => \App\Models\Branch\Branch::where('status', 'active')
                ->get(['id', 'name'])
                ->map(fn($b) => ['value' => $b->id, 'label' => $b->name])
                ->values()
                ->all(),
        ]);
    }

    public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:pos,kds,printer,tablet',
            'device_id' => 'required|string|unique:devices,device_id',
            'branch_id' => 'nullable|exists:branches,id',
        ]);

        Device::create($validated);

        return back()->with('success', 'Device registered successfully.');
    }

    public function update(Request $request, Device $device){
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:pos,kds,printer,tablet',
            'device_id' => 'required|string|unique:devices,device_id,' . $device->id,
            'branch_id' => 'nullable|exists:branches,id',
        ]);

        $device->update($validated);

        return back()->with('success', 'Device updated successfully.');
    }

    public function updateStatus(Request $request, Device $device){
        $request->validate(['is_active' => 'required|boolean']);
        $device->update(['is_active' => $request->boolean('is_active')]);

        return back()->with('success', 'Device status updated.');
    }

    public function destroy(Device $device){
        $device->delete();

        return back()->with('success', 'Device deleted successfully.');
    }
}