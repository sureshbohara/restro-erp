<?php

namespace App\Http\Requests\Delivery;

use Illuminate\Foundation\Http\FormRequest;

class DeliveryZoneRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'              => ['required', 'string', 'max:255'],
            'delivery_charge'   => ['required', 'numeric', 'min:0'],
            'min_order_amount'  => ['required', 'numeric', 'min:0'],
            'estimated_minutes' => ['required', 'integer', 'min:1'],
            'is_active'         => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'              => 'Zone name is required.',
            'delivery_charge.required'   => 'Delivery charge is required.',
            'min_order_amount.required'  => 'Minimum order amount is required.',
            'estimated_minutes.required' => 'Estimated delivery time is required.',
        ];
    }
}