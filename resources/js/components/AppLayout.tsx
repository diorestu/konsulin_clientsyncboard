import { Link, usePage } from '@inertiajs/react';
import {
    Briefcase,
    Building2,
    CalendarDays,
    FileSpreadsheet,
    KanbanSquare,
    LayoutGrid,
    Menu,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/Toast';

const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
    { label: 'Master Klien', href: '/clients', icon: Building2 },
    { label: 'Master Layanan', href: '/services', icon: Briefcase },
    { label: 'Kanban Tugas', href: '/tasks', icon: KanbanSquare },
    { label: 'Kalender Pajak', href: '/calendar', icon: CalendarDays },
    { label: 'Laporan Pajak', href: '/reports', icon: FileSpreadsheet },
    { label: 'Manajemen User', href: '/users', icon: Users },
];

export default function AppLayout({
    title,
    subtitle,
    actions,
    children,
}: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const { url } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#f8f7fc] text-[#09090b] dark:bg-[#09090b] dark:text-[#fafafa]">
            <Toaster />
            {/* Mobile Backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-zinc-200 bg-white transition-transform lg:translate-x-0 dark:border-zinc-800 dark:bg-[#111114] ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-5 dark:border-zinc-800">
                    <Link href="/dashboard" className="flex items-center gap-2.5">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-[#4C1D95] text-white shadow-sm">
                            <ShieldCheck className="size-5" />
                        </div>
                        <div className="leading-tight">
                            <div className="text-sm font-bold text-[#3B0764] dark:text-violet-300">
                                Client Sync Board
                            </div>
                            <div className="text-[11px] text-zinc-500">Tax & Accounting</div>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1 text-zinc-500 lg:hidden"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 p-3">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = url.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-[#4C1D95] text-white shadow-xs'
                                        : 'text-zinc-700 hover:bg-violet-50 hover:text-[#4C1D95] dark:text-zinc-300 dark:hover:bg-violet-950/50 dark:hover:text-violet-200'
                                }`}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-zinc-200 p-4 text-xs text-zinc-500 dark:border-zinc-800">
                    Powered by Laravel Go
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur md:px-6 dark:border-zinc-800 dark:bg-[#09090b]/90">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-md border border-zinc-200 p-2 text-zinc-600 lg:hidden dark:border-zinc-700 dark:text-zinc-300"
                        >
                            <Menu className="size-4" />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight">{title}</h1>
                            {subtitle && <p className="hidden text-xs text-zinc-500 sm:block">{subtitle}</p>}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {actions}
                        <ThemeToggle />
                    </div>
                </header>

                <main className="p-4 md:p-6">{children}</main>
            </div>
        </div>
    );
}
