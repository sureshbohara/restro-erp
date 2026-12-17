<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StaffRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('staff')?->id;

        return [
            'branch_id' => ['required', 'exists:branches,id'],
            'user_id' => ['nullable', 'exists:users,id'],
            'employee_code' => ['required', 'string', 'max:50', Rule::unique('staff', 'employee_code')->ignore($id)],
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'gender' => ['nullable', 'string', 'max:20', Rule::in(['male', 'female', 'other'])],            
            'designation' => ['required', 'string', 'max:100'],
            'joining_date' => ['required', 'date', 'before_or_equal:today'],
            'resign_date' => ['nullable', 'date', 'after_or_equal:joining_date'],
            'basic_salary' => ['nullable', 'numeric', 'min:0'],
            'commission_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'status' => ['nullable', Rule::in(['active', 'inactive', 'resigned'])],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.required' => 'Branch is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'user_id.exists' => 'Selected user does not exist.',
            'employee_code.required' => 'Employee code is required.',
            'employee_code.unique' => 'This employee code already exists.',
            'name.required' => 'Staff name is required.',
            'email.email' => 'Please provide a valid email address.',
            'gender.in' => 'Invalid gender selected.',
            'designation.required' => 'Designation is required.',
            'joining_date.required' => 'Joining date is required.',
            'joining_date.before_or_equal' => 'Joining date cannot be in the future.',
            'resign_date.after_or_equal' => 'Resign date must be on or after the joining date.',
            'basic_salary.numeric' => 'Basic salary must be a number.',
            'basic_salary.min' => 'Basic salary cannot be negative.',
            'commission_percent.max' => 'Commission cannot exceed 100%.',
            'status.in' => 'Invalid status selected.',
        ];
    }
}