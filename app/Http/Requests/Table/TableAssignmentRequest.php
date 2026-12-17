<?php

namespace App\Http\Requests\Table;

use Illuminate\Foundation\Http\FormRequest;

class TableAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'table_id' => [
                'required',
                'exists:tables,id',
            ],
            'staff_id' => [
                'required',
                'exists:staff,id',
            ],
            'assigned_date' => [
                'required',
                'date',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'table_id.required' => 'Table is required.',
            'table_id.exists' => 'Selected table does not exist.',
            'staff_id.required' => 'Staff member is required.',
            'staff_id.exists' => 'Selected staff does not exist.',
            'assigned_date.required' => 'Assignment date is required.',
            'assigned_date.date' => 'Assignment date must be a valid date.',
        ];
    }
}