<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\NumberSequenceRequest;
use App\Models\Master\NumberSequence;
use App\Services\Master\NumberSequenceService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NumberSequenceController extends Controller
{
    public function __construct(protected NumberSequenceService $service) {}

    public function index(Request $request)
    {
        $sequences = $this->service->getAll($request->all());

        $formatted = $sequences->getCollection()->map(fn($s) => [
            'id'          => $s->id,
            'name'        => $s->name,
            'prefix'      => $s->prefix,
            'suffix'      => $s->suffix,
            'next_number' => $s->next_number,
            'padding'     => $s->padding,
            'is_active'   => $s->is_active,
            'preview'     => $s->previewNext(),
        ]);

        return Inertia::render('Master/NumberSequences/Index', [
            'sequences' => [
                'data'         => $formatted,
                'links'        => $sequences->linkCollection()->toArray(),
                'total'        => $sequences->total(),
                'current_page' => $sequences->currentPage(),
                'last_page'    => $sequences->lastPage(),
            ],
            'filters' => $request->only(['search', 'is_active']),
        ]);
    }

    public function store(NumberSequenceRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Number sequence created successfully.');
    }

    public function update(NumberSequenceRequest $request, NumberSequence $numberSequence){
        $this->service->update($numberSequence, $request->validated());
        return back()->with('success', 'Number sequence updated successfully.');
    }

    public function destroy(NumberSequence $numberSequence){
        $this->service->delete($numberSequence);
        return back()->with('success', 'Number sequence deleted successfully.');
    }

     public function updateStatus(Request $request, NumberSequence $numberSequence){
        $request->validate([
            'is_active' => 'required|boolean',
        ]);
        $numberSequence->update([
            'is_active' => $request->boolean('is_active'),
        ]);
        return back()->with('success', 'Number sequence status updated successfully.');
    }
    
}
