import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, MapPin, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import ZonesTable from './ZonesTable';
import ZoneModal from './ZoneModal';

export default function ZonesIndex({ zones = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingZone, setEditingZone] = useState(null);

    const zoneList = useMemo(() => zones?.data ?? [], [zones]);

    const openCreate = () => {
        setEditingZone(null);
        setIsModalOpen(true);
    };

    const openEdit = (zone) => {
        setEditingZone(zone);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingZone(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this delivery zone?')) {
            router.delete(route('delivery.zones.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(
            route('delivery.zones.status', id),
            { is_active: !currentStatus },
            { preserveScroll: true }
        );
    };

    const applyFilters = () => {
        router.get(
            route('delivery.zones.index'),
            { search: search.trim() },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Delivery Zones" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Delivery"
                        subTitle="Zones"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Zones', href: route('delivery.zones.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Zone
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative w-full md:w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search zones..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <ZonesTable
                        zones={zoneList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatus={handleStatus}
                    />
                    <Pagination
                        links={zones.links}
                        from={zones.from}
                        to={zones.to}
                        total={zones.total}
                    />
                </div>

                <ZoneModal isOpen={isModalOpen} onClose={closeModal} zone={editingZone} />
            </div>
        </AppLayout>
    );
}