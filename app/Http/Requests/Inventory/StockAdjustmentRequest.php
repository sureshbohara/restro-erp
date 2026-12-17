<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

class StockAdjustmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'store_id' => [
                'required',
                'exists:stores,id',
            ],
            'adjustment_date' => [
                'required',
                'date',
            ],
            'reason' => [
                'required',
                'string',
                'max:2000',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.item_id' => [
                'required',
                'exists:items,id',
            ],
            'items.*.physical_qty' => [
                'required',
                'numeric',
                'min:0',
            ],
        ];
    }
}