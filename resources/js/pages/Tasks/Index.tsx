import { Head, router } from '@inertiajs/react';
import { Calendar, KanbanSquare, List, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/components/Toast';

interface TaskItem {
    id: number;
    client_id: number;
    title: string;
    category: string;
    status: string;
    priority: string;
    due_date: string | null;
}

interface Props {
    tasks: TaskItem[];
    view: 'kanban' | 'list';
    clients: { id: number; name: string }[];
    staffList: { id: number; name: string }[];
    statuses: Record<string, string>;
    categories: string[];
    priorities: Record<string, string>;
    filters: { search: string; client_id: string; assigned_to: string; priority: string };
}

const statusOrder = ['todo', 'waiting_docs', 'in_progress', 'review', 'done'];

export default function TasksIndex({ tasks, view, clients, statuses, categories, priorities, filters }: Props) {
    const [draggedId, setDraggedId] = useState<number | null>(null);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        client_id: clients[0]?.id ?? 0,
        title: '',
        category: categories[0] ?? 'Pembukuan',
        status: 'todo',
        priority: 'medium',
        due_date: new Date().toISOString().slice(0, 10),
    });

    const navigate = (params: Record<string, string>) => {
        router.get('/tasks', { ...filters, view, ...params }, { preserveState: true, replace: true });
    };

    const handleDrop = (targetStatus: string) => {
        if (!draggedId) return;
        router.patch(
            `/tasks/${draggedId}/move`,
            { status: targetStatus, position: 0 },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(`Tugas dipindahkan ke ${statuses[targetStatus] ?? targetStatus}.`),
                onError: () => toast.error('Gagal memindahkan tugas.'),
            },
        );
        setDraggedId(null);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            '/tasks',
            { ...form, client_id: Number(form.client_id) },
            {
                onSuccess: () => {
                    setOpen(false);
                    toast.success('Tugas baru berhasil ditambahkan.');
                },
                onError: () => toast.error('Gagal menambahkan tugas.'),
            },
        );
    };

    const priorityTone = (p: string) => (p === 'urgent' ? 'red' : p === 'high' ? 'amber' : p === 'medium' ? 'purple' : 'gray');

    return (
        <AppLayout
            title="Kanban Tugas"
            subtitle="Seret kartu antar kolom untuk memperbarui status pekerjaan secara instan"
            actions={
                <div className="flex items-center gap-2">
                    <div className="flex rounded-lg border border-zinc-200 p-0.5 text-xs dark:border-zinc-700">
                        <button
                            type="button"
                            onClick={() => navigate({ view: 'kanban' })}
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${view === 'kanban' ? 'bg-[#4C1D95] text-white' : 'text-zinc-500'}`}
                        >
                            <KanbanSquare className="size-3.5" /> Kanban
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate({ view: 'list' })}
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${view === 'list' ? 'bg-[#4C1D95] text-white' : 'text-zinc-500'}`}
                        >
                            <List className="size-3.5" /> List
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]"
                    >
                        <Plus className="size-4" /> Tugas Baru
                    </button>
                </div>
            }
        >
            <Head title="Kanban Tugas - Client Sync Board" />

            {view === 'kanban' ? (
                <div className="flex gap-4 overflow-x-auto pb-4">
                    {statusOrder.map((key) => {
                        const col = tasks.filter((t) => t.status === key);
                        return (
                            <div
                                key={key}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={() => handleDrop(key)}
                                className="flex w-72 shrink-0 flex-col rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/60"
                            >
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-semibold">{statuses[key]}</h3>
                                    <span className="rounded-full bg-[#4C1D95]/10 px-2 py-0.5 text-xs font-semibold text-[#4C1D95]">
                                        {col.length}
                                    </span>
                                </div>
                                <div className="space-y-2.5">
                                    {col.map((t) => (
                                        <div
                                            key={t.id}
                                            draggable
                                            onDragStart={() => setDraggedId(t.id)}
                                            className="cursor-grab rounded-lg border border-zinc-200 bg-white p-3 shadow-xs hover:border-[#4C1D95]/50 active:cursor-grabbing dark:border-zinc-800 dark:bg-[#111114]"
                                        >
                                            <div className="mb-2 flex items-center justify-between gap-2">
                                                <StatusBadge tone="purple">{t.category}</StatusBadge>
                                                <StatusBadge tone={priorityTone(t.priority)}>
                                                    {priorities[t.priority] ?? t.priority}
                                                </StatusBadge>
                                            </div>
                                            <p className="text-sm font-medium">{t.title}</p>
                                            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                                                <span className="inline-flex items-center gap-1">
                                                    <Calendar className="size-3.5" />
                                                    {t.due_date ? t.due_date.slice(0, 10) : '-'}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        confirm('Hapus tugas ini?') &&
                                                        router.delete(`/tasks/${t.id}`, {
                                                            onSuccess: () => toast.success('Tugas berhasil dihapus.'),
                                                            onError: () => toast.error('Gagal menghapus tugas.'),
                                                        })
                                                    }
                                                    className="text-zinc-400 hover:text-red-600"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                            <tr>
                                <th className="px-4 py-3">Judul Tugas</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Prioritas</th>
                                <th className="px-4 py-3">Due Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                            {tasks.map((t) => (
                                <tr key={t.id}>
                                    <td className="px-4 py-3 font-medium">{t.title}</td>
                                    <td className="px-4 py-3"><StatusBadge tone="purple">{t.category}</StatusBadge></td>
                                    <td className="px-4 py-3"><StatusBadge tone={t.status === 'done' ? 'green' : 'amber'}>{statuses[t.status]}</StatusBadge></td>
                                    <td className="px-4 py-3"><StatusBadge tone={priorityTone(t.priority)}>{priorities[t.priority]}</StatusBadge></td>
                                    <td className="px-4 py-3">{t.due_date ? t.due_date.slice(0, 10) : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-[#111114]">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold">Buat Tugas Baru</h2>
                            <button type="button" onClick={() => setOpen(false)}><X className="size-5 text-zinc-500" /></button>
                        </div>
                        <form onSubmit={submit} className="space-y-3">
                            <input
                                required
                                placeholder="Judul Tugas"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                            />
                            <select
                                value={form.client_id}
                                onChange={(e) => setForm({ ...form, client_id: Number(e.target.value) })}
                                className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                            >
                                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <div className="grid grid-cols-2 gap-3">
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                    {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                                <select
                                    value={form.priority}
                                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                    {Object.entries(priorities).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <input
                                type="date"
                                value={form.due_date}
                                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                                className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                            />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-lg border border-zinc-200 px-4 text-sm">Batal</button>
                                <button type="submit" className="h-9 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
