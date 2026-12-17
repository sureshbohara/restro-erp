<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\CurrencyRequest;
use App\Models\Master\Currency;
use App\Services\Master\CurrencyService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CurrencyController extends Controller
{
    public function __construct(protected CurrencyService $service) {}

    public function index(Request $request)
    {
        $currencies = $this->service->getAll($request->all());

        $formatted = $currencies->getCollection()->map(fn($c) => [
            'id'            => $c->id,
            'code'          => $c->code,
            'name'          => $c->name,
            'symbol'        => $c->symbol,
            'exchange_rate' => $c->exchange_rate,
            'is_base'       => $c->is_base,
        ]);

        return Inertia::render('Master/Currencies/Index', [
            'currencies' => [
                'data'         => $formatted,
                'links'        => $currencies->linkCollection()->toArray(),
                'total'        => $currencies->total(),
                'current_page' => $currencies->currentPage(),
                'last_page'    => $currencies->lastPage(),
            ],
            'filters' => $request->only(['search', 'is_base']),
        ]);
    }

    public function store(CurrencyRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Currency created successfully.');
    }

    public function update(CurrencyRequest $request, Currency $currency)
    {
        $this->service->update($currency, $request->validated());
        return back()->with('success', 'Currency updated successfully.');
    }

    public function destroy(Currency $currency)
    {
        $this->service->delete($currency);
        return back()->with('success', 'Currency deleted successfully.');
    }

    public function setBase(Currency $currency)
    {
        $this->service->setBase($currency);
        return back()->with('success', 'Base currency updated successfully.');
    }
}