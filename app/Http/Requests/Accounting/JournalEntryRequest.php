<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class JournalEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        return [
            'branch_id' => 'required|exists:branches,id',
            'financial_period_id' => 'required|exists:financial_periods,id',
            'entry_date' => 'required|date',
            'description' => 'nullable|string|max:1000',
            'lines' => 'required|array|min:2', 
            'lines.*.account_id' => 'required|exists:accounts,id',
            'lines.*.debit' => 'required|numeric|min:0',
            'lines.*.credit' => 'required|numeric|min:0',
            'lines.*.description' => 'nullable|string|max:255',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $lines = $this->input('lines', []);
            
            $totalDebit = 0;
            $totalCredit = 0;

            foreach ($lines as $line) {
                $totalDebit += (float) ($line['debit'] ?? 0);
                $totalCredit += (float) ($line['credit'] ?? 0);
            }

            $difference = abs($totalDebit - $totalCredit);

            if ($difference > 0.01) {
                $validator->errors()->add(
                    'lines', 
                    'Total Debit must equal Total Credit. (Debit: ' . $totalDebit . ', Credit: ' . $totalCredit . ')'
                );
            }

            $periodId = $this->input('financial_period_id');
            
            if ($periodId) {
                $period = \App\Models\Accounting\FinancialPeriod::find($periodId);
                
                if ($period && !$period->isOpen()) {
                    $validator->errors()->add(
                        'financial_period_id', 
                        'Cannot create entries in a closed financial period.'
                    );
                }
            }
        });
    }
}