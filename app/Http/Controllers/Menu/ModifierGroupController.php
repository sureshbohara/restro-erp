<?php

namespace App\Http\Controllers\Menu;

use App\Http\Controllers\Controller;
use App\Http\Requests\Menu\ModifierGroupRequest;
use App\Models\Menu\ModifierGroup;
use App\Services\Menu\ModifierGroupService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ModifierGroupController extends Controller
{
    public function __construct(protected ModifierGroupService $service) {}

    public function index(Request $request)
    {
        $groups = $this->service->getAll($request->all());
        
        return Inertia::render('Menu/ModifierGroups/Index', [
            'groups' => $groups,
            'filters' => $request->only(['search', 'is_required']),
        ]);
    }

    public function store(ModifierGroupRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Modifier group created successfully.');
    }

    public function update(ModifierGroupRequest $request, ModifierGroup $modifier_group)
    {
        $this->service->update($modifier_group, $request->validated());
        return back()->with('success', 'Modifier group updated successfully.');
    }

    public function destroy(ModifierGroup $modifier_group)
    {
        $this->service->delete($modifier_group);
        return back()->with('success', 'Modifier group deleted successfully.');
    }
}