<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

class StockTransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'from_store_id' => [
                'required',
                'exists:stores,id',
            ],
            'to_store_id' => [
                'required',
                'exists:stores,id',
                'different:from_store_id',
            ],
            'transfer_date' => [
                'required',
                'date',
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
            'items.*.quantity' => [
                'required',
                'numeric',
                'min:0.001',
            ],
        ];
    }
}