<?php

namespace App\Http\Requests\Reports;

use Illuminate\Foundation\Http\FormRequest;

class InventoryReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'as_of_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],
            'branch_id' => [
                'nullable',
                'exists:branches,id',
            ],
            'store_id' => [
                'nullable',
                'exists:stores,id',
            ],
            'category' => [
                'nullable',
                'string',
                'max:100',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'as_of_date.required' => 'As of date is required.',
            'as_of_date.before_or_equal' => 'Date cannot be in the future.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'store_id.exists' => 'Selected store does not exist.',
        ];
    }
}