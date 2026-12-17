import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Package, Save, Plus, Trash2 } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ComboMealFormModal({ isOpen, onClose, combo = null, menuItems = [] }) {
    const isEdit = !!combo;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        branch_id: '',
        name: '',
        combo_price: '',
        is_active: true,
        items: [],
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (combo) {
                setData({
                    branch_id: combo.branch_id?.toString() || '',
                    name: combo.name || '',
                    combo_price: combo.combo_price || '',
                    is_active: combo.is_active ?? true,
                    items: combo.items?.map(i => ({
                        menu_item_id: i.menu_item_id?.toString() || '',
                        quantity: i.quantity || 1,
                    })) || [],
                });
            } else {
                reset();
            }
        }
    }, [isOpen, combo]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
        setData(field, value);
    };

    const addItem = () => setData('items', [...data.items, { menu_item_id: '', quantity: 1 }]);
    const removeItem = (index) => setData('items', data.items.filter((_, i) => i !== index));
    
    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index][field] = value;
        setData('items', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('menu.combo-meals.update', combo.id) : route('menu.combo-meals.store');
        const method = isEdit ? put : post;
        method(url, data, { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Combo Meal' : 'Add Combo Meal'} size="xl">

            <form onSubmit={submit} className="flex flex-col h-[75vh]">
                
 
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    
                    <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                        <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">
                            Create a combo meal with multiple items at a special price.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput 
                            label="Combo Name" 
                            value={data.name} 
                            onChange={handleChange('name')} 
                            error={errors.name} 
                            required 
                            placeholder="e.g., Family Meal Deal" 
                        />
                        <FormInput 
                            label="Combo Price" 
                            type="number" 
                            step="0.01" 
                            value={data.combo_price} 
                            onChange={handleChange('combo_price')} 
                            error={errors.combo_price} 
                            required 
                            placeholder="0.00" 
                        />

                        
                    </div>

                  

         
                    <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Combo Items</h3>
                            <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                <Plus className="w-4 h-4 mr-1" /> Add Item
                            </Button>
                        </div>

                        {data.items.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-6 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                No items added yet. Click "Add Item" to build your combo.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.items.map((item, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
                                        
                               
                                        <div className="col-span-8">
                                            <FormInput 
                                                label="Menu Item" 
                                                type="select" 
                                                value={item.menu_item_id} 
                                                onChange={(value) => updateItem(index, 'menu_item_id', value)} 
                                                error={errors[`items.${index}.menu_item_id`]} 
                                                options={menuItems} 
                                                placeholder="Select item" 
                                            />
                                        </div>
                                        
                                   
                                        <div className="col-span-3">
                                            <FormInput 
                                                label="Quantity" 
                                                type="number" 
                                                step="1" 
                                                value={item.quantity} 
                                                onChange={(value) => updateItem(index, 'quantity', value)} 
                                                error={errors[`items.${index}.quantity`]} 
                                                placeholder="1" 
                                            />
                                        </div>
                                        
                                        <div className="col-span-1 pb-2">
                                            <Button 
                                                type="button" 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => removeItem(index)} 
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