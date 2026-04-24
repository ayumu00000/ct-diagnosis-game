'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/data/questions';
import { windowLevelPresets } from '@/lib/cornerstone-init';
import type { VolumeData } from '@/lib/volume-manager';

export type GameState = 'playing' | 'result' | 'finished';

export interface ZoomState {
    axi: number;
    sag: number;
    cor: number;
}

export interface PanState {
    axi: { x: number; y: number };
    sag: { x: number; y: number };
    cor: { x: number; y: number };
}

const DEFAULT_PAN: PanState = { axi: { x: 0, y: 0 }, sag: { x: 0, y: 0 }, cor: { x: 0, y: 0 } };

export function useGameState() {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<GameState>('playing');
    const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);

    const [windowCenter, setWindowCenter] = useState<number>(windowLevelPresets.Mediastinal.windowCenter);
    const [windowWidth, setWindowWidth] = useState<number>(windowLevelPresets.Mediastinal.windowWidth);
    const [showHint, setShowHint] = useState(false);
    const [zoom, setZoom] = useState<ZoomState>({ axi: 1, sag: 1, cor: 1 });
    const [pan, setPan] = useState<PanState>({ ...DEFAULT_PAN });

    // Shared volume data between all 3 viewers
    const [sharedVolume, setSharedVolume] = useState<VolumeData | null>(null);

    const [questionsList, setQuestionsList] = useState<Question[]>([]);
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await fetch('/api/questions');
                const data = await response.json();
                setQuestionsList(data);
                setIsLoadingQuestions(false);
            } catch (error) {
                console.error('Failed to fetch questions:', error);
                setIsLoadingQuestions(false);
            }
        };
        fetchQuestions();
    }, []);

    const currentQuestion = questionsList[currentQuestionIndex];

    const handleAnswerToggle = (answer: string) => {
        if (gameState !== 'playing') return;
        
        setSelectedAnswers(prev => {
            if (prev.includes(answer)) {
                return prev.filter(a => a !== answer);
            } else {
                return [...prev, answer];
            }
        });
    };

    const submitAnswer = () => {
        if (gameState !== 'playing' || selectedAnswers.length === 0) return;
        
        // 正解の配列と選択された配列が完全に一致するかチェックする
        const correct = currentQuestion.correctAnswers;
        const isCorrect = 
            correct.length === selectedAnswers.length &&
            correct.every(a => selectedAnswers.includes(a));

        if (isCorrect) {
            setScore(prev => prev + 100);
        }
        setGameState('result');
    };

    const handleNext = () => {
        if (currentQuestionIndex < questionsList.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setGameState('playing');
            setSelectedAnswers([]);
            setShowHint(false);
            setWindowCenter(windowLevelPresets.Mediastinal.windowCenter);
            setWindowWidth(windowLevelPresets.Mediastinal.windowWidth);
            setSharedVolume(null);
            setZoom({ axi: 1, sag: 1, cor: 1 });
            setPan({ ...DEFAULT_PAN });
        } else {
            setGameState('finished');
            saveScore();
        }
    };

    const saveScore = () => {
        const history = JSON.parse(localStorage.getItem('ct_game_history') || '[]');
        history.push({
            name: 'Guest',
            score: score,
            date: new Date().toISOString()
        });
        localStorage.setItem('ct_game_history', JSON.stringify(history));
    };

    const handleRetry = () => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setGameState('playing');
        setSelectedAnswers([]);
        setShowHint(false);
        setSharedVolume(null);
        setZoom({ axi: 1, sag: 1, cor: 1 });
        setPan({ ...DEFAULT_PAN });
    };

    const applyPreset = (presetName: keyof typeof windowLevelPresets) => {
        const preset = windowLevelPresets[presetName];
        setWindowCenter(preset.windowCenter);
        setWindowWidth(preset.windowWidth);
    };

    const handleWindowChange = (wl: number, ww: number) => {
        setWindowCenter(wl);
        setWindowWidth(ww);
    };

    const handleVolumeLoaded = (volume: VolumeData) => {
        setSharedVolume(volume);
    };

    const setZoomForPlane = (plane: 'axi' | 'sag' | 'cor', value: number) => {
        setZoom(prev => ({ ...prev, [plane]: value }));
    };

    const setPanForPlane = (plane: 'axi' | 'sag' | 'cor', x: number, y: number) => {
        setPan(prev => ({ ...prev, [plane]: { x, y } }));
    };

    return {
        // State
        currentQuestionIndex,
        currentQuestion,
        score,
        gameState,
        selectedAnswers,
        windowCenter,
        windowWidth,
        showHint,
        zoom,
        pan,
        sharedVolume,
        totalQuestions: questionsList.length,
        isLoadingQuestions,

        // Actions
        handleAnswerToggle,
        submitAnswer,
        handleNext,
        handleRetry,
        applyPreset,
        handleWindowChange,
        handleVolumeLoaded,
        setWindowCenter,
        setWindowWidth,
        setShowHint,
        setZoomForPlane,
        setPanForPlane,
    };
}
