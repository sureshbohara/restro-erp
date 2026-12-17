<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\Order\Order;
use App\Models\Billing\Payment;
use App\Models\Billing\Invoice;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class FinancialReportController extends Controller
{
   
    public function profitLoss(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $revenue = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->sum('total_amount');

        $vatCollected = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->sum('vat_amount');

        $serviceCharge = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->sum('service_charge');

        $expenses = DB::table('expenses')
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('expense_date', [$from, $to])
            ->where('status', 'paid')
            ->sum('amount');

        $summary = [
            'total_revenue' => (float) $revenue,
            'vat_collected' => (float) $vatCollected,
            'service_charge' => (float) $serviceCharge,
            'total_expenses' => (float) $expenses,
            'net_profit' => (float) ($revenue - $expenses),
        ];

        return Inertia::render('Reports/Financial/ProfitLoss', [
            'filters' => compact('from', 'to'),
            'summary' => $summary,
        ]);
    }

  
    public function vat(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $invoices = Invoice::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('invoice_date', [$from, $to])
            ->whereIn('status', ['paid', 'issued'])
            ->select('invoice_no', 'invoice_date', 'sub_total', 'vat_amount', 'total_amount', 'status')
            ->orderBy('invoice_date', 'desc')
            ->get();

        $summary = [
            'total_invoices' => $invoices->count(),
            'total_sub' => $invoices->sum('sub_total'),
            'total_vat' => $invoices->sum('vat_amount'),
            'total_amount' => $invoices->sum('total_amount'),
        ];

        return Inertia::render('Reports/Financial/Vat', [
            'filters' => compact('from', 'to'),
            'invoices' => $invoices,
            'summary' => $summary,
        ]);
    }

  
    public function export(Request $request)
    {
        $branchId = auth()->user()->staff?->branch_id;
        $from = $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $to = $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d'));

        $invoices = Invoice::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('invoice_date', [$from, $to])
            ->orderBy('invoice_date')
            ->get();

        $filename = 'financial_report_' . Carbon::now()->format('Ymd_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];

        $callback = function () use ($invoices) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Invoice No', 'Date', 'Sub Total', 'VAT', 'Total', 'Status']);

            foreach ($invoices as $invoice) {
                fputcsv($file, [
                    $invoice->invoice_no,
                    $invoice->invoice_date,
                    $invoice->sub_total,
                    $invoice->vat_amount,
                    $invoice->total_amount,
                    $invoice->status,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}