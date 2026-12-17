import React, { useState, useMemo } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    Settings, Building2, DollarSign, Bell,
    Save, Loader2, ChevronRight, Upload, Image, X
} from 'lucide-react';

const GROUP_META = {
    general:      { label: 'General',       icon: Building2 },
    pos:          { label: 'POS',           icon: Settings },
    kitchen:      { label: 'Kitchen',       icon: Settings },
    loyalty:      { label: 'Loyalty',       icon: DollarSign },
    notification: { label: 'Notifications', icon: Bell },
    accounting:   { label: 'Accounting',    icon: DollarSign },
};

export default function SettingsIndex({ settings, currentLogo, currentFavicon }) {
    const groups = useMemo(() => Object.keys(settings || {}), [settings]);
    const [activeGroup, setActiveGroup] = useState(groups[0] ?? 'general');
    const [logoPreview, setLogoPreview] = useState(null);
    const [faviconPreview, setFaviconPreview] = useState(null);

    const initialData = useMemo(() => {
        const data = {};
        Object.entries(settings || {}).forEach(([group, items]) => {
            items.forEach((item) => {
                data[`${group}.${item.key}`] = item.value ?? '';
            });
        });
        return data;
    }, [settings]);

    const { data, setData, post, processing } = useForm(initialData);

    const submit = (e) => {
        e.preventDefault();
        const payload = {};
        Object.entries(data).forEach(([path, value]) => {
            const [group, key] = path.split('.');
            if (!payload[group]) payload[group] = {};
            payload[group][key] = value;
        });
        post(route('master.settings.update'), {
            settings: JSON.stringify(payload),
            logo: logoPreview,
            favicon: faviconPreview,
        }, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setLogoPreview(null);
                setFaviconPreview(null);
            },
        });
    };
    const renderField = (group, item) => {
        const path = `${group}.${item.key}`;
        const value = data[path] ?? '';

     
        if (item.type === 'bool' || value === '1' || value === '0') {
            const isChecked = value === '1' || value === 'true';
            return (
                <label
                    key={item.key}
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors h-full"
                >
                    <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize block truncate">
                            {item.key.replace(/_/g, ' ')}
                        </span>
                        {item.description && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                                {item.description}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setData(path, isChecked ? '0' : '1')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 ml-3 ${
                            isChecked ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                isChecked ? 'translate-x-6' : 'translate-x-1'
                            }`}
                        />
                    </button>
                </label>
            );
        }

       
        if (item.type === 'json') {
            return (
                <div key={item.key} className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 capitalize">
                        {item.key.replace(/_/g, ' ')}
                    </label>
                    <textarea
                        value={value}
                        onChange={(e) => setData(path, e.target.value)}
                        rows={3}
                        className="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors px-4 py-2.5 text-sm resize-none font-mono text-xs"
                    />
                    {item.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {item.description}
                        </p>
                    )}
                </div>
            );
        }

   
        return (
            <div key={item.key}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 capitalize">
                    {item.key.replace(/_/g, ' ')}
                </label>
                <input
                    type={item.type === 'int' || item.type === 'float' ? 'number' : 'text'}
                    step={item.type === 'float' ? '0.01' : undefined}
                    value={value}
                    onChange={(e) => setData(path, e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors px-4 py-2.5 text-sm"
                />
                {item.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {item.description}
                    </p>
                )}
            </div>
        );
    };

    const breadcrumbItems = [
        { label: 'Master Data', href: route('dashboard.index') },
        { label: 'Settings', href: route('master.settings.index') },
    ];

    return (
        <AppLayout title="Settings">
            <Head title="System Settings" />

            <div className="space-y-3">
                <Breadcrumb
                    title="Master Data"
                    subTitle="Settings"
                    breadcrumbItems={breadcrumbItems}
                />

                <form onSubmit={submit} encType="multipart/form-data">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        
                 
                        <div className="lg:col-span-1">
                            <div className="card p-2 sticky top-20">
                                {groups.length > 0 ? (
                                    groups.map((group) => {
                                        const meta = GROUP_META[group] || { label: group, icon: Settings };
                                        const Icon = meta.icon;
                                        const isActive = activeGroup === group;

                                        return (
                                            <button
                                                key={group}
                                                type="button"
                                                onClick={() => setActiveGroup(group)}
                                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg mb-1 transition-colors text-left ${
                                                    isActive
                                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 font-medium'
                                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/50'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <Icon className="w-4 h-4" />
                                                    {meta.label}
                                                </span>
                                                {isActive && <ChevronRight className="w-4 h-4" />}
                                            </button>
                                        );
                                    })
                                ) : (
                                    <p className="text-sm text-gray-500 p-4">No settings configured.</p>
                                )}
                            </div>
                        </div>

                  
                        <div className="lg:col-span-3">
                            <div className="card p-6">
                                <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-200 dark:border-slate-700">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                        {(() => {
                                            const Icon = GROUP_META[activeGroup]?.icon || Settings;
                                            return <Icon className="w-5 h-5 text-emerald-600" />;
                                        })()}
                                        {GROUP_META[activeGroup]?.label ?? activeGroup} Settings
                                    </h2>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {(settings[activeGroup] ?? []).length} settings
                                    </span>
                                </div>

                                <div className="space-y-6">
                                    
                                
                                    {activeGroup === 'general' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Company Logo */}
                                            <div className="space-y-3">
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Company Logo
                                                </label>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-20 h-20 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-slate-800 relative group flex-shrink-0">
                                                        {logoPreview ? (
                                                            <img
                                                                src={URL.createObjectURL(logoPreview)}
                                                                alt="Logo Preview"
                                                                className="w-full h-full object-contain"
                                                            />
                                                        ) : currentLogo ? (
                                                            <img
                                                                src={currentLogo}
                                                                alt="Current Logo"
                                                                className="w-full h-full object-contain"
                                                            />
                                                        ) : (
                                                            <Image className="w-8 h-8 text-gray-400" />
                                                        )}
                                                        {logoPreview && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setLogoPreview(null)}
                                                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) setLogoPreview(file);
                                                            }}
                                                            className="hidden"
                                                            id="logo-upload"
                                                        />
                                                        <label
                                                            htmlFor="logo-upload"
                                                            className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg cursor-pointer hover:bg-emerald-700 transition-colors text-sm"
                                                        >
                                                            <Upload className="w-4 h-4" />
                                                            Upload
                                                        </label>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                            Max 2MB (PNG, JPG)
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Favicon */}
                                            <div className="space-y-3">
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Favicon
                                                </label>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-20 h-20 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-slate-800 relative group flex-shrink-0">
                                                        {faviconPreview ? (
                                                            <img
                                                                src={URL.createObjectURL(faviconPreview)}
                                                                alt="Favicon Preview"
                                                                className="w-full h-full object-contain"
                                                            />
                                                        ) : currentFavicon ? (
                                                            <img
                                                                src={currentFavicon}
                                                                alt="Current Favicon"
                                                                className="w-full h-full object-contain"
                                                            />
                                                        ) : (
                                                            <Image className="w-6 h-6 text-gray-400" />
                                                        )}
                                                        {faviconPreview && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setFaviconPreview(null)}
                                                                className="absolute top-0.5 right-0.5 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                <X className="w-2.5 h-2.5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) setFaviconPreview(file);
                                                            }}
                                                            className="hidden"
                                                            id="favicon-upload"
                                                        />
                                                        <label
                                                            htmlFor="favicon-upload"
                                                            className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg cursor-pointer hover:bg-emerald-700 transition-colors text-sm"
                                                        >
                                                            <Upload className="w-4 h-4" />
                                                            Upload
                                                        </label>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                            Max 1MB (ICO, PNG)
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                               
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {(settings[activeGroup] ?? []).map((item) => (
                                            <div key={item.key}>
                                                {renderField(activeGroup, item)}
                                            </div>
                                        ))}
                                    </div>

                                    {(settings[activeGroup] ?? []).length === 0 && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                                            No settings in this group.
                                        </p>
                                    )}
                                </div>

                           
                                <div className="mt-8 pt-5 border-t border-gray-200 dark:border-slate-700 flex justify-end">
                                    <Button type="submit" isLoading={processing} disabled={processing}>
                                        {processing ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4 mr-2" /> Save Settings
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}