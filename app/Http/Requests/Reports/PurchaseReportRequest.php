<?php

namespace App\Http\Requests\Reports;

use Illuminate\Foundation\Http\FormRequest;

class PurchaseReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'start_date' => [
                'required',
                'date',
            ],
            'end_date' => [
                'required',
                'date',
                'after_or_equal:start_date',
            ],
            'branch_id' => [
                'nullable',
                'exists:branches,id',
            ],
            'supplier_id' => [
                'nullable',
                'exists:suppliers,id',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'start_date.required' => 'Start date is required.',
            'end_date.required' => 'End date is required.',
            'end_date.after_or_equal' => 'End date must be after or equal to start date.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'supplier_id.exists' => 'Selected supplier does not exist.',
        ];
    }
}