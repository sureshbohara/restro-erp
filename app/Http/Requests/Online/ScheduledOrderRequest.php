<?php

namespace App\Http\Requests\Online;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ScheduledOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'order_id'     => ['required', 'exists:orders,id'],
            'scheduled_at' => ['required', 'date', 'after:now'],
            'status'       => ['required', Rule::in(['pending', 'processing', 'completed', 'cancelled'])],
        ];
    }

    public function messages(): array
    {
        return [
            'scheduled_at.after' => 'The scheduled time must be in the future.',
        ];
    }
}