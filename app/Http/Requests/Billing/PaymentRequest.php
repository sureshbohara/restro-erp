<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'invoice_id' => [
                'nullable',
                'exists:invoices,id',
            ],
            'order_id' => [
                'nullable',
                'exists:orders,id',
            ],
            'branch_id' => [
                'required',
                'exists:branches,id',
            ],
            'payment_method_id' => [
                'required',
                'exists:payment_methods,id',
            ],
            'payment_no' => [
                'required',
                'string',
                'max:100',
                'unique:payments,payment_no',
            ],
            'payment_date' => [
                'required',
                'date',
            ],
            'amount' => [
                'required',
                'numeric',
                'min:0.01',
            ],
            'reference_no' => [
                'nullable',
                'string',
                'max:100',
            ],
            'gateway' => [
                'nullable',
                'string',
                'max:100',
            ],
            'status' => [
                'nullable',
                Rule::in(['pending', 'success', 'failed', 'refunded']),
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'received_by' => [
                'nullable',
                'exists:users,id',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'invoice_id.exists' => 'Selected invoice does not exist.',
            'order_id.exists' => 'Selected order does not exist.',
            'branch_id.required' => 'Branch is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'payment_method_id.required' => 'Payment method is required.',
            'payment_method_id.exists' => 'Selected payment method does not exist.',
            'payment_no.required' => 'Payment number is required.',
            'payment_no.unique' => 'This payment number already exists.',
            'payment_date.required' => 'Payment date is required.',
            'amount.required' => 'Amount is required.',
            'amount.numeric' => 'Amount must be a number.',
            'amount.min' => 'Amount must be at least 0.01.',
            'status.in' => 'Invalid payment status selected.',
        ];
    }
}