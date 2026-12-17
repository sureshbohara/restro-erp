import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, X, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import DeviceModal from './DeviceModal';
import DeviceTable from './DeviceTable';

export default function DevicesIndex({ devices = {}, filters = {}, deviceTypes = [], branches = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || '');
    const [isActive, setIsActive] = useState(filters.is_active !== undefined ? String(filters.is_active) : '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentDevice, setCurrentDevice] = useState(null);

    const list = useMemo(() => devices?.data ?? [], [devices]);
    const hasActiveFilters = useMemo(() => search || type || isActive !== '', [search, type, isActive]);

    const applyFilters = () => {
        router.get(
            route('system.devices.index'),
            { search, type, is_active: isActive === '' ? null : isActive === 'true' },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilters = () => {
        setSearch('');
        setType('');
        setIsActive('');
        router.get(route('system.devices.index'), {}, { preserveState: true });
    };

    const openCreateModal = () => {
        setCurrentDevice(null);
        setIsModalOpen(true);
    };

    const openEditModal = (device) => {
        setCurrentDevice(device);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentDevice(null);
    };

    const handleDelete = (device) => {
        if (window.confirm(`Are you sure you want to delete "${device.name}"?`)) {
            router.delete(route('system.devices.destroy', device.id), { preserveScroll: true });
        }
    };

    const toggleStatus = (id, currentStatus) => {
        router.post(route('system.devices.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Devices', href: route('system.devices.index') },
    ];

    return (
        <AppLayout>
            <Head title="Devices" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Devices" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreateModal}>
                        <Plus className="w-4 h-4 mr-1.5" /> Register Device
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Filter className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filters</h3>
                        {hasActiveFilters && (
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="ml-auto text-red-600">
                                <X className="w-3 h-3 mr-1" /> Clear All
                            </Button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search device name or ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select value={type} onChange={(e) => setType(e.target.value)} className="inputClass">
                            <option value="">All Types</option>
                            {deviceTypes.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select value={isActive} onChange={(e) => setIsActive(e.target.value)} className="inputClass">
                            <option value="">All Status</option>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>
                    </div>
                </div>

                <DeviceTable
                    devices={list}
                    deviceTypes={deviceTypes}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                    onToggleStatus={toggleStatus}
                />


                <DeviceModal
                    isOpen={isModalOpen}
                    device={currentDevice}
                    deviceTypes={deviceTypes}
                    branches={branches}
                    onClose={closeModal}
                />
            </div>
        </AppLayout>
    );
}