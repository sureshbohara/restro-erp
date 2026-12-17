<?php

namespace App\Http\Requests\Online;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OnlineOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'order_id'            => ['required', 'exists:orders,id'],
            'source'              => ['required', 'string', 'max:100'],
            'external_order_id'   => ['nullable', 'string', 'max:255'],
            'customer_name'       => ['required', 'string', 'max:255'],
            'customer_phone'      => ['required', 'string', 'max:20'],
            'delivery_address'    => ['nullable', 'string', 'max:1000'],
            'total_amount'        => ['required', 'numeric', 'min:0'],
            'status'              => ['required', Rule::in(['new', 'accepted', 'preparing', 'dispatched', 'completed', 'cancelled'])],
        ];
    }

    public function messages(): array
    {
        return [
            'order_id.required'       => 'Order is required.',
            'source.required'         => 'Source is required.',
            'customer_name.required'  => 'Customer name is required.',
            'customer_phone.required' => 'Customer phone is required.',
        ];
    }
}