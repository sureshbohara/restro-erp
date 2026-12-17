import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { User, Shield, Save, ArrowLeft, Loader2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function UserForm({ user = null, dropdownData = {} }) {
    const isEdit = !!user;
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: user?.name ?? '',
        username: user?.username ?? '',
        email: user?.email ?? '',
        password: '',
        password_confirmation: '',
        is_active: user?.is_active ?? true,
        is_email_verified: user?.is_email_verified ?? false,
        is_locked: user?.is_locked ?? false,
        roles: user?.roles ? user.roles.map(r => r.id) : [],
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('users.update', user.id) : route('users.store');

        method(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset('password', 'password_confirmation');
            },
        });
    };

    const toggleRole = (roleId) => {
        const currentRoles = data.roles || [];
        const idStr = String(roleId);

        if (currentRoles.some(r => String(r) === idStr)) {
            setData('roles', currentRoles.filter(r => String(r) !== idStr));
        } else {
            setData('roles', [...currentRoles, roleId]);
        }
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Users', href: route('users.index') },
    ];

    return (
        <AppLayout>
            <Head title={isEdit ? 'Edit User' : 'Create User'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle={isEdit ? 'Edit User' : 'Create User'} breadcrumbItems={breadcrumbItems} />
                    <Link href={route('users.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Go Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-3">
                                    <User className="w-5 h-5 text-primary-600" /> Account Information
                                </h2>

                                <div className="space-y-5 mt-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Full Name"
                                            value={data.name}
                                            onChange={(value) => setData('name', value)}
                                            error={errors.name}
                                            required
                                            placeholder="e.g., John Doe"
                                        />
                                        <FormInput
                                            label="Username"
                                            value={data.username}
                                            onChange={(value) => setData('username', value)}
                                            error={errors.username}
                                            required
                                            placeholder="e.g., johndoe"
                                        />
                                    </div>

                                    <FormInput
                                        label="Email Address"
                                        type="email"
                                        value={data.email}
                                        onChange={(value) => setData('email', value)}
                                        error={errors.email}
                                        required
                                        placeholder="info@johndoe.com"
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                Password
                                                <span className={isEdit ? 'text-gray-400 font-normal' : 'text-red-500'}>
                                                    {isEdit ? '(Leave blank to keep current)' : '*'}
                                                </span>
                                            </label>
                                            <FormInput
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password}
                                                onChange={(value) => setData('password', value)}
                                                error={errors.password}
                                                placeholder={isEdit ? '••••••••' : 'Minimum 8 characters'}
                                                showPassword={showPassword}
                                                onTogglePassword={() => setShowPassword(!showPassword)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                Confirm Password {!isEdit && <span className="text-red-500">*</span>}
                                            </label>
                                            <FormInput
                                                type={showConfirm ? 'text' : 'password'}
                                                value={data.password_confirmation}
                                                onChange={(value) => setData('password_confirmation', value)}
                                                error={errors.password_confirmation}
                                                placeholder="Re-enter password"
                                                showPassword={showConfirm}
                                                onTogglePassword={() => setShowConfirm(!showConfirm)}
                                            />
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 dark:border-slate-700 my-8"></div>

                                    <div className="space-y-3 mt-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Assign Roles <span className="text-red-500">*</span>
                                        </label>

                                        {!dropdownData?.roles || dropdownData.roles.length === 0 ? (
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                No roles available. Please create roles first.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {dropdownData.roles.map((role) => {
                                                    const isSelected = data.roles.some(r => String(r) === String(role.id));
                                                    return (
                                                        <label
                                                            key={role.id}
                                                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                                                isSelected
                                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                                                    : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600'
                                                            }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={isSelected}
                                                                onChange={() => toggleRole(role.id)}
                                                                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                                            />
                                                            <div className="flex-1">
                                                                <p className="text-sm font-medium text-gray-900 dark:text-white">{role.role_name}</p>
                                                                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{role.role_code}</p>
                                                            </div>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        )}
                                        {errors.roles && <p className="text-sm text-red-600 dark:text-red-400">{errors.roles}</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                    
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-14">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-primary-600" /> Account Status
                                </h2>

                                <div className="space-y-4">
                                    <label className="flex items-center justify-between cursor-pointer group">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">Active</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Can log in to system</p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                        />
                                    </label>

                                    <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                        <label className="flex items-center justify-between cursor-pointer group">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">Email Verified</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Email confirmed</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={data.is_email_verified}
                                                onChange={(e) => setData('is_email_verified', e.target.checked)}
                                                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                            />
                                        </label>
                                    </div>

                                    <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                        <label className="flex items-center justify-between cursor-pointer group">
                                            <div>
                                                <p className="text-sm font-medium text-red-600 dark:text-red-400">Locked</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Account locked</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={data.is_locked}
                                                onChange={(e) => setData('is_locked', e.target.checked)}
                                                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

                                <div className="space-y-3">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <>
                                                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5 mr-2" /> {isEdit ? 'Update User' : 'Create User'}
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