<?php

namespace App\Http\Controllers\Menu;

use App\Http\Controllers\Controller;
use App\Http\Requests\Menu\ComboMealRequest;
use App\Models\Menu\ComboMeal;
use App\Models\Menu\MenuItem;
use App\Services\Menu\ComboMealService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ComboMealController extends Controller
{
    public function __construct(protected ComboMealService $service) {}

    public function index(Request $request){
        $menuItems = MenuItem::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'price'])
            ->map(fn($i) => [
                'value' => $i->id,
                'label' => "{$i->name} (Rs. {$i->price})"
            ])
            ->values()
            ->all();

        return Inertia::render('Menu/ComboMeals/Index', [
            'combos'     => $this->service->getAll($request->all()),
            'menu_items' => $menuItems,
            'filters'    => $request->only(['search', 'is_active']),
        ]);
    }

    public function store(ComboMealRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Combo meal created successfully.');
    }

    public function update(ComboMealRequest $request, ComboMeal $combo_meal){
        $this->service->update($combo_meal, $request->validated());
        return back()->with('success', 'Combo meal updated successfully.');
    }

    public function destroy(ComboMeal $combo_meal){
        $this->service->delete($combo_meal);
        return back()->with('success', 'Combo meal deleted successfully.');
    }

    public function updateStatus(Request $request, ComboMeal $combo_meal){
        $request->validate([
            'is_active' => 'required|boolean'
        ]);
        $combo_meal->update([
            'is_active' => $request->boolean('is_active')
        ]);
        return back()->with('success', 'Status updated successfully.');
    }

}