<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'staff_id' => [
                'required',
                'exists:staff,id',
            ],
            'attendance_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],
            'check_in' => [
                'nullable',
                'date_format:H:i',
            ],
            'check_out' => [
                'nullable',
                'date_format:H:i',
            ],
            'total_hours' => [
                'nullable',
                'numeric',
                'min:0',
                'max:24',
            ],
            'status' => [
                'nullable',
                Rule::in(['present', 'absent', 'late', 'half_day', 'leave']),
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'staff_id.required' => 'Staff is required.',
            'staff_id.exists' => 'Selected staff does not exist.',
            'attendance_date.required' => 'Attendance date is required.',
            'attendance_date.before_or_equal' => 'Attendance date cannot be in the future.',
            'check_in.date_format' => 'Check-in must be a valid time (HH:MM).',
            'check_out.date_format' => 'Check-out must be a valid time (HH:MM).',
            'total_hours.numeric' => 'Total hours must be a number.',
            'total_hours.max' => 'Total hours cannot exceed 24.',
            'status.in' => 'Invalid attendance status selected.',
        ];
    }
}