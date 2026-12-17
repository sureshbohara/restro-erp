import React, { useState, useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Trash2, Save, PackageCheck, Truck, Loader2, AlertCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

export default function GrnForm({ purchaseOrder = null, purchaseOrders = [], stores = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        grn_number: '',
        purchase_order_id: purchaseOrder?.id || '',
        store_id: '',
        receive_date: new Date().toISOString().split('T')[0],
        challan_number: '',
        remarks: '',
        items: purchaseOrder?.items?.map((item) => ({
            po_item_id: item.id,
            item_id: item.item_id,
            item_name: item.item?.name || '',
            item_sku: item.item?.sku || '',
            ordered_quantity: Number(item.quantity),
            received_quantity: Number(item.quantity),
            accepted_quantity: Number(item.quantity),
            rejected_quantity: 0,
            remarks: '',
        })) || [],
    });

    const poItems = useMemo(() => {
        if (!purchaseOrder) return [];
        return purchaseOrder.items || [];
    }, [purchaseOrder]);

    const selectPO = (poId) => {
        const selectedPO = purchaseOrders.find((po) => po.id === parseInt(poId));
        setData('purchase_order_id', poId);

        if (selectedPO && selectedPO.items) {
            setData('items', selectedPO.items.map((item) => ({
                po_item_id: item.id,
                item_id: item.item_id,
                item_name: item.item?.name || '',
                item_sku: item.item?.sku || '',
                ordered_quantity: Number(item.quantity),
                received_quantity: Number(item.quantity),
                accepted_quantity: Number(item.quantity),
                rejected_quantity: 0,
                remarks: '',
            })));
        }
    };

    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index] = { ...updated[index], [field]: value };

        if (field === 'received_quantity' || field === 'rejected_quantity') {
            const received = parseFloat(updated[index].received_quantity) || 0;
            const rejected = parseFloat(updated[index].rejected_quantity) || 0;
            updated[index].accepted_quantity = Math.max(0, received - rejected);
        }

        setData('items', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('purchase.grns.store'), { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Goods Receipts', href: route('purchase.grns.index') },
        { label: 'Create GRN', href: '#' },
    ];

    return (
        <AppLayout>
            <Head title="Create Goods Receipt Note" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb
                        title="Goods Receipts"
                        subTitle="Create GRN"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('purchase.grns.index')}>
                        <Button variant="secondary" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 space-y-4">
                            <div className="card p-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-emerald-600" />
                                    GRN Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput
                                        label="GRN Number"
                                        type="text"
                                        value={data.grn_number}
                                        onChange={(v) => setData('grn_number', v)}
                                        error={errors.grn_number}
                                        required
                                        placeholder="e.g., GRN-20261215-001"
                                    />

                                    <FormInput
                                        label="Purchase Order"
                                        type="select"
                                        value={data.purchase_order_id}
                                        onChange={(v) => selectPO(v)}
                                        error={errors.purchase_order_id}
                                        required
                                        disabled={!!purchaseOrder}
                                        options={[
                                            { value: '', label: '— Select PO —' },
                                            ...purchaseOrders.map((po) => ({
                                                value: po.id,
                                                label: `${po.po_number} (${po.supplier || 'Unknown'})`,
                                            })),
                                        ]}
                                    />

                                    <FormInput
                                        label="Store"
                                        type="select"
                                        value={data.store_id}
                                        onChange={(v) => setData('store_id', v)}
                                        error={errors.store_id}
                                        required
                                        options={[
                                            { value: '', label: '— Select Store —' },
                                            ...stores.map((s) => ({
                                                value: s.id,
                                                label: `${s.name} (${s.code})`,
                                            })),
                                        ]}
                                    />

                                    <FormInput
                                        label="Receive Date"
                                        type="date"
                                        value={data.receive_date}
                                        onChange={(v) => setData('receive_date', v)}
                                        error={errors.receive_date}
                                        required
                                    />

                                    <FormInput
                                        label="Challan Number"
                                        type="text"
                                        value={data.challan_number}
                                        onChange={(v) => setData('challan_number', v)}
                                        error={errors.challan_number}
                                        placeholder="e.g., CH-12345"
                                    />


                                     <FormInput
                                            label="Remarks"
                                            type="text"
                                            value={data.remarks}
                                            onChange={(v) => setData('remarks', v)}
                                            error={errors.remarks}
                                            placeholder="Optional remarks..."
                                        />

                                  
                                </div>
                            </div>

                            <div className="card p-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <PackageCheck className="w-4 h-4 text-emerald-600" />
                                    Received Items ({data.items.length})
                                </h3>

                                {data.items.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                        <PackageCheck className="w-12 h-12 mx-auto mb-2 opacity-30" />
                                        <p className="text-sm">Select a Purchase Order to see items.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {data.items.map((item, index) => (
                                            <div
                                                key={index}
                                                className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700"
                                            >
                                                <div className="mb-3">
                                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        {item.item_name}
                                                    </h4>
                                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                                                        SKU: {item.item_sku} | Ordered: {item.ordered_quantity.toFixed(3)}
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                    <FormInput
                                                        label="Received Qty"
                                                        type="number"
                                                        step="0.001"
                                                        min="0"
                                                        max={item.ordered_quantity}
                                                        value={item.received_quantity}
                                                        onChange={(v) => updateItem(index, 'received_quantity', v)}
                                                        error={errors[`items.${index}.received_quantity`]}
                                                        required
                                                    />

                                                    <FormInput
                                                        label="Rejected Qty"
                                                        type="number"
                                                        step="0.001"
                                                        min="0"
                                                        max={item.received_quantity}
                                                        value={item.rejected_quantity}
                                                        onChange={(v) => updateItem(index, 'rejected_quantity', v)}
                                                        error={errors[`items.${index}.rejected_quantity`]}
                                                    />

                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                            Accepted Qty
                                                        </label>
                                                        <div className="w-full px-3 py-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                                                            {item.accepted_quantity.toFixed(3)}
                                                        </div>
                                                    </div>

                                                    <div className="md:col-span-3">
                                                        <FormInput
                                                            label="Remarks (Optional)"
                                                            type="text"
                                                            value={item.remarks}
                                                            onChange={(v) => updateItem(index, 'remarks', v)}
                                                            placeholder="e.g., Good quality, no damage"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="card p-4 sticky top-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Save className="w-4 h-4 text-emerald-600" />
                                    Actions
                                </h3>

                                <Button type="submit" isLoading={processing} className="w-full">
                                    {processing ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5 mr-2" /> Create GRN
                                        </>
                                    )}
                                </Button>

                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">GRN Workflow</h4>
                                    <ol className="text-xs text-gray-600 dark:text-gray-400 space-y-1.5 list-decimal list-inside">
                                        <li>Create GRN (Draft)</li>
                                        <li>Approve GRN</li>
                                        <li>Post GRN → Stock updated</li>
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}