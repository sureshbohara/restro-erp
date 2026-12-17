<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NumberSequenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('number_sequence')?->id;

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('number_sequences', 'name')->ignore($id),
            ],
            'prefix' => [
                'nullable',
                'string',
                'max:20',
            ],
            'suffix' => [
                'nullable',
                'string',
                'max:20',
            ],
            'next_number' => [
                'required',
                'integer',
                'min:1',
            ],
            'padding' => [
                'required',
                'integer',
                'min:1',
                'max:10',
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
            'name.required' => 'Sequence name is required.',
            'name.unique' => 'This sequence name already exists.',
            'next_number.required' => 'Next number is required.',
            'next_number.min' => 'Next number must be at least 1.',
            'padding.required' => 'Padding is required.',
            'padding.min' => 'Padding must be at least 1.',
            'padding.max' => 'Padding cannot exceed 10.',
        ];
    }
}