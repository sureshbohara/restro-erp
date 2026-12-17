import React, { useState, useMemo } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Key, Lock, Save, Shield, Check, AlertCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ChangePassword() {
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('profile.password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset('current_password', 'password', 'password_confirmation');
            },
        });
    };

    // Real-time validation checks
    const checks = useMemo(() => [
        {
            label: 'At least 8 characters long',
            met: (data.password?.length || 0) >= 8,
        },
        {
            label: 'Must include letters and numbers',
            met: /[a-zA-Z]/.test(data.password || '') && /[0-9]/.test(data.password || ''),
        },
        {
            label: 'Passwords must match',
            met: !!(
                data.password &&
                data.password_confirmation &&
                data.password === data.password_confirmation
            ),
        },
        {
            label: 'Must be different from current password',
            met: !!(
                data.password &&
                data.current_password &&
                data.password !== data.current_password
            ),
        },
    ], [data.password, data.password_confirmation, data.current_password]);

    const allChecksMet = useMemo(() => checks.every((c) => c.met), [checks]);

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Password', href: route('profile.edit') },
    ];

    return (
        <AppLayout>
            <Head title="Change Password - Restro Nepal POS" />
            <div className="space-y-3">
                <Breadcrumb title="Profile" subTitle="Change Password" breadcrumbItems={breadcrumbItems} />

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column: Form */}
                        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-md border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-slate-700 flex items-center">
                                <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 mr-3">
                                    <Key className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                                </div>
                                Update Password
                            </h2>
                            <div className="space-y-5">
                                <FormInput
                                    label="Current Password"
                                    type={showCurrent ? 'text' : 'password'}
                                    value={data.current_password}
                                    onChange={(value) => setData('current_password', value)}
                                    error={errors.current_password}
                                    icon={Lock}
                                    placeholder="Enter your current password"
                                    autoComplete="current-password"
                                    required
                                    showPassword={showCurrent}
                                    onTogglePassword={() => setShowCurrent(!showCurrent)}
                                />
                                <FormInput
                                    label="New Password"
                                    type={showNew ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(value) => setData('password', value)}
                                    error={errors.password}
                                    icon={Key}
                                    placeholder="Minimum 8 characters"
                                    autoComplete="new-password"
                                    required
                                    showPassword={showNew}
                                    onTogglePassword={() => setShowNew(!showNew)}
                                />
                                <FormInput
                                    label="Confirm New Password"
                                    type={showConfirm ? 'text' : 'password'}
                                    value={data.password_confirmation}
                                    onChange={(value) => setData('password_confirmation', value)}
                                    error={errors.password_confirmation}
                                    icon={Key}
                                    placeholder="Re-enter new password"
                                    autoComplete="new-password"
                                    required
                                    showPassword={showConfirm}
                                    onTogglePassword={() => setShowConfirm(!showConfirm)}
                                />
                                <Button
                                    type="submit"
                                    isLoading={processing}
                                    disabled={!allChecksMet || processing}
                                    className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-medium py-3 mt-4"
                                >
                                    <Save className="w-5 h-5 mr-2" /> Save & Update Password
                                </Button>
                            </div>
                        </div>

                        {/* Right Column: Requirements */}
                        <div className="bg-white dark:bg-slate-800 rounded-md border border-gray-200 dark:border-slate-700 shadow-sm p-6 h-fit lg:sticky lg:top-24">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-slate-700 flex items-center">
                                <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 mr-3">
                                    <Shield className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                                </div>
                                Password Requirements
                            </h2>
                            <div className="space-y-4">
                                <div className="space-y-3">
                                    {checks.map((check, index) => (
                                        <div
                                            key={index}
                                            className={`flex items-center p-3 rounded-lg border transition-all ${
                                                check.met
                                                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                                                    : 'bg-gray-50 dark:bg-slate-700/30 border-gray-200 dark:border-slate-700'
                                            }`}
                                        >
                                            <div
                                                className={`w-5 h-5 rounded flex items-center justify-center mr-3 flex-shrink-0 transition-colors ${
                                                    check.met ? 'bg-green-500' : 'bg-gray-300 dark:bg-slate-600'
                                                }`}
                                            >
                                                {check.met && <Check className="w-3.5 h-3.5 text-white" />}
                                            </div>
                                            <span
                                                className={`text-sm transition-colors ${
                                                    check.met
                                                        ? 'text-green-700 dark:text-green-300 font-medium'
                                                        : 'text-gray-600 dark:text-gray-400'
                                                }`}
                                            >
                                                {check.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                    <div className="flex items-start space-x-3">
                                        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                                                Security Notice
                                            </p>
                                            <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                                                After changing your password, you may need to log in again on other devices.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}