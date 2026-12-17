import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Scale, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import UnitsTable from './Table';
import UnitFormModal from './FormModal';

export default function UnitsIndex({ units = {} }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState(null);

    const list = useMemo(() => units?.data ?? [], [units]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(u => u.name?.toLowerCase().includes(term) || u.symbol?.toLowerCase().includes(term));
    }, [list, search]);

    const openCreate = () => { setEditingUnit(null); setIsModalOpen(true); };
    const openEdit = (unit) => { setEditingUnit(unit); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingUnit(null); };

    const handleDelete = (unit) => {
        if (window.confirm(`Delete "${unit.name}"?`)) router.delete(route('master.units.destroy', unit.id), { preserveScroll: true });
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.units.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Units" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Units" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Units', href: route('master.units.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={openCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Unit</Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or symbol..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <UnitsTable units={filtered} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />
                <UnitFormModal isOpen={isModalOpen} onClose={closeModal} unit={editingUnit} />
            </div>
        </AppLayout>
    );
}