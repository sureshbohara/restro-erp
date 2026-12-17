<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Models\Billing\Invoice;
use App\Models\Order\Order;
use App\Services\Billing\InvoiceService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    public function __construct(protected InvoiceService $service)
    {
    }

    public function index(Request $request): Response
    {
        $invoices = Invoice::with(['order', 'customer', 'creator'])
            ->when($request->search, function ($query) use ($request) {
                $query->where('invoice_no', 'like', '%' . $request->search . '%');
            })
            ->when($request->status, function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('Billing/Invoices/Index', [
            'invoices' => $invoices,
            'filters'  => $request->only(['search', 'status']),
        ]);
    }

    public function fromOrder(Order $order){
        $invoice = $this->service->createFromOrder($order);
        return redirect()->route('billing.invoices.show', $invoice->id)
            ->with('success', 'Invoice generated successfully from order.');
    }

    public function show(Invoice $invoice): Response
    {
        $invoice->load(['items', 'order', 'customer', 'creator', 'payments.paymentMethod', 'refunds']);
        return Inertia::render('Billing/Invoices/Show', [
            'invoice' => $invoice,
        ]);
    }

    public function issue(Invoice $invoice){
        $this->service->issue($invoice);
        return back()->with('success', 'Invoice issued successfully.');
    }

    public function cancel(Request $request, Invoice $invoice){
        $request->validate([
            'reason' => 'required|string|max:1000',
        ]);
        $this->service->cancel($invoice, $request->reason);
        return back()->with('success', 'Invoice cancelled successfully.');
    }

    public function reprint(Invoice $invoice){
        $this->service->reprint($invoice);
        return back()->with('success', 'Invoice reprint recorded.');
    }
}