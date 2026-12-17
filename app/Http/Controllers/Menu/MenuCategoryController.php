<?php

namespace App\Http\Controllers\Menu;

use App\Http\Controllers\Controller;
use App\Http\Requests\Menu\MenuCategoryRequest;
use App\Models\Menu\MenuCategory;
use App\Services\Menu\MenuCategoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MenuCategoryController extends Controller
{
    public function __construct(protected MenuCategoryService $service) {}

    public function index(Request $request)
    {
        $categories = $this->service->getAll($request->all());
        
        return Inertia::render('Menu/Categories/Index', [
            'categories' => $categories,
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function store(MenuCategoryRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Category created successfully.');
    }

    public function update(MenuCategoryRequest $request, MenuCategory $category)
    {
        $this->service->update($category, $request->validated());
        return back()->with('success', 'Category updated successfully.');
    }

    public function destroy(MenuCategory $category)
    {
        $this->service->delete($category);
        return back()->with('success', 'Category deleted successfully.');
    }

    public function updateStatus(Request $request, MenuCategory $category)
    {
        $this->service->update($category, [
            'is_active' => $request->boolean('is_active')
        ]);
        return back()->with('success', 'Status updated successfully.');
    }
}