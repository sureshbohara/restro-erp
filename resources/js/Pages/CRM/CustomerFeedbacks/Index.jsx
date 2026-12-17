import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, MessageSquare, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import CustomerFeedbacksTable from './CustomerFeedbacksTable';
import CustomerFeedbackModal from './CustomerFeedbackModal';

export default function CustomerFeedbacksIndex({ feedbacks = {}, filters = {}, customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFeedback, setEditingFeedback] = useState(null);

    const feedbackList = useMemo(() => feedbacks?.data ?? [], [feedbacks]);

    const applyFilters = () => {
        router.get(route('crm.customer-feedbacks.index'), {
            search: search.trim(),
            status: statusFilter,
        }, { preserveState: true, preserveScroll: true });
    };


    const openCreate = () => {
        setEditingFeedback(null);
        setIsModalOpen(true);
    };

    const openEdit = (feedback) => {
        setEditingFeedback(feedback);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingFeedback(null);
    };


    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this feedback?')) {
            router.delete(route('crm.customer-feedbacks.destroy', id), { 
                preserveScroll: true 
            });
        }
    };

    return (
        <AppLayout>
            <Head title="Customer Feedbacks" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="CRM" 
                        subTitle="Customer Feedbacks" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') }, 
                            { label: 'Feedbacks', href: route('crm.customer-feedbacks.index') }
                        ]} 
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Record Feedback
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search by customer or comments..." 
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
                                onChange={(e) => { setStatusFilter(e.target.value); applyFilters(); }} 
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <CustomerFeedbacksTable 
                        feedbacks={feedbackList} 
                        onEdit={openEdit} 
                        onDelete={handleDelete} 
                    />
                    <Pagination 
                        links={feedbacks.links} 
                        from={feedbacks.from} 
                        to={feedbacks.to} 
                        total={feedbacks.total} 
                    />
                </div>

                <CustomerFeedbackModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    feedback={editingFeedback} 
                    customers={customers} 
                />
            </div>
        </AppLayout>
    );
}