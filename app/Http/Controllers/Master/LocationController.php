<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\LocationRequest;
use App\Models\Master\Location;
use App\Services\Master\LocationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LocationController extends Controller
{
    public function __construct(protected LocationService $service) {}

    public function index(Request $request){
        $locations = Location::with('parent:id,name')
            ->orderBy('name')
            ->get()
            ->map(fn($loc) => [
                'id'        => $loc->id,
                'name'      => $loc->name,
                'code'      => $loc->code,
                'type'      => $loc->type,
                'parent_id' => $loc->parent_id,
                'parent'    => $loc->parent?->name,
                'is_active' => $loc->is_active,
            ]);

        return Inertia::render('Master/Locations/Index', [
            'locations'       => ['data' => $locations],
            'locationTypes'   => $this->service->getLocationTypes(),
            'parentLocations' => $this->service->getParentLocations(),
        ]);
    }

    public function store(LocationRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Location created successfully.');
    }

    public function update(LocationRequest $request, Location $location){
        $this->service->update($location, $request->validated());
        return back()->with('success', 'Location updated successfully.');
    }

    public function destroy(Location $location){
        $this->service->delete($location);
        return back()->with('success', 'Location deleted successfully.');
    }

    public function updateStatus(Request $request, Location $location){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->updateStatus($location, $request->boolean('is_active'));
        return back()->with('success', 'Location status updated.');
    }
}