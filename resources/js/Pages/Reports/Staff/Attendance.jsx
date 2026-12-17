import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    UserCheck,
    CheckCircle2,
    XCircle,
    Clock,
    BarChart3,
    Download,
    TrendingUp,
    AlertTriangle,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';

export default function AttendanceReport({ filters = {}, staff = [] }) {
    const [month, setMonth] = useState(filters.month || new Date().toISOString().slice(0, 7));

    const tabs = [
        { label: 'Performance', href: 'reports.staff.performance', icon: BarChart3 },
        { label: 'Attendance', href: 'reports.staff.attendance', icon: Calendar },
    ];

    const applyFilter = () => {
        router.get(
            route('reports.staff.attendance'),
            { month },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleExport = () => {
        router.get(route('reports.staff.attendance-export'), { month });
    };

    // Calculate totals
    const totals = staff.reduce(
        (acc, member) => ({
            present: acc.present + (member.present || 0),
            absent: acc.absent + (member.absent || 0),
            late: acc.late + (member.late || 0),
            leave: acc.leave + (member.leave || 0),
        }),
        { present: 0, absent: 0, late: 0, leave: 0 }
    );

    const totalDays = totals.present + totals.absent + totals.late + totals.leave;
    const attendanceRate = totalDays > 0 ? Math.round((totals.present / totalDays) * 100) : 0;

    return (
        <AppLayout>
            <Head title="Staff Attendance Report" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Staff Attendance"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Staff Reports', href: '#' },
                        ]}
                    />
                    <Button onClick={handleExport} variant="primary">
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                </div>

                {/* Tabs */}
                <ReportTabs tabs={tabs} />

                {/* Filter */}
                <div className="card p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="labelClass">Select Month</label>
                            <input
                                type="month"
                                value={month}
                                onChange={(e) => setMonth(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <Button onClick={applyFilter} variant="primary" className="py-3">
                            <Calendar className="w-4 h-4 mr-2" />
                            Apply
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Present Days</p>
                        <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {totals.present}
                        </h3>
                    </div>

                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                            </div>
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Absent Days</p>
                        <h3 className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
                            {totals.absent}
                        </h3>
                    </div>

                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                            </div>
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Late Days</p>
                        <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                            {totals.late}
                        </h3>
                    </div>

                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-blue-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Leave Days</p>
                        <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                            {totals.leave}
                        </h3>
                    </div>

                    <div className="card p-5 bg-gradient-to-br from-primary-500 to-primary-700 text-white border-0">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                                <UserCheck className="w-5 h-5 text-white" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-white" />
                        </div>
                        <p className="text-sm text-primary-100">Attendance Rate</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{attendanceRate}%</h3>
                    </div>
                </div>

                {/* Attendance Table */}
                <div className="card overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-primary-600" />
                            Attendance Summary - {month}
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="table-th">Staff</th>
                                    <th className="table-th">Designation</th>
                                    <th className="table-th text-center text-emerald-600 dark:text-emerald-400">
                                        Present
                                    </th>
                                    <th className="table-th text-center text-red-600 dark:text-red-400">Absent</th>
                                    <th className="table-th text-center text-amber-600 dark:text-amber-400">Late</th>
                                    <th className="table-th text-center text-blue-600 dark:text-blue-400">Leave</th>
                                    <th className="table-th text-right">Total Days</th>
                                    <th className="table-th text-right">Rate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {staff.length > 0 ? (
                                    staff.map((member) => {
                                        const memberTotal =
                                            member.present + member.absent + member.late + member.leave;
                                        const memberRate =
                                            memberTotal > 0
                                                ? Math.round((member.present / memberTotal) * 100)
                                                : 0;

                                        return (
                                            <tr key={member.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {member.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {member.employee_code}
                                                    </p>
                                                </td>
                                                <td className="table-td capitalize">{member.designation}</td>
                                                <td className="table-td text-center">
                                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                                                        {member.present}
                                                    </span>
                                                </td>
                                                <td className="table-td text-center">
                                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 font-bold text-sm">
                                                        {member.absent}
                                                    </span>
                                                </td>
                                                <td className="table-td text-center">
                                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 font-bold text-sm">
                                                        {member.late}
                                                    </span>
                                                </td>
                                                <td className="table-td text-center">
                                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-bold text-sm">
                                                        {member.leave}
                                                    </span>
                                                </td>
                                                <td className="table-td text-right font-bold text-gray-900 dark:text-white">
                                                    {memberTotal}
                                                </td>
                                                <td className="table-td text-right">
                                                    <span
                                                        className={`inline-flex items-center px-2 py-1 text-xs font-bold rounded-full ${
                                                            memberRate >= 90
                                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                                                                : memberRate >= 75
                                                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                                                                : 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                                                        }`}
                                                    >
                                                        {memberRate}%
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="table-td text-center py-12">
                                            <UserCheck className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                No attendance data for this month
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}