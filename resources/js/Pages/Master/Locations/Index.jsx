import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { MapPin, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import LocationsTable from './LocationsTable';
import LocationFormModal from './LocationFormModal';

export default function LocationsIndex({
    locations = {},
    locationTypes = [],
    parentLocations = []
}) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLocation, setEditingLocation] = useState(null);

    const list = useMemo(() => locations?.data ?? [], [locations]);


    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(l =>
            l.name?.toLowerCase().includes(term) ||
            l.code?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openCreateModal = () => {
        setEditingLocation(null);
        setIsModalOpen(true);
    };

    const openEditModal = (location) => {
        setEditingLocation(location);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingLocation(null);
    };

    const handleDelete = (location) => {
        if (window.confirm(`Are you sure you want to delete "${location.name}"?`)) {
            router.delete(route('master.locations.destroy', location.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.locations.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Master Data', href: route('dashboard.index') },
        { label: 'Locations', href: route('master.locations.index') },
    ];

    return (
        <AppLayout>
            <Head title="Locations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Locations" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreateModal}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Location
                    </Button>
                </div>

          
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <LocationsTable
                    locations={filtered}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                    onStatus={handleStatus}
                />

                <LocationFormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    location={editingLocation}
                    locationTypes={locationTypes}
                    parentLocations={parentLocations}
                />
            </div>
        </AppLayout>
    );
}