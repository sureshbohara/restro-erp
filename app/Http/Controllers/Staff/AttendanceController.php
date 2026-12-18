<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\AttendanceRequest;
use App\Models\Staff\Attendance;
use App\Models\Staff\Staff;
use App\Services\Staff\AttendanceService;
use App\Services\Branch\BranchService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class AttendanceController extends Controller
{
    public function __construct(
        protected AttendanceService $service,
        protected BranchService $branchService
    ) {}

    public function index(Request $request){
        $attendances = $this->service->getAll($request->all());
        $formatted = $attendances->getCollection()->map(fn($a) => [
            'id'              => $a->id,
            'staff_id'        => $a->staff_id,
            'staff_name'      => $a->staff->name,
            'employee_code'   => $a->staff->employee_code,
            'designation'     => $a->staff->designation,
            'attendance_date' => $a->attendance_date->format('Y-m-d'),
            'check_in'        => $a->check_in?->format('H:i:s'),
            'check_out'       => $a->check_out?->format('H:i:s'),
            'total_hours'     => $a->total_hours,
            'status'          => $a->status,
            'check_in_method' => $a->check_in_method,
            'device_id'       => $a->device_id,
            'remarks'         => $a->remarks,
        ]);


        $staffOptions = Staff::where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'employee_code'])
            ->map(fn($s) => ['value' => $s->id, 'label' => "{$s->name} ({$s->employee_code})"])
            ->values()
            ->all();

        return Inertia::render('Staff/Attendances/Index', [
            'attendances' => [
                'data'         => $formatted,
                'links'        => $attendances->linkCollection()->toArray(),
                'total'        => $attendances->total(),
                'current_page' => $attendances->currentPage(),
                'last_page'    => $attendances->lastPage(),
            ],
            'filters'  => $request->only(['search', 'staff.branch_id', 'status', 'attendance_date']),
            'branches' => $this->branchService->getParentBranches(),
            'staff_options' => $staffOptions,
        ]);
    }


    public function selfCheckIn(Request $request){
        $staff = Staff::where('user_id', Auth::id())->firstOrFail();
        $today = Carbon::today()->toDateString();
        $now = Carbon::now();

  
        $existing = Attendance::where('staff_id', $staff->id)
            ->whereDate('attendance_date', $today)
            ->first();

        if ($existing && $existing->check_in) {
            return back()->with('error', 'You have already checked in today.');
        }

        $this->service->create([
            'staff_id'        => $staff->id,
            'attendance_date' => $today,
            'check_in'        => $now,
            'check_in_method' => 'system_login',
            'status'          => $now->format('H:i:s') > '09:15:00' ? 'late' : 'present',
        ]);

        return back()->with('success', "Check-in successful at {$now->format('H:i:s')}");
    }


    public function selfCheckOut(Request $request)
    {
        $staff = Staff::where('user_id', Auth::id())->firstOrFail();
        $today = Carbon::today()->toDateString();
        $now = Carbon::now();

        $attendance = Attendance::where('staff_id', $staff->id)
            ->whereDate('attendance_date', $today)
            ->firstOrFail();

        if ($attendance->check_out) {
            return back()->with('error', 'You have already checked out today.');
        }

        $this->service->update($attendance, [
            'check_out'   => $now,
            'total_hours' => round($attendance->check_in->diffInMinutes($now) / 60, 2),
        ]);

        return back()->with('success', "Check-out successful at {$now->format('H:i:s')}");
    }


    public function bulkMarkPresent(Request $request){
        $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'date'      => 'required|date',
        ]);
        $date = \Carbon\Carbon::parse($request->date)->toDateString();

        $staffIds = Staff::where('branch_id', $request->branch_id)
                         ->where('status', 'active')
                         ->pluck('id');
        $count = 0;
        foreach ($staffIds as $staffId) {
            $attendance = Attendance::where('staff_id', $staffId)
                                    ->whereDate('attendance_date', $date)
                                    ->first();
            if ($attendance) {
                $attendance->update([
                    'status'          => 'present',
                    'check_in_method' => 'manual',
                    'remarks'         => 'Bulk marked by Admin',
                ]);
            } else {
                Attendance::create([
                    'staff_id'        => $staffId,
                    'attendance_date' => $date,
                    'status'          => 'present',
                    'check_in_method' => 'manual',
                    'remarks'         => 'Bulk marked by Admin',
                ]);
            }
            $count++;
        }
        return back()->with('success', "{$count} staff marked as present for {$date}");
    }
    

    public function store(AttendanceRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Attendance recorded successfully.');
    }

    public function update(AttendanceRequest $request, Attendance $attendance)
    {
        $this->service->update($attendance, $request->validated());
        return back()->with('success', 'Attendance updated successfully.');
    }

    public function destroy(Attendance $attendance)
    {
        $this->service->delete($attendance);
        return back()->with('success', 'Attendance deleted successfully.');
    }
}