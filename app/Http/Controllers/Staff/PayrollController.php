<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\PayrollRequest;
use App\Models\Staff\Payroll;
use App\Models\Staff\Staff;
use App\Services\Staff\PayrollService;
use App\Services\Branch\BranchService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class PayrollController extends Controller
{
    public function __construct(
        protected PayrollService $service,
        protected BranchService $branchService
    ) {}

    public function index(Request $request){
        $payrolls = $this->service->getAll($request->all());
        $formatted = $payrolls->getCollection()->map(fn($p) => [
            'id'            => $p->id,
            'staff_id'      => $p->staff_id,
            'staff_name'    => $p->staff->name,
            'employee_code' => $p->staff->employee_code,
            'designation'   => $p->staff->designation ?? 'N/A',
            'month'         => $p->month,
            'basic_salary'  => $p->basic_salary,
            'allowances'    => $p->allowances,
            'commission'    => $p->commission,
            'tips'          => $p->tips,
            'overtime'      => $p->overtime_amount,
            'deductions'    => $p->deductions,
            'net_salary'    => $p->net_salary,
            'working_days'  => $p->working_days,
            'absent_days'   => $p->absent_days,
            'status'        => $p->status,
            'paid_date'     => $p->paid_date?->format('Y-m-d'),
        ]);

        $staffOptions = Staff::where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'employee_code'])
            ->map(fn($s) => ['value' => $s->id, 'label' => "{$s->name} ({$s->employee_code})"])
            ->values()
            ->all();

        return Inertia::render('Staff/Payrolls/Index', [
            'payrolls' => [
                'data'         => $formatted,
                'links'        => $payrolls->linkCollection()->toArray(),
                'total'        => $payrolls->total(),
                'current_page' => $payrolls->currentPage(),
                'last_page'    => $payrolls->lastPage(),
            ],
            'filters'       => $request->only(['search', 'month', 'status', 'staff.branch_id']),
            'branches'      => $this->branchService->getParentBranches(),
            'staff_options' => $staffOptions,
        ]);
    }

    public function generate(Request $request){
        $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'month'     => 'required|date_format:Y-m',
        ]);
        $this->service->generateMonthlyPayroll($request->branch_id, $request->month);
        return back()->with('success', "Payroll generated successfully for {$request->month}!");
    }

    public function store(PayrollRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Payroll created successfully.');
    }

    public function update(PayrollRequest $request, Payroll $payroll){
        $this->service->update($payroll, $request->validated());
        return back()->with('success', 'Payroll updated successfully.');
    }

    public function destroy(Payroll $payroll){
        $this->service->delete($payroll);
        return back()->with('success', 'Payroll deleted successfully.');
    }


    public function approve(Payroll $payroll){
        try {
            $this->service->approvePayroll($payroll);
            return back()->with('success', 'Payroll approved successfully. You can now mark it as paid.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function markPaid(Request $request, Payroll $payroll){
        if ($payroll->status === 'paid') {
            return back()->with('error', 'This payroll is already marked as paid.');
        }
        if ($payroll->status === 'draft') {
            return back()->with('error', 'Please approve the payroll before marking it as paid.');
        }
        
        $paymentMethod = $request->input('payment_method', 'cash');
        try {
            $this->service->markAsPaid($payroll, $paymentMethod);
            return back()->with('success', 'Payroll marked as paid successfully and Journal Entry created.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}