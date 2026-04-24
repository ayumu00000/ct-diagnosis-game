'use client';

import React, { useEffect, useState } from 'react';
import { Trophy, Clock, User, RotateCcw, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';

type ScoreEntry = {
    name: string;
    score: number;
    date: string;
};

interface RankingBoardProps {
    currentScore?: number;
    onRetry?: () => void;
}

export default function RankingBoard({ currentScore, onRetry }: RankingBoardProps) {
    const [rankings, setRankings] = useState<ScoreEntry[]>([]);
    const router = useRouter();

    useEffect(() => {
        // Load scores
        const history = JSON.parse(localStorage.getItem('ct_game_history') || '[]');
        // Sort by score desc
        const sorted = history.sort((a: ScoreEntry, b: ScoreEntry) => b.score - a.score).slice(0, 10);
        setRankings(sorted);
    }, [currentScore]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl transform transition-all animate-scale-up">

                {/* Header */}
                <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 p-6 text-center border-b border-slate-700 relative overflow-hidden">
                    <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                    <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-2 animate-bounce" />
                    <h2 className="text-2xl font-bold text-white mb-1">Result & Ranking</h2>
                    {currentScore !== undefined && (
                        <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300 mt-2">
                            SCORE: {currentScore}
                        </div>
                    )}
                </div>

                {/* List */}
                <div className="p-6 max-h-[50vh] overflow-y-auto">
                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 tracking-wider">Top Diagnosticians</h3>
                    <div className="space-y-2">
                        {rankings.map((entry, idx) => {
                            const isCurrent = currentScore !== undefined && entry.score === currentScore && new Date(entry.date).getTime() > Date.now() - 5000; // Rough check for "just now"
                            // Actually, checking strict equality on score might highlight old same scores. 
                            // Better to just highlight if it's the exact object, but we don't have IDs. 
                            // For simple local prototype, just highlighting the score is fine, or we can skip highlighting for now.

                            const rankColor = idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-amber-600' : 'text-slate-500';

                            return (
                                <div key={idx} className={`flex items-center justify-between p-3 rounded-lg ${idx < 3 ? 'bg-slate-800/50' : 'bg-transparent'} border border-transparent hover:border-slate-700 transition-colors`}>
                                    <div className="flex items-center space-x-3">
                                        <span className={`font-mono font-bold w-6 text-center ${rankColor}`}>#{idx + 1}</span>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-200 flex items-center">
                                                <User className="w-3 h-3 mr-1 opacity-50" /> {entry.name}
                                            </span>
                                            <span className="text-xs text-slate-500 flex items-center">
                                                <Clock className="w-3 h-3 mr-1 opacity-50" /> {new Date(entry.date).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <span className="font-mono font-bold text-cyan-400">{entry.score} pts</span>
                                </div>
                            );
                        })}

                        {rankings.length === 0 && (
                            <div className="text-center text-slate-500 py-4">No records yet. Be the first!</div>
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex space-x-3">
                    <button
                        onClick={() => router.push('/')}
                        className="flex-1 flex items-center justify-center py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors font-bold"
                    >
                        <Home className="w-4 h-4 mr-2" /> Top
                    </button>

                    {onRetry && (
                        <button
                            onClick={onRetry}
                            className="flex-1 flex items-center justify-center py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white transition-all font-bold shadow-lg"
                        >
                            <RotateCcw className="w-4 h-4 mr-2" /> Retry
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
