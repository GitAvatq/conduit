"use client";
import { useState } from "react";

type Props = {
    onSubmit: (question: string) => void;
    loading: boolean;
    disabled: boolean;
};

export default function ChatInput({ onSubmit, loading, disabled }: Props) {
    const [value, setValue] = useState("");

    function submit() {
        if (!value.trim() || loading || disabled) return;
        onSubmit(value.trim());
        setValue("");
    }

    return (
        <div className="flex gap-2">
            <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder={disabled ? "Сначала загрузи файл..." : "Задай вопрос по данным..."}
                disabled={disabled || loading}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 disabled:opacity-40"
            />
            <button
                onClick={submit}
                disabled={disabled || loading || !value.trim()}
                className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white px-5 py-3 rounded-lg text-sm font-medium transition-colors"
            >
                {loading ? "..." : "→"}
            </button>
        </div>
    );
}