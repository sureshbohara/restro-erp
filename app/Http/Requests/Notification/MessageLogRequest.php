<?php

namespace App\Http\Requests\Notification;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MessageLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id' => [
                'nullable',
                'exists:branches,id',
            ],
            'customer_id' => [
                'nullable',
                'exists:customers,id',
            ],
            'channel' => [
                'required',
                'string',
                'max:50',
            ],
            'recipient' => [
                'required',
                'string',
                'max:255',
            ],
            'template' => [
                'nullable',
                'string',
                'max:100',
            ],
            'message' => [
                'required',
                'string',
                'max:5000',
            ],
            'status' => [
                'nullable',
                Rule::in(['queued', 'sent', 'failed', 'delivered']),
            ],
            'error' => [
                'nullable',
                'string',
                'max:2000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.exists' => 'Selected branch does not exist.',
            'customer_id.exists' => 'Selected customer does not exist.',
            'channel.required' => 'Channel is required.',
            'recipient.required' => 'Recipient is required.',
            'message.required' => 'Message is required.',
            'status.in' => 'Invalid status selected.',
        ];
    }
}