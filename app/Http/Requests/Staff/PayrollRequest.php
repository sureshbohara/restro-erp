<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PayrollRequest extends FormRequest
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
            'month' => [
                'required',
                'date_format:Y-m',
            ],
            'basic_salary' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'allowances' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'commission' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'tips' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'overtime_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'deductions' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'net_salary' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'status' => [
                'nullable',
                Rule::in(['draft', 'approved', 'paid']),
            ],
            'paid_date' => [
                'nullable',
                'date',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'staff_id.required' => 'Staff is required.',
            'staff_id.exists' => 'Selected staff does not exist.',
            'month.required' => 'Month is required.',
            'month.date_format' => 'Month must be in YYYY-MM format.',
            'basic_salary.numeric' => 'Basic salary must be a number.',
            'basic_salary.min' => 'Basic salary cannot be negative.',
            'status.in' => 'Invalid payroll status selected.',
        ];
    }
}