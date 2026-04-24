'use client';

import React from 'react';
import { ArrowLeft, CheckCircle, XCircle, ChevronRight, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import { windowLevelPresets } from '@/lib/cornerstone-init';
import type { Question } from '@/data/questions';
import type { GameState, ZoomState } from '@/hooks/useGameState';

interface GameSidebarProps {
    score: number;
    currentQuestionIndex: number;
    totalQuestions: number;
    currentQuestion: Question;
    gameState: 'playing' | 'result' | 'finished';
    selectedAnswers: string[];
    windowCenter: number;
    windowWidth: number;
    showHint: boolean;
    zoom: ZoomState;
    onAnswerToggle: (answer: string) => void;
    onSubmitAnswer: () => void;
    onNext: () => void;
    onApplyPreset: (name: keyof typeof windowLevelPresets) => void;
    onWindowCenterChange: (value: number) => void;
    onWindowWidthChange: (value: number) => void;
    onShowHintChange: (show: boolean) => void;
    onZoomChange: (plane: 'axi' | 'sag' | 'cor', value: number) => void;
}

export default function GameSidebar({
    score,
    currentQuestionIndex,
    totalQuestions,
    currentQuestion,
    gameState,
    selectedAnswers,
    windowCenter,
    windowWidth,
    showHint,
    zoom,
    onAnswerToggle,
    onSubmitAnswer,
    onNext,
    onApplyPreset,
    onWindowCenterChange,
    onWindowWidthChange,
    onShowHintChange,
    onZoomChange,
}: GameSidebarProps) {
    return (
        <div className="w-96 flex flex-col border-r border-slate-800 bg-slate-900/50 backdrop-blur-sm z-10 shrink-0">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft size={24} />
                </Link>
                <div className="font-mono font-bold text-cyan-400 text-xl">
                    SCORE: {score}
                </div>
            </div>

            <div className="px-5 py-4 flex-1 overflow-y-auto space-y-5">
                {/* Question */}
                <div>
                    <h2 className="text-base font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Q {currentQuestionIndex + 1} / {totalQuestions}
                    </h2>
                    <h3 className="text-xl font-bold text-white mb-4">What allows the diagnosis?</h3>

                    <div className="space-y-3">
                        {currentQuestion.options.map((option, index) => {
                            const isSelected = selectedAnswers.includes(option);
                            const isResult = gameState === 'result';
                            const isCorrectAnswer = currentQuestion.correctAnswers.includes(option);
                            
                            let buttonClass = "w-full text-left px-4 py-3 rounded-lg border transition-all ";
                            
                            if (isResult) {
                                if (isCorrectAnswer && isSelected) {
                                    buttonClass += "bg-emerald-900/50 border-emerald-500 text-emerald-300"; // 正解を正しく選んだ
                                } else if (isCorrectAnswer && !isSelected) {
                                    buttonClass += "bg-emerald-900/20 border-emerald-500/50 text-emerald-400 border-dashed"; // 選ぶべきだった正解
                                } else if (!isCorrectAnswer && isSelected) {
                                    buttonClass += "bg-red-900/50 border-red-500 text-red-300"; // 間違って選んだ
                                } else {
                                    buttonClass += "bg-slate-800/50 border-slate-700 text-slate-500 opacity-50"; // 選ばなかったダミー
                                }
                            } else {
                                if (isSelected) {
                                    buttonClass += "bg-cyan-900 border-cyan-500 text-cyan-50 shadow-[0_0_10px_rgba(6,182,212,0.3)]";
                                } else {
                                    buttonClass += "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-slate-500";
                                }
                            }

                            return (
                                <button
                                    key={index}
                                    onClick={() => onAnswerToggle(option)}
                                    disabled={isResult}
                                    className={buttonClass}
                                >
                                    <div className="flex items-center">
                                        <span className="w-6 h-6 rounded flex items-center justify-center bg-black/20 text-xs mr-3 border border-white/10">
                                            {isSelected ? '✓' : ''}
                                        </span>
                                        {option}
                                    </div>
                                </button>
                            );
                        })}

                        {gameState === 'playing' && (
                            <button
                                onClick={onSubmitAnswer}
                                disabled={selectedAnswers.length === 0}
                                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg font-bold shadow-lg transition-all"
                            >
                                回答を確定する
                            </button>
                        )}
                    </div>
                </div>

                {/* Window Presets */}
                <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-800">
                    <div className="text-sm font-bold text-slate-500 uppercase mb-2.5">Window Preset</div>
                    <div className="grid grid-cols-4 gap-2">
                        {(['Mediastinal', 'Lung', 'Bone', 'Brain'] as const).map(name => (
                            <button
                                key={name}
                                onClick={() => onApplyPreset(name)}
                                className="py-2 text-sm font-bold rounded bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600 transition-colors"
                            >
                                {name === 'Lung' ? '🫁' : name === 'Mediastinal' ? '❤️' : name === 'Bone' ? '🦴' : '🧠'}
                                <span className="block">{name.slice(0, 4)}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* WL/WW Sliders */}
                <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-800 space-y-4">
                    <div>
                        <div className="flex justify-between text-sm text-slate-400 mb-1.5">
                            <span>WL</span><span className="font-mono">{windowCenter}</span>
                        </div>
                        <input type="range" min="-1000" max="1000" value={windowCenter}
                            onChange={(e) => onWindowCenterChange(Number(e.target.value))}
                            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
                    </div>
                    <div>
                        <div className="flex justify-between text-sm text-slate-400 mb-1.5">
                            <span>WW</span><span className="font-mono">{windowWidth}</span>
                        </div>
                        <input type="range" min="10" max="3000" value={windowWidth}
                            onChange={(e) => onWindowWidthChange(Number(e.target.value))}
                            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
                    </div>
                </div>

                {/* Zoom Sliders */}
                <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-800 space-y-4">
                    <div className="text-sm font-bold text-slate-500 uppercase mb-1">🔍 Zoom</div>
                    {([
                        { label: 'AXI', color: '#22d3ee', key: 'axi' as const },
                        { label: 'SAG', color: '#a78bfa', key: 'sag' as const },
                        { label: 'COR', color: '#34d399', key: 'cor' as const },
                    ]).map(({ label, color, key }) => (
                        <div key={label}>
                            <div className="flex justify-between text-sm text-slate-400 mb-1.5">
                                <span style={{ color }}>{label}</span>
                                <span className="font-mono">{zoom[key].toFixed(1)}x</span>
                            </div>
                            <input type="range" min="30" max="500" value={Math.round(zoom[key] * 100)}
                                onChange={(e) => onZoomChange(key, Number(e.target.value) / 100)}
                                className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
                        </div>
                    ))}
                </div>

                {/* Hint */}
                <button
                    onClick={() => onShowHintChange(!showHint)}
                    disabled={gameState !== 'playing'}
                    className="flex items-center text-base text-yellow-500 hover:text-yellow-400 transition-colors disabled:opacity-50"
                >
                    <HelpCircle size={20} className="mr-1" />
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
                {showHint && (
                    <div className="text-base text-yellow-200/80 bg-yellow-900/20 p-3 rounded border border-yellow-900/50">
                        {currentQuestion.hint}
                    </div>
                )}
            </div>

            {/* Next Button */}
            {gameState === 'result' && (
                <div className="p-3 border-t border-slate-800 bg-slate-900/80">
                    <button onClick={onNext}
                        className="w-full flex items-center justify-center py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold transition-all shadow-lg shadow-cyan-900/20">
                        Next <ChevronRight className="ml-1" size={16} />
                    </button>
                </div>
            )}
        </div>
    );
}
