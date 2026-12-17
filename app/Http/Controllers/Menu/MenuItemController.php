<?php

namespace App\Http\Controllers\Menu;

use App\Http\Controllers\Controller;
use App\Http\Requests\Menu\MenuItemRequest;
use App\Models\Menu\MenuItem;
use App\Services\Menu\MenuItemService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class MenuItemController extends Controller
{
    public function __construct(protected MenuItemService $service) {}

    public function index(Request $request){
        $items = $this->service->getAll($request->all());
        $formatted = $items->getCollection()->map(fn($item) => [
            'id'                => $item->id,
            'name'              => $item->name,
            'sku'               => $item->sku,
            'category_name'     => $item->category->name ?? 'Uncategorized',
            'price'             => $item->price,
            'cost_price'        => $item->cost_price,
            'is_veg'            => $item->is_veg,
            'is_active'         => $item->is_active,
            'in_stock'          => $item->in_stock,
            'prep_time_minutes' => $item->prep_time_minutes,
            'image_url'         => $item->image_url, 
        ]);
        
        return Inertia::render('Menu/Items/Index', [
            'items' => [
                'data'         => $formatted,
                'links'        => $items->linkCollection()->toArray(),
                'total'        => $items->total(),
                'current_page' => $items->currentPage(),
                'last_page'    => $items->lastPage(),
            ],
            'filters'      => $request->only(['search', 'menu_category_id', 'is_active', 'in_stock']),
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Menu/Items/Form', [
            'item'         => null,
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function store(MenuItemRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('menu_items', 'public'); 
        }

        $this->service->create($data);

        return redirect()->route('menu.items.index')
            ->with('success', 'Menu item created successfully.');
    }

    public function edit(MenuItem $item)
    {
        $itemData = $item->load(['variants', 'modifierGroups'])->toArray();
        $itemData['image_url'] = $item->image_url; 

        return Inertia::render('Menu/Items/Form', [
            'item'         => $itemData,
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function update(MenuItemRequest $request, MenuItem $item){
        $data = $request->validated();
        if ($request->hasFile('image')) {
            if ($item->image && Storage::disk('public')->exists($item->image)) { 
                Storage::disk('public')->delete($item->image);
            }
            $data['image'] = $request->file('image')->store('menu_items', 'public'); 
        } elseif ($request->boolean('remove_image')) {
            if ($item->image && Storage::disk('public')->exists($item->image)) { 
                Storage::disk('public')->delete($item->image);
            }
            $data['image'] = null; 
        }
        $this->service->update($item, $data);
        return redirect()->route('menu.items.index')
            ->with('success', 'Menu item updated successfully.');
    }


    public function destroy(MenuItem $item){
        if ($item->image && Storage::disk('public')->exists($item->image)) { 
            Storage::disk('public')->delete($item->image);
        }
        $this->service->delete($item);
        return redirect()->route('menu.items.index')
            ->with('success', 'Menu item deleted successfully.');
    }


    public function updateStatus(Request $request, MenuItem $item){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($item, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Item status updated successfully.');
    }


    public function updateStock(Request $request, MenuItem $item){
        $request->validate(['in_stock' => 'required|boolean']);
        $this->service->update($item, ['in_stock' => $request->boolean('in_stock')]);
        return back()->with('success', 'Stock status updated successfully.');
    }

}