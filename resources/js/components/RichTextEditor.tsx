import { Bold, Italic, List, ListOrdered, RemoveFormatting, Underline } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function RichTextEditor({
    value,
    onChange,
    placeholder = 'Tulis deskripsi...',
}: {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
}) {
    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || '';
        }
    }, [value]);

    const exec = (command: string) => {
        editorRef.current?.focus();
        document.execCommand(command, false);
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    return (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white focus-within:border-[#4C1D95] focus-within:ring-2 focus-within:ring-[#4C1D95]/20 dark:border-zinc-700 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center gap-1 border-b border-zinc-200 bg-zinc-50 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-800/60">
                <button
                    type="button"
                    onClick={() => exec('bold')}
                    title="Bold"
                    className="rounded p-1.5 text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                    <Bold className="size-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => exec('italic')}
                    title="Italic"
                    className="rounded p-1.5 text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                    <Italic className="size-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => exec('underline')}
                    title="Underline"
                    className="rounded p-1.5 text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                    <Underline className="size-3.5" />
                </button>
                <div className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-600" />
                <button
                    type="button"
                    onClick={() => exec('insertUnorderedList')}
                    title="Bullet List"
                    className="rounded p-1.5 text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                    <List className="size-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => exec('insertOrderedList')}
                    title="Numbered List"
                    className="rounded p-1.5 text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                    <ListOrdered className="size-3.5" />
                </button>
                <div className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-600" />
                <button
                    type="button"
                    onClick={() => exec('removeFormat')}
                    title="Hapus Format"
                    className="rounded p-1.5 text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                    <RemoveFormatting className="size-3.5" />
                </button>
            </div>
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                data-placeholder={placeholder}
                onInput={() => {
                    if (editorRef.current) {
                        onChange(editorRef.current.innerHTML);
                    }
                }}
                className="min-h-24 w-full px-3 py-2 text-sm text-zinc-900 outline-none empty:before:pointer-events-none empty:before:text-zinc-400 empty:before:content-[attr(data-placeholder)] dark:text-zinc-100 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
            />
        </div>
    );
}
