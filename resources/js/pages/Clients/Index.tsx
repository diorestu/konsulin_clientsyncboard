import { Head, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { DataTable, type PaginatedData } from '@/components/DataTable';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/components/Toast';

interface Client {
    id: number;
    name: string;
    entity_type: string;
    npwp: string | null;
    tax_status: string;
    pic_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    assigned_staff_id: number | null;
    is_active: boolean;
    active_services: string | null;
}

interface Props {
    clients: PaginatedData<Client>;
    staffList: { id: number; name: string }[];
    filters: { search: string; tax_status: string; per_page: number };
}

export default function ClientsIndex({ clients, staffList, filters }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Client | null>(null);
    const [form, setForm] = useState({
        name: '',
        entity_type: 'badan',
        npwp: '',
        tax_status: 'pkp',
        pic_name: '',
        email: '',
        phone: '',
        address: '',
        assigned_staff_id: '' as string | number,
        is_active: true,
    });

    const navigate = (params: Record<string, string | number | undefined>) => {
        router.get('/clients', { ...filters, ...params }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        setForm({
            name: '',
            entity_type: 'badan',
            npwp: '',
            tax_status: 'pkp',
            pic_name: '',
            email: '',
            phone: '',
            address: '',
            assigned_staff_id: staffList[0]?.id ?? '',
            is_active: true,
        });
        setOpen(true);
    };

    const openEdit = (c: Client) => {
        setEditing(c);
        setForm({
            name: c.name,
            entity_type: c.entity_type,
            npwp: c.npwp ?? '',
            tax_status: c.tax_status,
            pic_name: c.pic_name ?? '',
            email: c.email ?? '',
            phone: c.phone ?? '',
            address: c.address ?? '',
            assigned_staff_id: c.assigned_staff_id ?? '',
            is_active: c.is_active,
        });
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...form,
            assigned_staff_id: form.assigned_staff_id ? Number(form.assigned_staff_id) : null,
        };
        if (editing) {
            router.put(`/clients/${editing.id}`, payload, {
                onSuccess: () => {
                    setOpen(false);
                    toast.success('Data klien berhasil diperbarui.');
                },
                onError: () => toast.error('Gagal memperbarui data klien.'),
            });
        } else {
            router.post('/clients', payload, {
                onSuccess: () => {
                    setOpen(false);
                    toast.success('Klien baru berhasil ditambahkan.');
                },
                onError: () => toast.error('Gagal menambahkan klien.'),
            });
        }
    };

    return (
        <AppLayout
            title="Master Klien"
            subtitle="CRUD data perusahaan/OP, NPWP, status PKP, dan penanggung jawab"
            actions={
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]"
                >
                    <Plus className="size-4" />
                    Tambah Klien
                </button>
            }
        >
            <Head title="Master Klien - Client Sync Board" />

            <DataTable
                searchPlaceholder="Cari nama klien, NPWP, atau PIC..."
                initialSearch={filters.search}
                perPage={filters.per_page}
                total={clients.total}
                currentPage={clients.current_page}
                lastPage={clients.last_page}
                onSearch={(v) => navigate({ search: v, page: 1 })}
                onPerPageChange={(v) => navigate({ per_page: v, page: 1 })}
                onPageChange={(p) => navigate({ page: p })}
                toolbarExtra={
                    <select
                        value={filters.tax_status}
                        onChange={(e) => navigate({ tax_status: e.target.value, page: 1 })}
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <option value="">Semua Status</option>
                        <option value="pkp">PKP</option>
                        <option value="non_pkp">Non-PKP</option>
                    </select>
                }
            >
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                        <tr>
                            <th className="px-4 py-3">Nama Klien</th>
                            <th className="px-4 py-3">Layanan Aktif</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">PIC & Kontak</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {clients.data.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                                    Belum ada data klien.
                                </td>
                            </tr>
                        ) : (
                            clients.data.map((c) => (
                                <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                                    <td className="px-4 py-3">
                                        <div className="font-medium">{c.name}</div>
                                        <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                                            <span className="uppercase">{c.entity_type}</span>
                                            <span>&bull;</span>
                                            <span className="font-mono">{c.npwp ?? '-'}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        {c.active_services ? (
                                            <div className="flex flex-wrap gap-1">
                                                {c.active_services.split(', ').map((svc) => (
                                                    <StatusBadge key={svc} tone="purple">
                                                        {svc}
                                                    </StatusBadge>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-zinc-400">Belum ada</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge tone={c.tax_status === 'pkp' ? 'purple' : 'gray'}>
                                            {c.tax_status === 'pkp' ? 'PKP' : 'Non-PKP'}
                                        </StatusBadge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>{c.pic_name ?? '-'}</div>
                                        <div className="text-xs text-zinc-500">{c.phone ?? c.email ?? '-'}</div>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button type="button" onClick={() => openEdit(c)} className="rounded p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                            <Pencil className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                confirm(`Hapus klien "${c.name}"?`) &&
                                                router.delete(`/clients/${c.id}`, {
                                                    onSuccess: () => toast.success('Data klien berhasil dihapus.'),
                                                    onError: () => toast.error('Gagal menghapus data klien.'),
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
                            <h2 className="text-lg font-bold">{editing ? 'Edit Klien' : 'Tambah Klien Baru'}</h2>
                            <button type="button" onClick={() => setOpen(false)}>
                                <X className="size-5 text-zinc-500" />
                            </button>
                        </div>
                        <form onSubmit={submit} className="space-y-3">
                            <input
                                required
                                placeholder="Nama Perusahaan / OP"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <select
                                    value={form.entity_type}
                                    onChange={(e) => setForm({ ...form, entity_type: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                    <option value="badan">Badan Usaha</option>
                                    <option value="op">Orang Pribadi</option>
                                </select>
                                <select
                                    value={form.tax_status}
                                    onChange={(e) => setForm({ ...form, tax_status: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                    <option value="pkp">PKP</option>
                                    <option value="non_pkp">Non-PKP</option>
                                </select>
                                <input
                                    placeholder="NPWP"
                                    value={form.npwp}
                                    onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                />
                                <input
                                    placeholder="PIC Klien"
                                    value={form.pic_name}
                                    onChange={(e) => setForm({ ...form, pic_name: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                />
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                />
                                <input
                                    placeholder="Telepon"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                />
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
