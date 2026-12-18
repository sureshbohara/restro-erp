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
    private function dateRange(Request $request): array
    {
        $request->validate([
            'from' => 'nullable|date',
            'to'   => 'nullable|date|after_or_equal:from',
        ]);

        return [
            $request->input('from', Carbon::now()->startOfMonth()->format('Y-m-d')),
            $request->input('to', Carbon::now()->endOfMonth()->format('Y-m-d')),
        ];
    }

    private function getPaymentMethodColumn(): string
    {
        $candidates = ['payment_method', 'method', 'payment_type', 'payment_mode', 'gateway'];

        $columns = DB::getSchemaBuilder()->getColumnListing('payments');

        foreach ($candidates as $candidate) {
            if (in_array($candidate, $columns, true)) {
                return $candidate;
            }
        }

        return 'payment_method';
    }

    public function profitLoss(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $orderData = Order::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->selectRaw('SUM(total_amount) as revenue, SUM(vat_amount) as vat, SUM(service_charge) as service_charge')
            ->first();

        $expenses = DB::table('expenses')
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('expense_date', [$from, $to])
            ->where('status', 'paid')
            ->sum('amount');

        $summary = [
            'total_revenue'  => (float) ($orderData->revenue ?? 0),
            'vat_collected'  => (float) ($orderData->vat ?? 0),
            'service_charge' => (float) ($orderData->service_charge ?? 0),
            'total_expenses' => (float) $expenses,
            'net_profit'     => (float) (($orderData->revenue ?? 0) - $expenses),
        ];

        return Inertia::render('Reports/Financial/ProfitLoss', [
            'filters' => compact('from', 'to'),
            'summary' => $summary,
        ]);
    }

    public function vat(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $invoices = Invoice::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('invoice_date', [$from, $to])
            ->whereIn('status', ['paid', 'issued'])
            ->select('invoice_no', 'invoice_date', 'sub_total', 'vat_amount', 'total_amount', 'status')
            ->orderBy('invoice_date', 'desc')
            ->get();

        $summary = [
            'total_invoices' => $invoices->count(),
            'total_sub'      => (float) $invoices->sum('sub_total'),
            'total_vat'      => (float) $invoices->sum('vat_amount'),
            'total_amount'   => (float) $invoices->sum('total_amount'),
        ];

        return Inertia::render('Reports/Financial/Vat', [
            'filters'  => compact('from', 'to'),
            'invoices' => $invoices,
            'summary'  => $summary,
        ]);
    }


    public function paymentMethods(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);

        $methodColumn = $this->getPaymentMethodColumn();


        $payments = Payment::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'completed')
            ->select(
                $methodColumn,
                DB::raw('COUNT(*) as total_transactions'),
                DB::raw('SUM(amount) as total_amount'),
                DB::raw('AVG(amount) as avg_amount')
            )
            ->groupBy($methodColumn)
            ->orderByDesc('total_amount')
            ->get()
            ->map(function ($p) use ($methodColumn) {
                // Frontend ले 'payment_method' expect गर्छ — alias
                $p->payment_method = $p->{$methodColumn};
                return $p;
            });

        $totalAmount = $payments->sum('total_amount');

        $payments = $payments->map(function ($p) use ($totalAmount) {
            $p->percentage = $totalAmount > 0
                ? round(($p->total_amount / $totalAmount) * 100, 2)
                : 0;
            return $p;
        });

        $dailyBreakdown = Payment::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'completed')
            ->select('created_at', $methodColumn, 'amount')
            ->get()
            ->groupBy(fn($p) => $p->created_at->format('Y-m-d') . '|' . $p->{$methodColumn})
            ->map(function ($group) use ($methodColumn) {
                return [
                    'date'           => $group->first()->created_at->format('Y-m-d'),
                    'payment_method' => $group->first()->{$methodColumn},
                    'total'          => (float) $group->sum('amount'),
                ];
            })
            ->sortBy('date')
            ->values();
        return Inertia::render('Reports/Financial/PaymentMethods', [
            'filters'        => compact('from', 'to'),
            'payments'       => $payments,
            'dailyBreakdown' => $dailyBreakdown,
            'summary'        => [
                'total_amount'       => (float) $totalAmount,
                'total_transactions' => $payments->sum('total_transactions'),
                'methods_used'       => $payments->count(),
            ],
        ]);
    }

   
    public function paymentMethodsExport(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);
        $methodColumn = $this->getPaymentMethodColumn();
        $payments = Payment::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'completed')
            ->select(
                $methodColumn,
                DB::raw('COUNT(*) as total_transactions'),
                DB::raw('SUM(amount) as total_amount'),
                DB::raw('AVG(amount) as avg_amount')
            )
            ->groupBy($methodColumn)
            ->orderByDesc('total_amount')
            ->get();
        $totalAmount = $payments->sum('total_amount');
        $filename = 'payment_methods_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];
        $callback = function () use ($payments, $totalAmount, $methodColumn) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Method', 'Transactions', 'Total Amount', 'Avg Amount', 'Share %']);
            foreach ($payments as $p) {
                $percentage = $totalAmount > 0
                    ? round(($p->total_amount / $totalAmount) * 100, 2)
                    : 0;
                fputcsv($file, [
                    $p->{$methodColumn},
                    $p->total_transactions,
                    $p->total_amount,
                    round($p->avg_amount, 2),
                    $percentage,
                ]);
            }
            fclose($file);
        };
        return response()->stream($callback, 200, $headers);
    }

    public function export(Request $request){
        $branchId = auth()->user()->staff?->branch_id;
        [$from, $to] = $this->dateRange($request);
        $invoices = Invoice::when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->whereBetween('invoice_date', [$from, $to])
            ->orderBy('invoice_date')
            ->get();
        $filename = 'financial_report_' . Carbon::now()->format('Ymd_His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv',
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