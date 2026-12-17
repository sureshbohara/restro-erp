<?php

namespace App\Http\Requests\Delivery;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RiderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'staff_id'   => ['nullable', 'exists:staff,id'],
            'name'       => ['required', 'string', 'max:255'],
            'phone'      => ['required', 'string', 'max:20'],
            'vehicle_no' => ['nullable', 'string', 'max:50'],
            'status'     => ['required', Rule::in(['available', 'busy', 'offline'])],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'  => 'Rider name is required.',
            'phone.required' => 'Phone number is required.',
            'status.required' => 'Status is required.',
            'status.in' => 'Invalid status selected.',
        ];
    }
}