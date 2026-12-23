import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { DataTable, type PaginatedData } from '@/components/DataTable';
import { RichTextEditor } from '@/components/RichTextEditor';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/components/Toast';

interface ServiceItem {
    id: number;
    code: string | null;
    name: string;
    category: string;
    description: string | null;
    base_price: number;
    is_active: boolean;
}

interface Props {
    services: PaginatedData<ServiceItem>;
    filters: { search: string; category: string; per_page: number };
}

const serviceCategories = ['Perpajakan', 'Pembukuan', 'Audit', 'Konsultasi', 'Legalitas'];

const formatIDR = (amount: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

const formatNumberID = (amount: number) =>
    amount > 0 ? new Intl.NumberFormat('id-ID').format(amount) : '';

export default function ServicesIndex({ services, filters }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<ServiceItem | null>(null);
    const [form, setForm] = useState({
        code: '',
        name: '',
        category: 'Perpajakan',
        description: '',
        base_price: 0,
        is_active: true,
    });

    const navigate = (params: Record<string, string | number | undefined>) => {
        router.get('/services', { ...filters, ...params }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        setForm({
            code: '',
            name: '',
            category: 'Perpajakan',
            description: '',
            base_price: 0,
            is_active: true,
        });
        setOpen(true);
    };

    const openEdit = (s: ServiceItem) => {
        setEditing(s);
        setForm({
            code: s.code ?? '',
            name: s.name,
            category: s.category,
            description: s.description ?? '',
            base_price: s.base_price,
            is_active: s.is_active,
        });
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...form,
            code: form.code.trim() || null,
            description: form.description.trim() || null,
            base_price: Number(form.base_price) || 0,
        };
        if (editing) {
            router.put(`/services/${editing.id}`, payload, {
                onSuccess: () => {
                    setOpen(false);
                    toast.success('Data layanan berhasil diperbarui.');
                },
                onError: () => toast.error('Gagal memperbarui data layanan.'),
            });
        } else {
            router.post('/services', payload, {
                onSuccess: () => {
                    setOpen(false);
                    toast.success('Layanan baru berhasil ditambahkan.');
                },
                onError: () => toast.error('Gagal menambahkan layanan.'),
            });
        }
    };

    return (
        <AppLayout
            title="Master Layanan"
            subtitle="Kelola katalog jasa akuntansi, perpajakan, audit, dan konsultasi"
            actions={
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]"
                >
                    <Plus className="size-4" />
                    Tambah Layanan
                </button>
            }
        >
            <Head title="Master Layanan - Client Sync Board" />

            <DataTable
                searchPlaceholder="Cari kode, nama layanan, atau deskripsi..."
                initialSearch={filters.search}
                perPage={filters.per_page}
                total={services.total}
                currentPage={services.current_page}
                lastPage={services.last_page}
                onSearch={(v) => navigate({ search: v, page: 1 })}
                onPerPageChange={(v) => navigate({ per_page: v, page: 1 })}
                onPageChange={(p) => navigate({ page: p })}
                toolbarExtra={
                    <select
                        value={filters.category}
                        onChange={(e) => navigate({ category: e.target.value, page: 1 })}
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <option value="">Semua Kategori</option>
                        {serviceCategories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                }
            >
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                        <tr>
                            <th className="px-4 py-3">Layanan</th>
                            <th className="px-4 py-3">Kategori</th>
                            <th className="px-4 py-3">Tarif Dasar</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {services.data.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                                    Belum ada data layanan.
                                </td>
                            </tr>
                        ) : (
                            services.data.map((s) => (
                                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                                    <td className="px-4 py-3">
                                        <div className="font-medium">{s.name}</div>
                                        <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                                            {s.code && <span className="font-mono">{s.code}</span>}
                                            {s.code && s.description && <span>&bull;</span>}
                                            {s.description && <span className="truncate max-w-xs">{s.description}</span>}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge tone="purple">{s.category}</StatusBadge>
                                    </td>
                                    <td className="px-4 py-3 font-medium">{formatIDR(s.base_price)}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge tone={s.is_active ? 'green' : 'gray'}>
                                            {s.is_active ? 'Aktif' : 'Nonaktif'}
                                        </StatusBadge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button type="button" onClick={() => openEdit(s)} className="rounded p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                            <Pencil className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                confirm(`Hapus layanan "${s.name}"?`) &&
                                                router.delete(`/services/${s.id}`, {
                                                    onSuccess: () => toast.success('Layanan berhasil dihapus.'),
                                                    onError: () => toast.error('Gagal menghapus layanan.'),
                                                })
                                            }
                                            className="ml-1 rounded p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </DataTable>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-[#111114]">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold">{editing ? 'Edit Layanan' : 'Tambah Layanan Baru'}</h2>
                            <button type="button" onClick={() => setOpen(false)}>
                                <X className="size-5 text-zinc-500" />
                            </button>
                        </div>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                <label className="text-sm font-medium text-zinc-700 sm:w-1/4 sm:shrink-0 dark:text-zinc-300">
                                    Kode
                                </label>
                                <input
                                    placeholder="mis. TAX-01"
                                    value={form.code}
                                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                                    className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm sm:w-3/4 dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                <label className="text-sm font-medium text-zinc-700 sm:w-1/4 sm:shrink-0 dark:text-zinc-300">
                                    Nama Layanan
                                </label>
                                <input
                                    required
                                    placeholder="Nama Layanan"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm sm:w-3/4 dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                <label className="text-sm font-medium text-zinc-700 sm:w-1/4 sm:shrink-0 dark:text-zinc-300">
                                    Kategori
                                </label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm sm:w-3/4 dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                    {serviceCategories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                <label className="text-sm font-medium text-zinc-700 sm:w-1/4 sm:shrink-0 dark:text-zinc-300">
                                    Tarif Dasar
                                </label>
                                <div className="relative w-full sm:w-3/4">
                                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-zinc-400">
                                        Rp
                                    </span>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="0"
                                        value={formatNumberID(form.base_price)}
                                        onChange={(e) => {
                                            const raw = e.target.value.replace(/\D/g, '');
                                            setForm({ ...form, base_price: raw ? Number(raw) : 0 });
                                        }}
                                        className="h-9 w-full rounded-lg border border-zinc-200 pr-3 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4">
                                <label className="pt-2 text-sm font-medium text-zinc-700 sm:w-1/4 sm:shrink-0 dark:text-zinc-300">
                                    Deskripsi
                                </label>
                                <div className="w-full sm:w-3/4">
                                    <RichTextEditor
                                        value={form.description}
                                        onChange={(html) => setForm({ ...form, description: html })}
                                        placeholder="Deskripsi singkat layanan..."
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                <span className="text-sm font-medium text-zinc-700 sm:w-1/4 sm:shrink-0 dark:text-zinc-300">
                                    Status
                                </span>
                                <label className="flex items-center gap-2 text-sm text-zinc-600 sm:w-3/4 dark:text-zinc-300">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                    />
                                    Layanan aktif
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-lg border border-zinc-200 px-4 text-sm">
                                    Batal
                                </button>
                                <button type="submit" className="h-9 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]">
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
