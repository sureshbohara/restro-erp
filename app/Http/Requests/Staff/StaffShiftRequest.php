<?php
namespace App\Http\Requests\Staff;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StaffShiftRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'staff_id'   => ['required', 'exists:staff,id'],
            'shift_id'   => ['required', 'exists:shifts,id'],
            'shift_date' => ['required', 'date'],
            'status'     => ['nullable', Rule::in(['scheduled', 'present', 'absent', 'leave'])],
        ];
    }
}