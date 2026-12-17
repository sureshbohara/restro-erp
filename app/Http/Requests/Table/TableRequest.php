<?php

namespace App\Http\Requests\Table;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TableRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $tableId = $this->route('table')?->id;
        $branchId = auth()->user()->branch_id ?? 1;

        return [
            'floor_id'   => ['required', 'exists:floors,id'],
            'section_id' => ['nullable', 'exists:sections,id'],
            'name'       => ['required', 'string', 'max:50'],
            'code'       => [
                'nullable', 
                'string', 
                'max:50', 
                Rule::unique('tables', 'code')
                    ->ignore($tableId) 
                    ->where('branch_id', $branchId)
            ],
            'capacity'   => ['nullable', 'integer', 'min:1'],
            'is_virtual' => ['nullable', 'boolean'],
            'status'     => ['nullable', Rule::in(['available', 'occupied', 'reserved', 'cleaning'])],
            'qr_code'    => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'code.unique' => 'This table code is already in use in your branch. Please choose a different code.',
            'capacity.min' => 'Capacity must be at least 1.',
        ];
    }
}