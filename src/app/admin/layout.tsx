import React from 'react';
import Link from 'next/link';
import { Database, PlusCircle, Gamepad2 } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen bg-slate-950 text-slate-200 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-cyan-400 tracking-wider">CT Admin</h1>
                    <p className="text-xs text-slate-400 mt-1">Diagnosis Game Manager</p>
                </div>
                
                <nav className="flex-1 p-4 space-y-2">
                    <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors text-slate-300 hover:text-white">
                        <Database className="w-5 h-5 text-cyan-500" />
                        <span>問題一覧</span>
                    </Link>
                    <Link href="/admin/edit/new" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors text-slate-300 hover:text-white">
                        <PlusCircle className="w-5 h-5 text-emerald-500" />
                        <span>新規作成</span>
                    </Link>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <Link href="/game" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-slate-200">
                        <Gamepad2 className="w-5 h-5 text-purple-400" />
                        <span>ゲームをプレイ</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
