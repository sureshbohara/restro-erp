import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Layers, Save, Plus, Trash2 } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ModifierGroupFormModal({ isOpen, onClose, group = null }) {
    const isEdit = !!group;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        is_required: false,
        min_selection: 0,
        max_selection: 1,
        modifiers: [],
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (group) {
                setData({
                    name: group.name || '',
                    is_required: group.is_required ?? false,
                    min_selection: group.min_selection || 0,
                    max_selection: group.max_selection || 1,
                    modifiers: group.modifiers?.map(m => ({
                        name: m.name,
                        price: m.price || 0,
                        is_active: m.is_active ?? true,
                    })) || [],
                });
            } else {
                reset();
            }
        }
    }, [isOpen, group]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
        setData(field, value);
    };

    const addModifier = () => {
        setData('modifiers', [...data.modifiers, { name: '', price: 0, is_active: true }]);
    };

    const removeModifier = (index) => {
        setData('modifiers', data.modifiers.filter((_, i) => i !== index));
    };

    const updateModifier = (index, field, value) => {
        const updated = [...data.modifiers];
        updated[index][field] = value;
        setData('modifiers', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('menu.modifier-groups.update', group.id) : route('menu.modifier-groups.store');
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Modifier Group' : 'Add Modifier Group'} size="xl">
 
            <form onSubmit={submit} className="flex flex-col h-[75vh]">
                
   
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    
                    <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                        <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">
                            Create a modifier group and add options to it.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormInput 
                            label="Group Name" 
                            value={data.name} 
                            onChange={handleChange('name')} 
                            error={errors.name} 
                            required 
                            placeholder="e.g., Spice Level, Size" 
                        />
                        <FormInput 
                            label="Min Selection" 
                            type="number" 
                            value={data.min_selection} 
                            onChange={handleChange('min_selection')} 
                            error={errors.min_selection} 
                            placeholder="0" 
                        />
                        <FormInput 
                            label="Max Selection" 
                            type="number" 
                            value={data.max_selection} 
                            onChange={handleChange('max_selection')} 
                            error={errors.max_selection} 
                            placeholder="1" 
                        />
                    </div>

                    <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Required</span>
                        <input 
                            type="checkbox" 
                            checked={data.is_required} 
                            onChange={handleChange('is_required')} 
                            className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" 
                        />
                    </label>

                    {/* Nested Modifiers Section */}
                    <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Modifiers (Options)</h3>
                            <Button type="button" variant="outline" size="sm" onClick={addModifier}>
                                <Plus className="w-4 h-4 mr-1" /> Add Option
                            </Button>
                        </div>

                        {data.modifiers.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-6 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                No options added yet.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.modifiers.map((modifier, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
                                        
                                        <div className="col-span-6">
                                            <FormInput 
                                                label="Option Name" 
                                                value={modifier.name} 
                                                onChange={(value) => updateModifier(index, 'name', value)} 
                                                error={errors[`modifiers.${index}.name`]} 
                                                placeholder="e.g., Extra Cheese" 
                                            />
                                        </div>
                                        
                                        <div className="col-span-3">
                                            <FormInput 
                                                label="Price" 
                                                type="number" 
                                                step="0.01" 
                                                value={modifier.price} 
                                                onChange={(value) => updateModifier(index, 'price', value)} 
                                                error={errors[`modifiers.${index}.price`]} 
                                                placeholder="0.00" 
                                            />
                                        </div>
                                        
                                        <div className="col-span-2 flex items-center pb-2">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={modifier.is_active} 
                                                    onChange={(e) => updateModifier(index, 'is_active', e.target.checked)} 
                                                    className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" 
                                                />
                                                <span className="text-xs text-gray-600 dark:text-gray-400">Active</span>
                                            </label>
                                        </div>
                                        
                                        <div className="col-span-1 pb-2">
                                            <Button 
                                                type="button" 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => removeModifier(index)} 
                                                className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 w-full flex justify-center"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

          
                <div className="flex-shrink-0 pt-4 border-t border-gray-200 dark:border-slate-700 mt-4 bg-white dark:bg-slate-800 -mx-5 px-5 pb-5">
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={processing} disabled={processing}>
                            <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}