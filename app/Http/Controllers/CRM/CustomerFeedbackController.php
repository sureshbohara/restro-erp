<?php

namespace App\Http\Controllers\CRM;

use App\Http\Controllers\Controller;
use App\Models\CRM\Customer;
use App\Models\CRM\CustomerFeedback;
use App\Services\CRM\CustomerFeedbackService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerFeedbackController extends Controller
{
    public function __construct(protected CustomerFeedbackService $service) {}

    public function index(Request $request){
        return Inertia::render('CRM/CustomerFeedbacks/Index', [
            'feedbacks' => $this->service->getAll($request->all()),
            'customers' => Customer::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'phone']),
        ]);
    }

    public function store(Request $request){
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'order_id' => 'nullable|integer',
            'rating' => 'required|integer|min:1|max:5',
            'comments' => 'nullable|string|max:2000',
            'type' => 'required|in:complaint,compliment,suggestion',
        ]);
        $validated['branch_id'] = auth()->user()->staff?->branch_id ?? 1;
        $validated['status'] = 'open';
        $this->service->create($validated);
        return back()->with('success', 'Feedback recorded successfully.');
    }

    public function update(Request $request, CustomerFeedback $customerFeedback){
        if ($customerFeedback->status === 'resolved') {
            return back()->with('error', 'Cannot edit a resolved feedback.');
        }
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'rating' => 'required|integer|min:1|max:5',
            'comments' => 'nullable|string|max:2000',
            'type' => 'required|in:complaint,compliment,suggestion',
        ]);
        $customerFeedback->update($validated);
        return back()->with('success', 'Feedback updated successfully.');
    }

    public function destroy(CustomerFeedback $customerFeedback){
        if ($customerFeedback->status === 'resolved') {
            return back()->with('error', 'Cannot delete a resolved feedback.');
        }
        $customerFeedback->delete();
        return back()->with('success', 'Feedback deleted successfully.');
    }

 
    public function updateStatus(Request $request, CustomerFeedback $customerFeedback){
        $request->validate([
            'status' => 'required|in:open,in_progress,resolved',
        ]);
        $newStatus = $request->status;
        $currentStatus = $customerFeedback->status;
        $allowedTransitions = [
            'open' => ['in_progress', 'resolved'],
            'in_progress' => ['resolved'],
            'resolved' => [], 
        ];
        if (!in_array($newStatus, $allowedTransitions[$currentStatus] ?? [])) {
            return back()->with('error', 'Invalid status transition.');
        }
        $customerFeedback->update(['status' => $newStatus]);
        return back()->with('success', "Feedback status changed to " . ucfirst(str_replace('_', ' ', $newStatus)) . " successfully.");
    }

    public function resolve(Request $request, CustomerFeedback $feedback){
        $request->validate(['response' => 'required|string|max:2000']);
        $this->service->resolveFeedback($feedback, $request->response);

        return back()->with('success', 'Feedback resolved successfully.');
    }
}