<?php

namespace App\Http\Requests\Table;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // Note: branch_id is now handled automatically in the Controller, 
        // but we keep it nullable/optional here or remove it from required.
        // Let's make it nullable since Controller adds it.
        return [
            'branch_id' => [
                'nullable', // Changed from required (Controller handles it)
                'exists:branches,id',
            ],
            'table_id' => [
                'nullable',
                'exists:tables,id',
            ],
            'customer_id' => [
                'nullable',
                'exists:customers,id',
            ],
            'customer_name' => [
                'required',
                'string',
                'max:255',
            ],
            'phone' => [
                'required',
                'string',
                'max:30',
            ],
            'guests' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'reservation_date' => [
                'required',
                'date',
                'after_or_equal:today',
            ],
            'reservation_time' => [
                'required',
                'date_format:H:i',
            ],
            'status' => [
                'nullable',
                Rule::in(['pending', 'confirmed', 'seated', 'cancelled', 'no_show']),
            ],
            'notes' => [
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
            'table_id.exists' => 'Selected table does not exist.',
            'customer_id.exists' => 'Selected customer does not exist.',
            'customer_name.required' => 'Customer name is required.',
            'phone.required' => 'Phone number is required.',
            'guests.min' => 'Number of guests must be at least 1.',
            'reservation_date.required' => 'Reservation date is required.',
            'reservation_date.after_or_equal' => 'Reservation date must be today or in the future.',
            'reservation_time.required' => 'Reservation time is required.',
            'reservation_time.date_format' => 'Time must be in HH:MM format (e.g., 19:00).', 
            'status.in' => 'Invalid reservation status selected.',
        ];
    }
}