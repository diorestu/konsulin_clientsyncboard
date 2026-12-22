import { Head, Link } from '@inertiajs/react';
import { Activity, AlertTriangle, Building2, CheckCircle2, Clock, FileCheck2 } from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '@/components/AppLayout';
import { StatusBadge } from '@/components/StatusBadge';

interface Props {
    kpis: {
        active_clients: number;
        in_progress_tasks: number;
        due_soon_tasks: number;
        reports_filed: number;
        reports_unfiled: number;
    };
    tasksByStatus: { status: string; label: string; total: number }[];
    workloadByStaff: { name: string; tasks: number }[];
    taxCompliance: { name: string; value: number; color: string }[];
    upcomingDeadlines: {
        id: number;
        title: string;
        category: string;
        priority: string;
        due_date: string | null;
    }[];
    recentActivities: {
        id: number;
        description: string;
        created_at: string;
    }[];
    currentPeriodLabel: string;
}

export default function Dashboard({
    kpis,
    tasksByStatus,
    workloadByStaff,
    taxCompliance,
    upcomingDeadlines,
    recentActivities,
    currentPeriodLabel,
}: Props) {
    const [barMode, setBarMode] = useState<'staff' | 'status'>('staff');
    const totalReports = kpis.reports_filed + kpis.reports_unfiled;

    return (
        <AppLayout
            title="Dashboard"
            subtitle={`Ringkasan kepatuhan pajak & produktivitas tim periode ${currentPeriodLabel}`}
            actions={
                <Link
                    href="/tasks"
                    className="inline-flex h-9 items-center rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white shadow-xs transition hover:bg-[#5B21B6]"
                >
                    Buka Kanban
                </Link>
            }
        >
            <Head title="Dashboard - Client Sync Board" />

            <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-zinc-500">Total Klien Aktif</span>
                            <span className="rounded-lg bg-violet-100 p-2 text-[#4C1D95] dark:bg-violet-950 dark:text-violet-300">
                                <Building2 className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold">{kpis.active_clients}</div>
                        <p className="mt-1 text-xs text-zinc-500">Badan Usaha & Orang Pribadi</p>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-zinc-500">Task Sedang Berjalan</span>
                            <span className="rounded-lg bg-amber-100 p-2 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                <Clock className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold">{kpis.in_progress_tasks}</div>
                        <p className="mt-1 text-xs text-zinc-500">Aktif di papan Kanban</p>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-zinc-500">Mendekati Deadline (H-7)</span>
                            <span className="rounded-lg bg-red-100 p-2 text-red-700 dark:bg-red-950 dark:text-red-300">
                                <AlertTriangle className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold">{kpis.due_soon_tasks}</div>
                        <p className="mt-1 text-xs text-zinc-500">Perlu tindak lanjut segera</p>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-zinc-500">Laporan Pajak Bulan Ini</span>
                            <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                <FileCheck2 className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold">
                            {kpis.reports_filed}
                            <span className="text-base font-normal text-zinc-400">/{totalReports}</span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">{kpis.reports_unfiled} belum dilaporkan</p>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid gap-4 lg:grid-cols-3">
                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs lg:col-span-2 dark:border-zinc-800 dark:bg-[#111114]">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                                <h2 className="font-semibold">
                                    {barMode === 'staff' ? 'Beban Kerja per Staf' : 'Jumlah Tugas per Status'}
                                </h2>
                                <p className="text-xs text-zinc-500">Visualisasi beban kerja tim</p>
                            </div>
                            <div className="flex rounded-lg border border-zinc-200 p-0.5 text-xs dark:border-zinc-700">
                                <button
                                    type="button"
                                    onClick={() => setBarMode('staff')}
                                    className={`rounded-md px-2.5 py-1 font-medium ${
                                        barMode === 'staff' ? 'bg-[#4C1D95] text-white' : 'text-zinc-500'
                                    }`}
                                >
                                    Per Staf
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBarMode('status')}
                                    className={`rounded-md px-2.5 py-1 font-medium ${
                                        barMode === 'status' ? 'bg-[#4C1D95] text-white' : 'text-zinc-500'
                                    }`}
                                >
                                    Per Status
                                </button>
                            </div>
                        </div>
                        <div className="h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                {barMode === 'staff' ? (
                                    <BarChart data={workloadByStaff}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                                        <Tooltip />
                                        <Bar dataKey="tasks" name="Tugas Aktif" fill="#4C1D95" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                ) : (
                                    <BarChart data={tasksByStatus}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                                        <Tooltip />
                                        <Bar dataKey="total" name="Jumlah Tugas" fill="#5B21B6" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <h2 className="font-semibold">Kepatuhan Pajak</h2>
                        <p className="mb-4 text-xs text-zinc-500">Status pelaporan bulan ini</p>
                        <div className="h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={taxCompliance}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={56}
                                        outerRadius={84}
                                        paddingAngle={3}
                                    >
                                        {taxCompliance.map((e, i) => (
                                            <Cell key={i} fill={e.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Quick Access */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-semibold">Deadline Pajak Terdekat</h2>
                            <Link href="/calendar" className="text-xs font-medium text-[#4C1D95] hover:underline">
                                Lihat Kalender
                            </Link>
                        </div>
                        <div className="space-y-2.5">
                            {upcomingDeadlines.length === 0 ? (
                                <p className="py-6 text-center text-sm text-zinc-500">Belum ada deadline terdekat.</p>
                            ) : (
                                upcomingDeadlines.map((t) => (
                                    <div
                                        key={t.id}
                                        className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">{t.title}</p>
                                            <p className="text-xs text-zinc-500">{t.category}</p>
                                        </div>
                                        <StatusBadge tone={t.priority === 'urgent' ? 'red' : t.priority === 'high' ? 'amber' : 'purple'}>
                                            {t.due_date ? t.due_date.slice(0, 10) : '-'}
                                        </StatusBadge>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                        <h2 className="mb-4 flex items-center gap-2 font-semibold">
                            <Activity className="size-4 text-[#4C1D95]" />
                            Aktivitas Terbaru
                        </h2>
                        <div className="space-y-3">
                            {recentActivities.length === 0 ? (
                                <p className="py-6 text-center text-sm text-zinc-500">Belum ada aktivitas.</p>
                            ) : (
                                recentActivities.map((act) => (
                                    <div key={act.id} className="flex items-start gap-2.5 border-b border-zinc-100 pb-2.5 last:border-0 dark:border-zinc-800">
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#4C1D95]" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm">{act.description}</p>
                                            <p className="text-xs text-zinc-500">
                                                {new Date(act.created_at).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
