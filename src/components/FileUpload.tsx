"use client";
import { useRef, useState } from "react";
import Papa from 'papaparse';
type Props = {
    onData: (rows: any[], fileName: string) => void;
};

export default function FileUpload({ onData }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    function handleFile(file: File) {
        const ext = file.name.split(".").pop()?.toLowerCase();
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (ext === "json") {
                try {
                    const json = JSON.parse(text);
                    const rows = Array.isArray(json) ? json : [json];
                    onData(rows, file.name);
                } catch {
                    alert("Неверный JSON формат");
                }
            } else {
                const result = Papa.parse(text, { header: true, skipEmptyLines: true });
                onData(result.data as any[], file.name);
            }
        };
        reader.readAsText(file);
    }

    return (
        <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files[0];
                if (file) handleFile(file);
            }}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${dragging
                ? "border-purple-500 bg-purple-950/20"
                : "border-zinc-700 hover:border-zinc-500"
                }`}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".csv,.json"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                }}
            />
            <p className="text-zinc-400 text-sm">
                Перетащи сюда <span className="text-white font-medium">CSV или JSON</span> файл
            </p>
            <p className="text-zinc-600 text-xs mt-1">или кликни чтобы выбрать</p>
        </div>
    );
}