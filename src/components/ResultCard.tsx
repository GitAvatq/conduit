"use client"
import { QueryResult } from "@/app/page";

type Props = { result: QueryResult };

export default function ResultCard({ result }: Props) {
    console.log(result);

    return (
        <div className="space-y-3">
            {/* Main Answer */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                <p className="text-zinc-400 text-xs mb-2">Ответ</p>
                <p className="text-white text-base">{result.answer}</p>
            </div>

            {/* Intent Audit Trail — уникальная фича */}
            <div className="bg-zinc-900 border border-purple-900/50 rounded-xl p-5">
                <p className="text-purple-400 text-xs mb-3 font-medium">
                    ✦ Intent Audit Trail
                </p>
                <div className="space-y-2">
                    <div>
                        <p className="text-zinc-500 text-xs">Conduit понял так:</p>
                        <p className="text-zinc-200 text-sm mt-0.5">{result.explanation}</p>
                    </div>
                    <div>
                        <p className="text-zinc-500 text-xs mt-2">Выполнил:</p>
                        <p className="text-zinc-200 text-sm mt-0.5">{result.action}</p>
                    </div>
                    <div className="pt-2 border-t border-zinc-800">
                        <span className="text-emerald-400 text-xs font-medium">
                            Уверенность: {Math.round(result.confidence * 100)}%
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}