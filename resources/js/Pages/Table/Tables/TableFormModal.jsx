import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Hash, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function TableFormModal({ isOpen, onClose, table = null, floors = [], sections = [] }) { 
    const isEdit = !!table;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        floor_id: floors[0]?.value || '',
        section_id: '', 
        capacity: 4,
        is_virtual: false,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (table) {
                setData({
                    name: table.name || '',
                    code: table.code || '',
                    floor_id: table.floor_id ? String(table.floor_id) : (floors[0]?.value || ''),
                    section_id: table.section_id ? String(table.section_id) : '', 
                    capacity: table.capacity || 4,
                    is_virtual: table.is_virtual || false,
                });
            } else {
                reset();
                if (floors.length > 0 && !data.floor_id) {
                    setData('floor_id', floors[0].value);
                }
            }
        }
    }, [isOpen, table, floors]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('table.tables.update', table.id) : route('table.tables.store');
        const method = isEdit ? put : post;
        
        method(url, data, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset(); 
                onClose(); 
            } 
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Table' : 'Add Table'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <Hash className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">Configure physical or virtual tables for your restaurant.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                        label="Table Name" 
                        value={data.name} 
                        onChange={(v) => setData('name', v)} 
                        error={errors.name} 
                        required 
                        placeholder="e.g., T-01" 
                    />
                    <FormInput 
                        label="Code" 
                        value={data.code} 
                        onChange={(v) => setData('code', v.toUpperCase())} 
                        error={errors.code} 
                        required 
                        placeholder="e.g., G-AC-01" 
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                        label="Floor" 
                        type="select" 
                        value={data.floor_id} 
                        onChange={(v) => setData('floor_id', v)} 
                        error={errors.floor_id}
                        options={floors.map((f) => ({ value: f.value, label: f.label }))} 
                        required 
                    />

                    <FormInput 
                        label="Capacity" 
                        type="number" 
                        value={data.capacity} 
                        onChange={(v) => setData('capacity', v)} 
                        error={errors.capacity}
                        required 
                        placeholder="4" 
                    />
                </div>

                <div className="grid grid-cols-1 gap-4">
                     <FormInput 
                        label="Section" 
                        type="select" 
                        value={data.section_id} 
                        onChange={(v) => setData('section_id', v)} 
                        error={errors.section_id}
                        options={[
                            { value: '', label: 'No Section (General)' },
                            ...sections.map((s) => ({ 
                                value: String(s.id), 
                                label: `${s.floor?.name} - ${s.name}` 
                            }))
                        ]} 
                    />
                </div>

                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <input 
                        type="checkbox" 
                        checked={data.is_virtual} 
                        onChange={(e) => setData('is_virtual', e.target.checked)} 
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" 
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Virtual Table (for Takeaway/Delivery)</span>
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}