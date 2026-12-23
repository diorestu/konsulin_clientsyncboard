import { Head, router } from '@inertiajs/react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Login({ error }: { error?: string }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [processing, setProcessing] = useState(false);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post(
            '/login',
            { email, password, remember },
            { onFinish: () => setProcessing(false) },
        );
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center bg-[#f8f7fc] px-4 py-12 dark:bg-[#09090b]">
            <Head title="Login - Client Sync Board" />
            <div className="fixed top-4 right-4">
                <ThemeToggle />
            </div>

            <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
                <div className="mb-8 flex flex-col items-center text-center">
                    <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-[#4C1D95] text-white shadow-sm">
                        <ShieldCheck className="size-7" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-[#3B0764] dark:text-violet-300">
                        Client Sync Board
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500">
                        Masuk ke platform manajemen pajak & akuntansi
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                        {error}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="email"
                                required
                                autoFocus
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@syncboard.id"
                                className="h-10 w-full rounded-lg border border-zinc-200 bg-white pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#4C1D95] focus:ring-2 focus:ring-[#4C1D95]/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="h-10 w-full rounded-lg border border-zinc-200 bg-white pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#4C1D95] focus:ring-2 focus:ring-[#4C1D95]/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                            />
                        </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className="rounded border-zinc-300 text-[#4C1D95] focus:ring-[#4C1D95]"
                        />
                        Ingat saya
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="h-10 w-full rounded-lg bg-[#4C1D95] text-sm font-semibold text-white shadow-xs transition hover:bg-[#5B21B6] disabled:opacity-60"
                    >
                        {processing ? 'Memproses...' : 'Masuk'}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-zinc-400">
                    Powered by Laravel Go
                </p>
            </div>
        </div>
    );
}
