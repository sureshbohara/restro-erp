<?php

namespace App\Http\Requests\Delivery;

use Illuminate\Foundation\Http\FormRequest;

class DeliveryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'order_id'          => ['required', 'exists:orders,id'],
            'delivery_zone_id'  => ['nullable', 'exists:delivery_zones,id'],
            'rider_id'          => ['nullable', 'exists:riders,id'],
            'receiver_name'     => ['required', 'string', 'max:255'],
            'receiver_phone'    => ['required', 'string', 'max:20'],
            'delivery_address'  => ['required', 'string', 'max:1000'],
            'delivery_charge'   => ['required', 'numeric', 'min:0'],
            'latitude'          => ['nullable', 'numeric'],
            'longitude'         => ['nullable', 'numeric'],
            'estimated_minutes' => ['required', 'integer', 'min:1'],
            'notes'             => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'order_id.required'         => 'Order is required.',
            'receiver_name.required'    => 'Receiver name is required.',
            'receiver_phone.required'   => 'Receiver phone is required.',
            'delivery_address.required' => 'Delivery address is required.',
        ];
    }
}