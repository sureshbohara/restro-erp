<?php

namespace App\Http\Controllers\Table;

use App\Http\Controllers\Controller;
use App\Http\Requests\Table\ReservationRequest;
use App\Models\Table\Reservation;
use App\Services\Table\ReservationService;
use App\Models\Table\Table;
use App\Models\CRM\Customer;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReservationController extends Controller
{
    public function __construct(protected ReservationService $service) {}

    public function index(Request $request){
        $branchId = auth()->user()->branch_id ?? 1;

        return Inertia::render('Table/Reservations/Index', [
            'reservations' => $this->service->getAll($request->all()),
            'filters'      => $request->only(['search', 'status', 'date']),
            'tables'       => Table::where('branch_id', $branchId)
                                   ->where('is_virtual', false)
                                   ->where('status', '!=', 'cleaning')
                                   ->get(['id', 'name', 'capacity']),
            'customers'    => Customer::where('is_active', true)->get(['id', 'name', 'phone']),
        ]);
    }

    public function store(ReservationRequest $request){
        $data = $request->validated();
        $data['branch_id'] = auth()->user()->branch_id ?? 1;
        $this->service->create($data);
        return back()->with('success', 'Reservation created successfully.');
    }



    public function update(ReservationRequest $request, Reservation $reservation){
        $this->service->update($reservation, $request->validated());
        return back()->with('success', 'Reservation updated successfully.');
    }


    public function destroy(Reservation $reservation){
        $this->service->delete($reservation);
        return back()->with('success', 'Reservation deleted successfully.');
    }


    public function confirm(Reservation $reservation){
        $this->service->confirm($reservation);
        return back()->with('success', 'Reservation confirmed.');
    }


    public function seat(Reservation $reservation){
        $this->service->seat($reservation);
        return back()->with('success', 'Guest seated successfully.');
    }
    

    public function cancel(Reservation $reservation){
        $this->service->cancel($reservation);
        return back()->with('success', 'Reservation cancelled.');
    }
}