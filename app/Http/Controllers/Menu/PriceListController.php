<?php

namespace App\Http\Controllers\Menu;

use App\Http\Controllers\Controller;
use App\Http\Requests\Menu\PriceListRequest;
use App\Models\Menu\PriceList;
use App\Models\Menu\MenuItem;
use App\Services\Menu\PriceListService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PriceListController extends Controller
{
    public function __construct(protected PriceListService $service) {}

    public function index(Request $request)
    {
        $menuItems = MenuItem::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'price'])
            ->map(fn($i) => [
                'value' => $i->id,
                'label' => "{$i->name} (Rs. {$i->price})"
            ])
            ->values()
            ->all();

        return Inertia::render('Menu/PriceLists/Index', [
            'price_lists' => $this->service->getAll($request->all()),
            'menu_items' => $menuItems,
            'filters' => $request->only(['search', 'type', 'is_active']),
        ]);
    }

    public function store(PriceListRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Price list created successfully.');
    }

    public function update(PriceListRequest $request, PriceList $priceList)
    {
        $this->service->update($priceList, $request->validated());
        return back()->with('success', 'Price list updated successfully.');
    }

    public function destroy(PriceList $priceList)
    {
        $this->service->delete($priceList);
        return back()->with('success', 'Price list deleted successfully.');
    }

    public function updateStatus(Request $request, PriceList $priceList)
    {
        $this->service->update($priceList, [
            'is_active' => $request->boolean('is_active')
        ]);
        return back()->with('success', 'Status updated successfully.');
    }
}