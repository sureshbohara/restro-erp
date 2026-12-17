import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { FolderTree, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function CategoryFormModal({ isOpen, onClose, category = null, parentCategories = [] }) {
    const isEdit = !!category;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        parent_id: '',
        name: '',
        sort_order: 0,
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (category) {
                setData({
                    parent_id: category.parent_id?.toString() || '',
                    name: category.name || '',
                    sort_order: category.sort_order || 0,
                    is_active: category.is_active ?? true,
                });
            } else {
                reset();
            }
        }
    }, [isOpen, category]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('menu.categories.update', category.id) : route('menu.categories.store');
        const method = isEdit ? put : post;
        
        method(url, data, { 
            preserveScroll: true, 
            onSuccess: () => { reset(); onClose(); }
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Category' : 'Add Category'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <FolderTree className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">Organize your menu items into categories.</p>
                </div>

                <FormInput 
                    label="Parent Category (Optional)" 
                    type="select" 
                    value={data.parent_id} 
                    onChange={handleChange('parent_id')} 
                    error={errors.parent_id} 
                    options={parentCategories} 
                    placeholder="Top Level Category" 
                />

                <FormInput 
                    label="Category Name" 
                    value={data.name} 
                    onChange={handleChange('name')} 
                    error={errors.name} 
                    required 
                    placeholder="e.g., Main Course, Appetizer" 
                />

                <FormInput 
                    label="Sort Order" 
                    type="number" 
                    value={data.sort_order} 
                    onChange={handleChange('sort_order')} 
                    error={errors.sort_order} 
                    placeholder="0" 
                />
                
                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input 
                        type="checkbox" 
                        checked={data.is_active} 
                        onChange={handleChange('is_active')} 
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" 
                    />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}