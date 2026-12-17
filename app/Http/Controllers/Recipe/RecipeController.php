<?php

namespace App\Http\Controllers\Recipe;

use App\Http\Controllers\Controller;
use App\Http\Requests\Recipe\RecipeRequest;
use App\Models\Inventory\Item;
use App\Models\Menu\MenuItem;
use App\Models\Master\Unit;
use App\Models\Recipe\Recipe;
use App\Services\Recipe\RecipeService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RecipeController extends Controller
{
    public function __construct(protected RecipeService $service)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Recipe/Recipes/Index', [
            'recipes'   => $this->service->getAll($request->all()),
            'filters'   => $request->only(['search', 'menu_item_id', 'is_active']),
            'menuItems' => MenuItem::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Recipe/Recipes/Form', [
            'recipe'    => null,
            'menuItems' => MenuItem::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'items'     => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'average_cost']),
            'units'     => Unit::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'symbol']),
        ]);
    }

    public function store(RecipeRequest $request){
        $recipe = $this->service->createRecipe($request->validated());

        return redirect()
            ->route('recipe.recipes.show', $recipe->id)
            ->with('success', 'Recipe created successfully.');
    }

    public function show(Recipe $recipe): Response
    {
        $recipe->load([
            'ingredients.item',
            'ingredients.unit',
            'menuItem',
            'yieldUnit',
            'variations',
            'creator',
        ]);

        return Inertia::render('Recipe/Recipes/Show', [
            'recipe' => $recipe,
        ]);
    }

    public function edit(Recipe $recipe): Response
    {
        return Inertia::render('Recipe/Recipes/Form', [
            'recipe'    => $recipe->load(['ingredients.item', 'ingredients.unit']),
            'menuItems' => MenuItem::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'items'     => Item::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'sku', 'average_cost']),
            'units'     => Unit::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'symbol']),
        ]);
    }

    public function update(RecipeRequest $request, Recipe $recipe){
        $this->service->updateRecipe($recipe, $request->validated());

        return redirect()
            ->route('recipe.recipes.show', $recipe->id)
            ->with('success', 'Recipe updated successfully.');
    }

    public function destroy(Recipe $recipe){
        $this->service->delete($recipe);

        return redirect()
            ->route('recipe.recipes.index')
            ->with('success', 'Recipe deleted successfully.');
    }

    public function updateStatus(Request $request, Recipe $recipe){
        $request->validate([
            'is_active' => 'required|boolean',
        ]);

        $this->service->updateStatus($recipe, $request->boolean('is_active'));

        return back()->with('success', 'Recipe status updated successfully.');
    }

    public function calculateCost(Recipe $recipe){
        $this->service->recalculateCost($recipe);

        return back()->with('success', 'Recipe cost recalculated successfully.');
    }
}