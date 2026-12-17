<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

class TipRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id' => [
                'required',
                'exists:branches,id',
            ],
            'staff_id' => [
                'nullable',
                'exists:staff,id',
            ],
            'order_id' => [
                'nullable',
                'exists:orders,id',
            ],
            'amount' => [
                'required',
                'numeric',
                'min:0',
            ],
            'payment_method' => [
                'nullable',
                'string',
                'max:50',
            ],
            'tip_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.required' => 'Branch is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'staff_id.exists' => 'Selected staff does not exist.',
            'order_id.exists' => 'Selected order does not exist.',
            'amount.required' => 'Tip amount is required.',
            'amount.numeric' => 'Tip amount must be a number.',
            'amount.min' => 'Tip amount cannot be negative.',
            'tip_date.required' => 'Tip date is required.',
            'tip_date.before_or_equal' => 'Tip date cannot be in the future.',
        ];
    }
}