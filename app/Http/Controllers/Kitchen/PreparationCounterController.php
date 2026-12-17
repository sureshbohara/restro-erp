<?php

namespace App\Http\Controllers\Kitchen;

use App\Http\Controllers\Controller;
use App\Http\Requests\Kitchen\PreparationCounterRequest;
use App\Models\Kitchen\PreparationCounter;
use App\Services\Kitchen\PreparationCounterService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PreparationCounterController extends Controller
{
    public function __construct(protected PreparationCounterService $service)
    {
    }

 
    private function getUserBranchId(): int
    {
        $user = auth()->user();

        if ($user->hasRole('super_admin')) {
            return \App\Models\Branch\Branch::where('is_active', true)
                ->orderBy('id')
                ->first()
                ?->id ?? 1;
        }

        return $user->staff?->branch_id ?? 1;
    }

  
    public function index(Request $request): Response
    {
        $branchId = $this->getUserBranchId();

        return Inertia::render('Kitchen/PreparationCounters/Index', [
            'counters' => $this->service->getAll($request->all(), 20, $branchId),
            'filters'  => $request->only(['search', 'is_active']),
        ]);
    }

  
    public function create(): Response
    {
        return Inertia::render('Kitchen/PreparationCounters/Create');
    }


    public function store(PreparationCounterRequest $request)
    {
        $validatedData = $request->validated();

        $validatedData['branch_id'] = $this->getUserBranchId();

        $this->service->create($validatedData);

        return redirect()
            ->route('kitchen.preparation-counters.index')
            ->with('success', 'Preparation counter created successfully.');
    }

 
    public function show(PreparationCounter $preparationCounter): Response
    {
        $this->ensureCounterBelongsToUserBranch($preparationCounter);

        $preparationCounter->load([
            'kitchenOrders' => function ($query) {
                $query->with('order')
                      ->whereIn('status', ['pending', 'preparing', 'ready'])
                      ->orderByDesc('priority')
                      ->orderBy('created_at', 'asc')
                      ->limit(10);
            }
        ]);

        return Inertia::render('Kitchen/PreparationCounters/Show', [
            'counter' => $preparationCounter,
        ]);
    }

  
    public function edit(PreparationCounter $preparationCounter): Response
    {
        $this->ensureCounterBelongsToUserBranch($preparationCounter);

        return Inertia::render('Kitchen/PreparationCounters/Edit', [
            'counter' => $preparationCounter,
        ]);
    }

  
    public function update(PreparationCounterRequest $request, PreparationCounter $preparationCounter)
    {
        $this->ensureCounterBelongsToUserBranch($preparationCounter);

        $this->service->update($preparationCounter, $request->validated());

        return redirect()
            ->route('kitchen.preparation-counters.index')
            ->with('success', 'Preparation counter updated successfully.');
    }

  
    public function destroy(PreparationCounter $preparationCounter)
    {
        $this->ensureCounterBelongsToUserBranch($preparationCounter);

        if ($preparationCounter->kitchenOrders()->active()->exists()) {
            return back()->with('error', 'Cannot delete counter with active kitchen orders.');
        }

        $this->service->delete($preparationCounter);

        return redirect()
            ->route('kitchen.preparation-counters.index')
            ->with('success', 'Preparation counter deleted successfully.');
    }

  
    public function updateStatus(Request $request, PreparationCounter $preparationCounter)
    {
        $this->ensureCounterBelongsToUserBranch($preparationCounter);

        $request->validate([
            'is_active' => 'required|boolean',
        ]);

        $this->service->updateStatus($preparationCounter, $request->boolean('is_active'));

        return back()->with('success', 'Counter status updated successfully.');
    }

   
    private function ensureCounterBelongsToUserBranch(PreparationCounter $counter): void
    {
        $user = auth()->user();

        if ($user->hasRole('super_admin')) {
            return;
        }

        $userBranchId = $user->staff?->branch_id ?? 1;

        abort_if($counter->branch_id !== $userBranchId, 403, 'Unauthorized action.');
    }
}