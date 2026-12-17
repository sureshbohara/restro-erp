<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\SettingUpdateRequest;
use App\Services\Master\SettingService;
use Inertia\Inertia;

class SettingController extends Controller
{
    public function __construct(protected SettingService $service) {}

    public function index()
    {
        return Inertia::render('Master/Settings/Index', [
            'settings'       => $this->service->getAllGrouped(),
            'currentLogo'    => $this->service->getAssetUrl('company_logo'),
            'currentFavicon' => $this->service->getAssetUrl('company_favicon'),
        ]);
    }

    public function update(SettingUpdateRequest $request)
    {
        $this->service->updateSettings(
            json_decode($request->input('settings'), true),
            $request->file('logo'),
            $request->file('favicon')
        );

        return back()->with('success', 'Settings updated successfully.');
    }
}