import { Head, router } from '@inertiajs/react';
import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { DataTable, type PaginatedData } from '@/components/DataTable';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/components/Toast';

interface UserRow {
    id: number;
    name: string;
    email: string;
    role: string;
    phone: string | null;
}

interface Props {
    users: PaginatedData<UserRow>;
    filters: { search: string; per_page: number };
}

export default function UsersIndex({ users, filters }: Props) {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        role: 'staff',
        phone: '',
        password: '',
    });

    const navigate = (params: Record<string, string | number>) => {
        router.get('/users', { ...filters, ...params }, { preserveState: true, replace: true });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/users', form, {
            onSuccess: () => {
                setOpen(false);
                toast.success('User baru berhasil ditambahkan.');
            },
            onError: () => toast.error('Gagal menambahkan user.'),
        });
    };

    return (
        <AppLayout
            title="Manajemen User"
            subtitle="Kelola akun Admin/Partner, Staf Akuntan, dan Klien"
            actions={
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]"
                >
                    <Plus className="size-4" /> Tambah User
                </button>
            }
        >
            <Head title="Manajemen User - Client Sync Board" />

            <DataTable
                searchPlaceholder="Cari nama, email, atau role..."
                initialSearch={filters.search}
                perPage={filters.per_page}
                total={users.total}
                currentPage={users.current_page}
                lastPage={users.last_page}
                onSearch={(v) => navigate({ search: v, page: 1 })}
                onPerPageChange={(v) => navigate({ per_page: v, page: 1 })}
                onPageChange={(p) => navigate({ page: p })}
            >
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                        <tr>
                            <th className="px-4 py-3">Nama</th>
                            <th className="px-4 py-3">Email</th>
                            <th className="px-4 py-3">Role</th>
                            <th className="px-4 py-3">Telepon</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {users.data.map((u) => (
                            <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                                <td className="px-4 py-3 font-medium">{u.name}</td>
                                <td className="px-4 py-3 text-zinc-500">{u.email}</td>
                                <td className="px-4 py-3">
                                    <StatusBadge tone={u.role === 'admin' ? 'purple' : u.role === 'staff' ? 'green' : 'gray'}>
                                        {u.role}
                                    </StatusBadge>
                                </td>
                                <td className="px-4 py-3">{u.phone ?? '-'}</td>
                                <td className="px-4 py-3 text-right">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            confirm(`Hapus user "${u.name}"?`) &&
                                            router.delete(`/users/${u.id}`, {
                                                onSuccess: () => toast.success('User berhasil dihapus.'),
                                                onError: () => toast.error('Gagal menghapus user.'),
                                            })
                                        }
                                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </DataTable>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-[#111114]">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold">Tambah User Baru</h2>
                            <button type="button" onClick={() => setOpen(false)}><X className="size-5 text-zinc-500" /></button>
                        </div>
                        <form onSubmit={submit} className="space-y-3">
                            <input required placeholder="Nama Lengkap" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
                            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
                            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
                                <option value="admin">Admin / Partner</option>
                                <option value="staff">Staf Akuntan</option>
                                <option value="client">Klien</option>
                            </select>
                            <input required type="password" placeholder="Password (min 8 karakter)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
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
