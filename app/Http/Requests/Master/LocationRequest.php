<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LocationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('location')?->id;

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('locations', 'name')->ignore($id),
            ],
            'code' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('locations', 'code')->ignore($id),
            ],
            'parent_id' => [
                'nullable',
                'exists:locations,id',
            ],
            'type' => [
                'required',
                Rule::in(['province', 'district', 'municipality', 'ward', 'city', 'warehouse', 'port']),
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
            'name.required' => 'Location name is required.',
            'name.unique'   => 'This location name already exists.',
            'code.unique'   => 'This location code already exists.',
            'type.required' => 'Location type is required.',
            'type.in'       => 'Invalid location type selected.',
            'parent_id.exists' => 'Selected parent location does not exist.',
        ];
    }
}