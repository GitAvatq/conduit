"use client";
import ChatInput from "@/src/components/ChatInput";
import ResultCard from "@/src/components/ResultCard";
import { useState, useEffect } from "react";

export type QueryResult = {
  answer: string;
  explanation: string;
  action: string;
  confidence: number;
};
postgresql://postgres:qMWudAw27D9NljGu@db.ctxaofgvpokdnmcrxnnu.supabase.co:5432/postgres
type Source =
  | { type: "none" }
  | { type: "file"; data: any[]; name: string }
  | { type: "database"; connectionString: string; tables: string[] };

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [source, setSource] = useState<Source>({ type: "none" });
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [history, setHistory] = useState<{ question: string; result: QueryResult }[]>([]);
  const [connString, setConnString] = useState("");
  const [activeTab, setActiveTab] = useState<"file" | "database">("database");

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  // Подключение к БД
  async function handleConnect() {
    if (!connString.trim()) return;
    setConnecting(true);
    try {
      const res = await fetch("/api/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionString: connString }),
      });
      const json = await res.json();
      if (json.connected) {
        setSource({ type: "database", connectionString: connString, tables: json.tables });
      } else {
        alert("Не удалось подключиться: " + json.error);
      }
    } catch (err) {
      alert("Ошибка подключения");
    } finally {
      setConnecting(false);
    }
  }

  // Загрузка файла
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const ext = file.name.split(".").pop()?.toLowerCase();
      const data = ext === "json" ? JSON.parse(text) : text.split("\n");
      setSource({ type: "file", data, name: file.name });
    };
    reader.readAsText(file);
  }

  async function handleQuery(question: string) {
    if (source.type === "none") return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(
        source.type === "database" ? "/api/db-query" : "/api/query",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            source.type === "database"
              ? { question, connectionString: source.connectionString }
              : { question, data: source.data }
          ),
        }
      );
      const json = await res.json();
      const normalized = {
        answer: json.answer ?? "Нет ответа",
        explanation: json.explanation ?? "—",
        action: json.action ?? "—",
        confidence: json.confidence ?? 0.9,
      };
      setResult(normalized);
      setHistory((h) => [{ question, result: normalized }, ...h]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Conduit</h1>
        <p className="text-zinc-400 text-sm mt-1">AI Gateway for legacy data systems</p>
      </div>

      {/* Source Selection */}
      {source.type === "none" && (
        <div className="space-y-4">
          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("database")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === "database"
                  ? "bg-purple-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              🗄️ База данных
            </button>
            <button
              onClick={() => setActiveTab("file")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === "file"
                  ? "bg-purple-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              📁 Файл
            </button>
          </div>

          {/* Database Connection */}
          {activeTab === "database" && (
            <div className="border border-zinc-700 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-white font-medium mb-1">Подключи свою базу данных</p>
                <p className="text-zinc-400 text-sm">
                  PostgreSQL, MySQL, или любая SQL база
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-zinc-400 text-xs">Connection String</label>
                <input
                  type="password"
                  value={connString}
                  onChange={(e) => setConnString(e.target.value)}
                  placeholder="postgresql://user:pass@host:5432/database"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              {/* Quick presets */}
              <div>
                <p className="text-zinc-500 text-xs mb-2">Быстрое подключение:</p>
                <div className="flex gap-2 flex-wrap">
                  {["PostgreSQL", "Supabase", "MySQL"].map((db) => (
                    <span
                      key={db}
                      className="px-2 py-1 bg-zinc-800 rounded text-xs text-zinc-400 border border-zinc-700"
                    >
                      {db}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={handleConnect}
                disabled={connecting || !connString.trim()}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white py-3 rounded-lg text-sm font-medium transition-colors"
              >
                {connecting ? "Подключаемся..." : "Подключить →"}
              </button>
            </div>
          )}

          {/* File Upload */}
          {activeTab === "file" && (
            <label className="block border-2 border-dashed border-zinc-700 hover:border-zinc-500 rounded-xl p-8 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept=".csv,.json"
                className="hidden"
                onChange={handleFile}
              />
              <p className="text-zinc-400 text-sm">
                Перетащи <span className="text-white font-medium">CSV или JSON</span>
              </p>
              <p className="text-zinc-600 text-xs mt-1">или кликни чтобы выбрать</p>
            </label>
          )}
        </div>
      )}

      {/* Connected State */}
      {source.type !== "none" && (
        <div className="space-y-4">
          {/* Connection Badge */}
          <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span className="text-sm text-emerald-400 font-medium">
                {source.type === "database" ? "База данных подключена" : source.name}
              </span>
              {source.type === "database" && (
                <span className="text-zinc-500 text-xs">
                  {source.tables.length} таблиц
                </span>
              )}
            </div>
            <button
              onClick={() => { setSource({ type: "none" }); setResult(null); setHistory([]); }}
              className="text-zinc-500 hover:text-white text-xs transition-colors"
            >
              Отключить
            </button>
          </div>

          {/* Tables list */}
          {source.type === "database" && source.tables.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {source.tables.map((t) => (
                <span key={t} className="px-2 py-1 bg-zinc-800 rounded text-xs text-zinc-400 border border-zinc-700">
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Chat */}
          <ChatInput onSubmit={handleQuery} loading={loading} disabled={false} />

          {result && <ResultCard result={result} />}

          {history.length > 1 && (
            <div className="mt-4">
              <p className="text-zinc-500 text-xs mb-3">История</p>
              <div className="space-y-2">
                {history.slice(1).map((h, i) => (
                  <div key={i} className="border border-zinc-800 rounded-lg p-3">
                    <p className="text-zinc-400 text-sm">"{h.question}"</p>
                    <p className="text-white text-sm mt-1">{h.result.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}