import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export function DataTable({
    searchPlaceholder = 'Cari data...',
    initialSearch = '',
    perPage,
    total,
    currentPage,
    lastPage,
    onSearch,
    onPerPageChange,
    onPageChange,
    toolbarExtra,
    children,
}: {
    searchPlaceholder?: string;
    initialSearch?: string;
    perPage: number;
    total: number;
    currentPage: number;
    lastPage: number;
    onSearch: (value: string) => void;
    onPerPageChange: (value: number) => void;
    onPageChange: (page: number) => void;
    toolbarExtra?: ReactNode;
    children: ReactNode;
}) {
    const [searchValue, setSearchValue] = useState(initialSearch);

    useEffect(() => {
        setSearchValue(initialSearch);
    }, [initialSearch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchValue !== initialSearch) {
                onSearch(searchValue);
            }
        }, 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchValue]);

    const pages: number[] = [];
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(lastPage, currentPage + 2); i++) {
        pages.push(i);
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
                        <input
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-9 w-full rounded-lg border border-zinc-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-[#4C1D95] focus:ring-2 focus:ring-[#4C1D95]/20 dark:border-zinc-700 dark:bg-zinc-900"
                        />
                    </div>
                    {toolbarExtra}
                </div>

                <div className="flex items-center gap-2 text-sm text-zinc-500">
                    <span>Tampilkan</span>
                    <select
                        value={perPage}
                        onChange={(e) => onPerPageChange(Number(e.target.value))}
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-900 outline-none focus:border-[#4C1D95] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                    </select>
                    <span>data</span>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-[#111114]">
                <div className="overflow-x-auto">{children}</div>
            </div>

            <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <p className="text-zinc-500">
                    Total <span className="font-semibold text-zinc-900 dark:text-zinc-100">{total}</span> data
                    &bull; Halaman {currentPage} dari {lastPage}
                </p>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => onPageChange(currentPage - 1)}
                        className="inline-flex h-8 items-center rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <ChevronLeft className="mr-1 size-3.5" />
                        Prev
                    </button>
                    {pages.map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onPageChange(p)}
                            className={`h-8 min-w-8 rounded-md px-2.5 text-xs font-medium transition ${
                                p === currentPage
                                    ? 'bg-[#4C1D95] text-white'
                                    : 'border border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                    <button
                        type="button"
                        disabled={currentPage >= lastPage}
                        onClick={() => onPageChange(currentPage + 1)}
                        className="inline-flex h-8 items-center rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        Next
                        <ChevronRight className="ml-1 size-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
