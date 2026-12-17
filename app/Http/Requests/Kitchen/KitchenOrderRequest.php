<?php

namespace App\Http\Requests\Kitchen;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class KitchenOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {

        if ($this->isMethod('post') && str_contains($this->url(), '/cancel')) {
            return [
                'reason' => ['required', 'string', 'max:255'],
            ];
        }

        if ($this->isMethod('post') && str_contains($this->url(), '/priority')) {
            return [
                'priority' => ['required', 'integer', 'min:0', 'max:10'],
            ];
        }

 
        return [
            'order_id' => ['required', 'exists:orders,id'],
            'preparation_counter_id' => ['required', 'exists:preparation_counters,id'],
            'status' => ['nullable', Rule::in(['pending', 'preparing', 'ready', 'served', 'cancelled'])],
            'priority' => ['nullable', 'integer', 'min:0'],
            'estimated_minutes' => ['nullable', 'integer', 'min:1'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'reason.required' => 'Cancellation reason is required.',
            'priority.required' => 'Priority value is required.',
            'priority.max' => 'Priority cannot exceed 10.',
        ];
    }
}