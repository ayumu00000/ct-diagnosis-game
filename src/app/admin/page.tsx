'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Question } from '@/data/questions';
import { FileImage, Edit, Trash2, Plus } from 'lucide-react';

export default function AdminDashboard() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            const res = await fetch('/api/questions');
            const data = await res.json();
            setQuestions(data);
        } catch (error) {
            console.error('Failed to fetch questions:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('本当にこの問題を削除しますか？')) return;

        const updatedQuestions = questions.filter(q => q.id !== id);
        
        try {
            await fetch('/api/questions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedQuestions),
            });
            setQuestions(updatedQuestions);
        } catch (error) {
            console.error('Failed to delete question:', error);
            alert('削除に失敗しました');
        }
    };

    if (isLoading) {
        return <div className="p-8 text-slate-400">読み込み中...</div>;
    }

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">問題一覧</h2>
                    <p className="text-slate-400">登録されているCT画像と診断結果のリスト</p>
                </div>
                <Link 
                    href="/admin/edit/new" 
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-emerald-900/20"
                >
                    <Plus className="w-5 h-5" />
                    <span>新規登録</span>
                </Link>
            </div>

            {questions.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
                    <FileImage className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-slate-300 mb-2">まだ問題がありません</h3>
                    <p className="text-slate-500">最初のCTデータを登録してゲームを作りましょう。</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {questions.map((question, index) => (
                        <div key={question.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-center justify-between hover:border-slate-700 transition-colors">
                            <div className="flex items-start gap-6">
                                <div className="w-16 h-16 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 text-2xl font-bold text-slate-500">
                                    Q{index + 1}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-1">{question.correctAnswers?.join(', ')}</h3>
                                    <div className="flex gap-4 text-sm text-slate-400 mb-3">
                                        <span className="flex items-center gap-1">
                                            <FileImage className="w-4 h-4" />
                                            {question.sliceCount} スライス
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                            {question.dicomFolder}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 line-clamp-1">{question.explanation}</p>
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <Link 
                                    href={`/admin/edit/${question.id}`}
                                    className="p-3 bg-slate-800 hover:bg-cyan-900/50 text-cyan-400 hover:text-cyan-300 rounded-lg transition-colors"
                                    title="編集"
                                >
                                    <Edit className="w-5 h-5" />
                                </Link>
                                <button 
                                    onClick={() => handleDelete(question.id)}
                                    className="p-3 bg-slate-800 hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-lg transition-colors"
                                    title="削除"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
