'use client';

import React from 'react';
import type { Question } from '@/data/questions';
import type { GameState } from '@/hooks/useGameState';

interface InfoPanelProps {
    gameState: 'playing' | 'result' | 'finished';
    currentQuestion: Question | null;
    selectedAnswers: string[];
    score: number;
    totalQuestions: number;
    onNext: () => void;
    onRetry: () => void;
}

export default function InfoPanel({
    gameState,
    currentQuestion,
    selectedAnswers,
    score,
    totalQuestions,
    onNext,
    onRetry
}: InfoPanelProps) {
    if (gameState === 'playing') return null;

    if (gameState === 'finished') {
        return (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
                <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 shadow-2xl max-w-md w-full text-center">
                    <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-6" />
                    <h2 className="text-3xl font-bold text-white mb-2">Game Clear!</h2>
                    <p className="text-slate-400 mb-8">すべての問題が終了しました</p>
                    
                    <div className="bg-slate-800/50 rounded-xl p-6 mb-8 border border-slate-700/50">
                        <p className="text-sm text-slate-400 mb-1">最終スコア</p>
                        <div className="text-5xl font-black text-emerald-400">
                            {score} <span className="text-xl text-slate-500">pt</span>
                        </div>
                    </div>

                    <button
                        onClick={onRetry}
                        className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold shadow-lg transition-colors flex items-center justify-center gap-2"
                    >
                        <ArrowRight size={20} />
                        最初からやり直す
                    </button>
                </div>
            </div>
        );
    }

    if (!currentQuestion) return null;

    const correct = currentQuestion.correctAnswers;
    const isCorrect = correct.length === selectedAnswers.length && correct.every(a => selectedAnswers.includes(a));

    return (
        <div className="relative bg-slate-950 flex items-center justify-center p-4 overflow-hidden">
            {gameState === 'result' ? (
                <div className="w-full space-y-4">
                    <div className="flex justify-center">
                        {isCorrect ? (
                            <div className="px-6 py-2.5 bg-green-500 text-white text-xl font-bold rounded-full shadow-xl">
                                ✅ Correct! +100pts
                            </div>
                        ) : (
                            <div className="px-6 py-2.5 bg-red-500 text-white text-xl font-bold rounded-full shadow-xl">
                                ❌ Incorrect
                            </div>
                        )}
                    </div>
                    <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-5">
                        <div className="text-sm text-slate-400 mb-4">
                            <div>Your Answer: {selectedAnswers.sort().join(', ')}</div>
                            <div>Correct Answer: {correct.sort().join(', ')}</div>
                        </div>
                        <h4 className="text-xl font-bold text-cyan-400 mb-2">Explanation</h4>
                        <p className="text-base text-slate-300 leading-relaxed">{currentQuestion.explanation}</p>
                    </div>
                </div>
            ) : (
                <div className="text-center space-y-3">
                    <div className="text-7xl font-mono font-bold text-cyan-500">{score}</div>
                    <div className="text-base text-slate-500 uppercase tracking-wider">Current Score</div>
                    <div className="text-sm text-slate-600 mt-4 space-y-1">
                        <div>🖱️ ホイール: スライス移動</div>
                        <div>🎚️ スライダー: WL/WW調整</div>
                    </div>
                </div>
            )}
        </div>
    );
}
