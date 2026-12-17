<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'branch_id'   => ['required', 'exists:branches,id'],
            'customer_id' => ['nullable', 'exists:customers,id'],
            'table_id'    => ['nullable', 'exists:tables,id'],
            'waiter_id'   => ['nullable', 'exists:staff,id'],

            'order_type'  => ['required', Rule::in(['dine_in', 'takeaway', 'delivery', 'online', 'scheduled'])],
            'guest_count' => ['nullable', 'integer', 'min:1'],
            'order_notes' => ['nullable', 'string', 'max:1000'],

            // Delivery fields
            'delivery_zone_id'   => ['nullable', 'exists:delivery_zones,id'],
            'receiver_name'      => ['required_if:order_type,delivery', 'string', 'max:255'],
            'receiver_phone'     => ['required_if:order_type,delivery', 'string', 'max:20'],
            'delivery_address'   => ['required_if:order_type,delivery', 'string', 'max:1000'],

          
            'scheduled_at' => [
                'required_if:order_type,scheduled',
                'date',
                'after:now', 
            ],

            'items'                   => ['required', 'array', 'min:1'],
            'items.*.menu_item_id'    => ['required', 'exists:menu_items,id'],
            'items.*.variant_id'      => ['nullable', 'exists:menu_item_variants,id'],
            'items.*.quantity'        => ['required', 'numeric', 'min:0.001'],
            'items.*.unit_price'      => ['required', 'numeric', 'min:0'],
            'items.*.modifiers'       => ['nullable', 'array'],
            'items.*.modifiers.*'     => ['exists:modifiers,id'],
            'items.*.notes'           => ['nullable', 'string', 'max:1000'],
            'items.*.discount'        => ['nullable', 'numeric', 'min:0'],

            'discount_amount' => ['nullable', 'numeric', 'min:0'],
            'service_charge'  => ['nullable', 'numeric', 'min:0'],
            'vat_amount'      => ['nullable', 'numeric', 'min:0'],
            'paid_amount'     => ['nullable', 'numeric', 'min:0'],

            'payment_method' => $isUpdate
                ? ['nullable', 'string']
                : [
                    'required',
                    'string',
                    Rule::exists('payment_methods', 'code')->where('is_active', true),
                ],

            'payment_reference' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.required'            => 'Branch is required.',
            'order_type.required'           => 'Order type is required.',
            'order_type.in'                 => 'Invalid order type selected.',
            'items.required'                => 'At least one item is required.',
            'items.min'                     => 'At least one item is required.',
            'items.*.menu_item_id.required' => 'Menu item is required for each order item.',
            'items.*.quantity.required'     => 'Quantity is required for each order item.',
            'items.*.quantity.min'          => 'Quantity must be at least 0.001.',
            'items.*.unit_price.required'   => 'Unit price is required for each order item.',
            'payment_method.required'       => 'Payment method is required.',
            'payment_method.exists'         => 'Selected payment method is invalid or inactive.',
            
            // Delivery messages
            'receiver_name.required_if'     => 'Receiver name is required for delivery orders.',
            'receiver_phone.required_if'    => 'Receiver phone is required for delivery orders.',
            'delivery_address.required_if'  => 'Delivery address is required for delivery orders.',
            
            'scheduled_at.required_if'      => 'Scheduled time is required for scheduled orders.',
            'scheduled_at.after'            => 'Scheduled time must be in the future.',
        ];
    }
}