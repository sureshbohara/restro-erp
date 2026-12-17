<?php

namespace App\Http\Requests\Online;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class QrOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id'      => ['required', 'exists:branches,id'],
            'table_id'       => ['nullable', 'exists:tables,id'],
            'order_id'       => ['nullable', 'exists:orders,id'],
            'session_token'  => ['required', 'string', 'max:255', 'unique:qr_orders,session_token'],
            'customer_phone' => ['nullable', 'string', 'max:20'],
            'status'         => ['required', Rule::in(['open', 'ordered', 'closed'])],
        ];
    }

    public function messages(): array
    {
        return [
            'session_token.unique' => 'This session token is already in use.',
        ];
    }
}