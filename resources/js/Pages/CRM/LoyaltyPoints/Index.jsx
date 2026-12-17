import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, TrendingUp, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import LoyaltyPointsTable from './LoyaltyPointsTable';
import LoyaltyPointModal from './LoyaltyPointModal';

export default function LoyaltyPointsIndex({ transactions = {}, filters = {}, customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || '');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const txList = useMemo(() => transactions?.data ?? [], [transactions]);

    const applyFilters = () => {
        router.get(route('crm.loyalty-points.index'), {
            search: search.trim(),
            type: typeFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Loyalty Points" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle="Loyalty Points" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }, { label: 'Loyalty Points', href: route('crm.loyalty-points.index') }]} />
                    <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add / Adjust Points
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by customer or remarks..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyFilters()} className="inputClass pl-10" />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); applyFilters(); }} className="inputClass pl-10 appearance-none cursor-pointer">
                                <option value="">All Types</option>
                                <option value="earned">Earned</option>
                                <option value="redeemed">Redeemed</option>
                                <option value="adjusted">Adjusted</option>
                                <option value="expired">Expired</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <LoyaltyPointsTable transactions={txList} />
                    <Pagination links={transactions.links} from={transactions.from} to={transactions.to} total={transactions.total} />
                </div>

                <LoyaltyPointModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} customers={customers} />
            </div>
        </AppLayout>
    );
}