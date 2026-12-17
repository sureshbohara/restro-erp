<?php

namespace App\Http\Requests\Kitchen;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreparationCounterRequest extends FormRequest
{
    
    public function authorize(): bool
    {
        return true;
    }

 
    public function rules(): array
    {
        $counterId = $this->route('preparation_counter')?->id;
        $branchId = auth()->user()->branch_id ?? 1;

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('preparation_counters', 'name')
                    ->where('branch_id', $branchId)
                    ->ignore($counterId),
            ],
            'printer_ip' => [
                'nullable',
                'string',
                'max:50',
                'ip',
            ],
            'is_active' => [
                'nullable',
                'boolean',
            ],
        ];
    }


    public function messages(): array
    {
        return [
            'name.required' => 'Counter name is required.',
            'name.unique'   => 'A preparation counter with this name already exists in your branch.',
            'printer_ip.ip' => 'Please enter a valid IP address for the printer (e.g., 192.168.1.100).',
        ];
    }
}