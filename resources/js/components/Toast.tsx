import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

type ToastType = 'success' | 'error';

interface ToastItem {
    id: number;
    type: ToastType;
    message: string;
}

type Listener = (items: ToastItem[]) => void;

let nextId = 1;
let items: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
    for (const listener of listeners) {
        listener([...items]);
    }
}

function push(type: ToastType, message: string) {
    const id = nextId++;
    items = [...items, { id, type, message }];
    emit();
    window.setTimeout(() => dismiss(id), 3500);
}

function dismiss(id: number) {
    items = items.filter((item) => item.id !== id);
    emit();
}

export const toast = {
    success: (message: string) => push('success', message),
    error: (message: string) => push('error', message),
};

export function Toaster() {
    const [toasts, setToasts] = useState<ToastItem[]>(items);

    useEffect(() => {
        listeners.add(setToasts);
        return () => {
            listeners.delete(setToasts);
        };
    }, []);

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur transition ${
                        t.type === 'success'
                            ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/95 dark:text-emerald-200'
                            : 'border-red-200 bg-red-50/95 text-red-900 dark:border-red-800 dark:bg-red-950/95 dark:text-red-200'
                    }`}
                >
                    {t.type === 'success' ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-red-600 dark:text-red-400" />
                    )}
                    <span className="flex-1 font-medium">{t.message}</span>
                    <button
                        type="button"
                        onClick={() => dismiss(t.id)}
                        className="rounded p-0.5 opacity-70 hover:opacity-100"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            ))}
        </div>
    );
}
