import { Head, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AppLayout from '@/components/AppLayout';

interface Props {
    year: number;
    month: number;
    monthLabel: string;
    standardDeadlines: { date: string; title: string; category: string }[];
    tasks: { id: number; title: string; category: string; status: string; due_date: string | null }[];
}

const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function CalendarIndex({ year, month, monthLabel, standardDeadlines, tasks }: Props) {
    const firstDay = new Date(year, month - 1, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const changeMonth = (delta: number) => {
        const next = new Date(year, month - 1 + delta, 1);
        router.get('/calendar', { year: next.getFullYear(), month: next.getMonth() + 1 });
    };

    const toIso = (d: number) => `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    return (
        <AppLayout
            title="Kalender Pajak"
            subtitle="Jatuh tempo standar perpajakan Indonesia & deadline tugas klien"
            actions={
                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => changeMonth(-1)} className="rounded-lg border border-zinc-200 p-2 hover:bg-zinc-50 dark:border-zinc-700">
                        <ChevronLeft className="size-4" />
                    </button>
                    <span className="min-w-36 text-center text-sm font-semibold">{monthLabel}</span>
                    <button type="button" onClick={() => changeMonth(1)} className="rounded-lg border border-zinc-200 p-2 hover:bg-zinc-50 dark:border-zinc-700">
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            }
        >
            <Head title="Kalender Pajak - Client Sync Board" />

            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50 text-center text-xs font-semibold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                    {dayNames.map((d) => <div key={d} className="py-2.5">{d}</div>)}
                </div>
                <div className="grid grid-cols-7">
                    {cells.map((day, i) => {
                        if (day === null) {
                            return <div key={`e-${i}`} className="min-h-24 border-r border-b border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30" />;
                        }
                        const iso = toIso(day);
                        const std = standardDeadlines.filter((s) => s.date === iso);
                        const dayTasks = tasks.filter((t) => (t.due_date ?? '').slice(0, 10) === iso);
                        return (
                            <div key={iso} className="flex min-h-24 flex-col gap-1 border-r border-b border-zinc-100 p-2 dark:border-zinc-800">
                                <span className="text-xs font-semibold">{day}</span>
                                {std.map((s, si) => (
                                    <span key={si} className="truncate rounded bg-[#4C1D95] px-1.5 py-0.5 text-[10px] font-medium text-white">
                                        {s.title}
                                    </span>
                                ))}
                                {dayTasks.map((t) => (
                                    <span key={t.id} className="truncate rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                        {t.category}: {t.title}
                                    </span>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
