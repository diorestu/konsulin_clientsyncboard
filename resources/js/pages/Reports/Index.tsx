import { Head, router } from '@inertiajs/react';
import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { DataTable, type PaginatedData } from '@/components/DataTable';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/components/Toast';

interface TaxReport {
    id: number;
    client_id: number;
    tax_type: string;
    tax_period_month: number;
    tax_period_year: number;
    payment_status: string;
    filing_status: string;
    ntpn: string | null;
    bpe_number: string | null;
}

interface Props {
    reports: PaginatedData<TaxReport>;
    clients: { id: number; name: string }[];
    filters: { search: string; year: number; filing_status: string; per_page: number };
}

export default function ReportsIndex({ reports, clients, filters }: Props) {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        client_id: clients[0]?.id ?? 0,
        tax_type: 'PPN',
        tax_period_month: new Date().getMonth() + 1,
        tax_period_year: filters.year,
        payment_status: 'belum_setor',
        filing_status: 'belum_lapor',
        ntpn: '',
        bpe_number: '',
    });

    const navigate = (params: Record<string, string | number>) => {
        router.get('/reports', { ...filters, ...params }, { preserveState: true, replace: true });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            '/reports',
            { ...form, client_id: Number(form.client_id) },
            {
                onSuccess: () => {
                    setOpen(false);
                    toast.success('Laporan pajak berhasil disimpan.');
                },
                onError: () => toast.error('Gagal menyimpan laporan pajak.'),
            },
        );
    };

    return (
        <AppLayout
            title="Laporan Pajak"
            subtitle="Riwayat pelaporan pajak, status setor/lapor, NTPN, dan nomor BPE"
            actions={
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4C1D95] px-4 text-sm font-medium text-white hover:bg-[#5B21B6]"
                >
                    <Plus className="size-4" /> Catat Laporan
                </button>
            }
        >
            <Head title="Laporan Pajak - Client Sync Board" />

            <DataTable
                searchPlaceholder="Cari jenis pajak, NTPN, atau BPE..."
                initialSearch={filters.search}
                perPage={filters.per_page}
                total={reports.total}
                currentPage={reports.current_page}
                lastPage={reports.last_page}
                onSearch={(v) => navigate({ search: v, page: 1 })}
                onPerPageChange={(v) => navigate({ per_page: v, page: 1 })}
                onPageChange={(p) => navigate({ page: p })}
                toolbarExtra={
                    <select
                        value={filters.filing_status}
                        onChange={(e) => navigate({ filing_status: e.target.value, page: 1 })}
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <option value="">Semua Status</option>
                        <option value="tepat_waktu">Tepat Waktu</option>
                        <option value="terlambat">Terlambat</option>
                        <option value="belum_lapor">Belum Lapor</option>
                    </select>
                }
            >
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                        <tr>
                            <th className="px-4 py-3">Jenis Pajak</th>
                            <th className="px-4 py-3">Masa / Tahun</th>
                            <th className="px-4 py-3">Status Setor</th>
                            <th className="px-4 py-3">Status Lapor</th>
                            <th className="px-4 py-3">NTPN / BPE</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {reports.data.map((r) => (
                            <tr key={r.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                                <td className="px-4 py-3"><StatusBadge tone="purple">{r.tax_type}</StatusBadge></td>
                                <td className="px-4 py-3">{String(r.tax_period_month).padStart(2, '0')} / {r.tax_period_year}</td>
                                <td className="px-4 py-3 capitalize">{r.payment_status.replace('_', ' ')}</td>
                                <td className="px-4 py-3">
                                    <StatusBadge tone={r.filing_status === 'tepat_waktu' ? 'green' : r.filing_status === 'terlambat' ? 'red' : 'amber'}>
                                        {r.filing_status.replace('_', ' ')}
                                    </StatusBadge>
                                </td>
                                <td className="px-4 py-3 font-mono text-xs">{r.ntpn ?? '-'} / {r.bpe_number ?? '-'}</td>
                                <td className="px-4 py-3 text-right">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            confirm('Hapus laporan ini?') &&
                                            router.delete(`/reports/${r.id}`, {
                                                onSuccess: () => toast.success('Laporan pajak berhasil dihapus.'),
                                                onError: () => toast.error('Gagal menghapus laporan pajak.'),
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
                            <h2 className="text-lg font-bold">Catat Laporan Pajak</h2>
                            <button type="button" onClick={() => setOpen(false)}><X className="size-5 text-zinc-500" /></button>
                        </div>
                        <form onSubmit={submit} className="space-y-3">
                            <select
                                value={form.client_id}
                                onChange={(e) => setForm({ ...form, client_id: Number(e.target.value) })}
                                className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                            >
                                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <div className="grid grid-cols-2 gap-3">
                                <select value={form.tax_type} onChange={(e) => setForm({ ...form, tax_type: e.target.value })} className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
                                    {['PPN', 'PPh 21', 'PPh 23', 'PPh 25', 'PPh Badan', 'SPT OP'].map((t) => <option key={t} value={t}>{t}</option>)}
                                </select>
                                <select value={form.filing_status} onChange={(e) => setForm({ ...form, filing_status: e.target.value })} className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
                                    <option value="belum_lapor">Belum Lapor</option>
                                    <option value="tepat_waktu">Tepat Waktu</option>
                                    <option value="terlambat">Terlambat</option>
                                </select>
                                <input placeholder="NTPN" value={form.ntpn} onChange={(e) => setForm({ ...form, ntpn: e.target.value })} className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
                                <input placeholder="No. BPE" value={form.bpe_number} onChange={(e) => setForm({ ...form, bpe_number: e.target.value })} className="h-9 rounded-lg border border-zinc-200 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
                            </div>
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
