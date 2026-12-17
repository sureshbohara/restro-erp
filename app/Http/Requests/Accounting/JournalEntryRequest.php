<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JournalEntryRequest extends FormRequest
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
            'entry_no' => [
                'required',
                'string',
                'max:100',
                'unique:journal_entries,entry_no',
            ],
            'entry_date' => [
                'required',
                'date',
            ],
            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'reference_type' => [
                'nullable',
                'string',
                'max:100',
            ],
            'reference_id' => [
                'nullable',
                'integer',
            ],
            'status' => [
                'nullable',
                Rule::in(['draft', 'posted', 'void']),
            ],
            'created_by' => [
                'nullable',
                'exists:users,id',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.required' => 'Branch is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'entry_no.required' => 'Entry number is required.',
            'entry_no.unique' => 'This entry number already exists.',
            'entry_date.required' => 'Entry date is required.',
            'status.in' => 'Invalid journal entry status selected.',
        ];
    }
}