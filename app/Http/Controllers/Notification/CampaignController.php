<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Http\Requests\Notification\CampaignRequest;
use App\Models\Notification\Campaign;
use App\Services\Notification\CampaignService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CampaignController extends Controller
{
    public function __construct(protected CampaignService $service) {}

    public function index(Request $request){
        $campaigns = $this->service->getAll($request->all());

        $formattedCampaigns = $campaigns->getCollection()->map(function ($c) {
            return [
                'id' => $c->id,
                'name' => $c->name,
                'channel' => $c->channel,
                'message' => $c->message,
                'status' => $c->status,
                'scheduled_at' => $c->scheduled_at?->format('Y-m-d H:i'),
                'sent_at' => $c->sent_at?->format('Y-m-d H:i'),
                'created_at' => $c->created_at->diffForHumans(),
            ];
        });

        return Inertia::render('Notification/Campaigns/Index', [
            'campaigns' => [
                'data' => $formattedCampaigns,
                'links' => $campaigns->linkCollection()->toArray(),
                'total' => $campaigns->total(),
                'current_page' => $campaigns->currentPage(),
                'last_page' => $campaigns->lastPage(),
            ],
            'filters' => $request->only(['search', 'status', 'channel']),
            'channels' => $this->service->getChannels(),
            'statuses' => $this->service->getStatuses(),
            'segments' => $this->service->getSegments(),
        ]);
    }

    public function store(CampaignRequest $request){
        $this->service->create($request->validated());

        return redirect()->route('notifications.campaigns.index')
            ->with('success', 'Campaign created successfully.');
    }

    public function update(CampaignRequest $request, Campaign $campaign){
        $this->service->update($campaign, $request->validated());

        return redirect()->route('notifications.campaigns.index')
            ->with('success', 'Campaign updated successfully.');
    }

    public function send(Campaign $campaign){
        if ($campaign->status !== 'draft') {
            return back()->with('error', 'Only draft campaigns can be sent.');
        }

        $this->service->send($campaign);

        return back()->with('success', 'Campaign is being sent.');
    }

    public function cancel(Campaign $campaign){
        if (!in_array($campaign->status, ['draft', 'scheduled'])) {
            return back()->with('error', 'Only draft or scheduled campaigns can be cancelled.');
        }

        $this->service->cancel($campaign);

        return back()->with('success', 'Campaign cancelled.');
    }

    public function destroy(Campaign $campaign){
        if ($campaign->status === 'sent') {
            return back()->with('error', 'Sent campaigns cannot be deleted.');
        }

        $this->service->delete($campaign);

        return redirect()->route('notifications.campaigns.index')
            ->with('success', 'Campaign deleted.');
    }
}