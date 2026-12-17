import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Hash, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import NumberSequencesTable from './NumberSequencesTable';
import NumberSequenceFormModal from './NumberSequenceFormModal';

export default function NumberSequencesIndex({ sequences = {} }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSequence, setEditingSequence] = useState(null);

    const list = useMemo(() => sequences?.data ?? [], [sequences]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(s => s.name?.toLowerCase().includes(term));
    }, [list, search]);

    const openCreate = () => { setEditingSequence(null); setIsModalOpen(true); };
    const openEdit = (sequence) => { setEditingSequence(sequence); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingSequence(null); };

    const handleDelete = (sequence) => {
        if (window.confirm(`Delete "${sequence.name}"?`)) {
            router.delete(route('master.number-sequences.destroy', sequence.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
     router.post(
            route('master.number-sequences.status', id),
            {
                is_active: !currentStatus
            },
            {
                preserveScroll: true
            }
        );
    };

    return (
        <AppLayout>
            <Head title="Number Sequences" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Number Sequences" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Number Sequences', href: route('master.number-sequences.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Sequence
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <NumberSequencesTable
                    sequences={filtered}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onStatus={handleStatus}
                />

                <NumberSequenceFormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    sequence={editingSequence}
                />
            </div>
        </AppLayout>
    );
}