'use client';

import React from 'react';
import DicomViewer from '@/components/DicomViewer';
import RankingBoard from '@/components/RankingBoard';
import GameSidebar from '@/components/GameSidebar';
import InfoPanel from '@/components/InfoPanel';
import { useGameState } from '@/hooks/useGameState';

export default function GamePage() {
    const game = useGameState();

    if (game.isLoadingQuestions || !game.currentQuestion) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-slate-950 text-slate-200">
                <div className="text-xl animate-pulse">データを読み込み中...</div>
            </div>
        );
    }

    if (game.gameState === 'finished') {
        return <RankingBoard currentScore={game.score} onRetry={game.handleRetry} />;
    }

    return (
        <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden">
            {/* Left Sidebar */}
            <GameSidebar
                score={game.score}
                currentQuestionIndex={game.currentQuestionIndex}
                totalQuestions={game.totalQuestions}
                currentQuestion={game.currentQuestion}
                gameState={game.gameState}
                selectedAnswers={game.selectedAnswers}
                windowCenter={game.windowCenter}
                windowWidth={game.windowWidth}
                showHint={game.showHint}
                zoom={game.zoom}
                onAnswerToggle={game.handleAnswerToggle}
                onSubmitAnswer={game.submitAnswer}
                onNext={game.handleNext}
                onApplyPreset={game.applyPreset}
                onWindowCenterChange={game.setWindowCenter}
                onWindowWidthChange={game.setWindowWidth}
                onShowHintChange={game.setShowHint}
                onZoomChange={game.setZoomForPlane}
            />

            {/* Main Content: 2x2 Grid Viewer */}
            <div className="flex-1 grid grid-cols-2 grid-rows-2 relative">
                {/* Top-Left: Axial */}
                <div className="border-r border-b border-slate-800 relative overflow-hidden">
                    <DicomViewer
                        dicomFolder={game.currentQuestion.dicomFolder}
                        sliceCount={game.currentQuestion.sliceCount}
                        keySlice={game.currentQuestion.keySlice}
                        windowCenter={game.windowCenter}
                        windowWidth={game.windowWidth}
                        viewPlane="axial"
                        volume={game.sharedVolume}
                        onVolumeLoaded={game.handleVolumeLoaded}
                        onWindowChange={game.handleWindowChange}
                        zoom={game.zoom.axi}
                        onZoomChange={(z) => game.setZoomForPlane('axi', z)}
                        panX={game.pan.axi.x}
                        panY={game.pan.axi.y}
                        onPanChange={(x, y) => game.setPanForPlane('axi', x, y)}
                        labelColor="#22d3ee"
                        compact
                    />
                </div>

                {/* Top-Right: Sagittal */}
                <div className="border-b border-slate-800 relative overflow-hidden">
                    <DicomViewer
                        dicomFolder={game.currentQuestion.dicomFolder}
                        sliceCount={game.currentQuestion.sliceCount}
                        windowCenter={game.windowCenter}
                        windowWidth={game.windowWidth}
                        viewPlane="sagittal"
                        volume={game.sharedVolume}
                        onVolumeLoaded={game.handleVolumeLoaded}
                        onWindowChange={game.handleWindowChange}
                        zoom={game.zoom.sag}
                        onZoomChange={(z) => game.setZoomForPlane('sag', z)}
                        panX={game.pan.sag.x}
                        panY={game.pan.sag.y}
                        onPanChange={(x, y) => game.setPanForPlane('sag', x, y)}
                        labelColor="#a78bfa"
                        compact
                    />
                </div>

                {/* Bottom-Left: Coronal */}
                <div className="border-r border-slate-800 relative overflow-hidden">
                    <DicomViewer
                        dicomFolder={game.currentQuestion.dicomFolder}
                        sliceCount={game.currentQuestion.sliceCount}
                        windowCenter={game.windowCenter}
                        windowWidth={game.windowWidth}
                        viewPlane="coronal"
                        volume={game.sharedVolume}
                        onVolumeLoaded={game.handleVolumeLoaded}
                        onWindowChange={game.handleWindowChange}
                        zoom={game.zoom.cor}
                        onZoomChange={(z) => game.setZoomForPlane('cor', z)}
                        panX={game.pan.cor.x}
                        panY={game.pan.cor.y}
                        onPanChange={(x, y) => game.setPanForPlane('cor', x, y)}
                        labelColor="#34d399"
                        compact
                    />
                </div>

                {/* Bottom-Right: Info / Result Panel */}
                <InfoPanel
                    gameState={game.gameState}
                    currentQuestion={game.currentQuestion}
                    selectedAnswers={game.selectedAnswers}
                    score={game.score}
                    totalQuestions={game.totalQuestions}
                    onNext={game.handleNext}
                    onRetry={game.handleRetry}
                />
            </div>
        </div>
    );
}
