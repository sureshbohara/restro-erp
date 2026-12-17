import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, UserCheck, Filter, ExternalLink } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import RidersTable from './RidersTable';

export default function RidersIndex({ riders = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const riderList = useMemo(() => riders?.data ?? [], [riders]);

    const applyFilters = () => {
        router.get(
            route('delivery.riders.index'),
            { search: search.trim(), status: statusFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Riders" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Delivery"
                        subTitle="Riders"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Riders', href: route('delivery.riders.index') },
                        ]}
                    />
                    
                    <Link href={route('staff.staff.index')}>
                        <Button variant="secondary" size="md">
                            <ExternalLink className="w-4 h-4 mr-1.5" /> Manage Riders in Staff Module
                        </Button>
                    </Link>
                </div>

                <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                            Rider Operational Dashboard
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                            View rider availability and manage delivery assignments. 
                            To add/remove riders, go to <strong>Staff Module</strong>.
                        </p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search riders..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    applyFilters();
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="available">Available</option>
                                <option value="busy">Busy</option>
                                <option value="offline">Offline</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <RidersTable riders={riderList} />
                    <Pagination
                        links={riders.links}
                        from={riders.from}
                        to={riders.to}
                        total={riders.total}
                    />
                </div>
            </div>
        </AppLayout>
    );
}