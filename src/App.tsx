/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clapperboard, 
  Trophy, 
  Sparkles, 
  RotateCcw, 
  ChevronRight, 
  Play, 
  History,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Film,
  User,
  Quote
} from 'lucide-react';
import { GameMode, GameState, MovieQuestion } from './types.ts';
import { generateMovieQuestion } from './services/geminiService.ts';

const MODES = [
  { id: GameMode.SYNOPSIS, label: 'Synopsis Mystère', icon: Quote, desc: 'Devinez le film via un résumé intriguant.', color: 'from-purple-500/20 to-blue-500/20' },
  { id: GameMode.EMOJI, label: 'Emoji Code', icon: Sparkles, desc: 'Saurez-vous déchiffrer ces hiéroglyphes modernes ?', color: 'from-orange-500/20 to-red-500/20' },
  { id: GameMode.CAST, label: 'Casting Riddle', icon: User, desc: 'Identifiez le film grâce aux acteurs secondaires.', color: 'from-emerald-500/20 to-teal-500/20' },
];

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: null,
    score: 0,
    questionsAnswered: 0,
    isGameOver: false,
    loading: false,
    selectedAnswer: null,
    showFeedback: false,
    history: []
  });

  const [currentMode, setCurrentMode] = useState<GameMode | null>(null);
  const [showHint, setShowHint] = useState(false);

  const startNewLevel = useCallback(async (mode: GameMode) => {
    setGameState(prev => ({ ...prev, loading: true, showFeedback: false, selectedAnswer: null }));
    setShowHint(false);
    try {
      const question = await generateMovieQuestion(mode);
      setGameState(prev => ({ ...prev, currentQuestion: question, loading: false }));
    } catch (error) {
      console.error("Erreur lors de la génération de la question", error);
      setGameState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const handleModeSelect = (mode: GameMode) => {
    setCurrentMode(mode);
    startNewLevel(mode);
  };

  const handleAnswer = (answer: string) => {
    if (!gameState.currentQuestion || gameState.showFeedback) return;

    const isCorrect = answer === gameState.currentQuestion.answer;
    
    setGameState(prev => ({
      ...prev,
      selectedAnswer: answer,
      showFeedback: true,
      score: isCorrect ? prev.score + 1 : prev.score,
      questionsAnswered: prev.questionsAnswered + 1,
      history: [
        { 
          question: prev.currentQuestion!.clue, 
          answer: prev.currentQuestion!.answer, 
          isCorrect 
        },
        ...prev.history
      ].slice(0, 10)
    }));

    if (gameState.questionsAnswered >= 9) {
      setTimeout(() => {
        setGameState(prev => ({ ...prev, isGameOver: true }));
      }, 3000);
    }
  };

  const restart = () => {
    setGameState({
      currentQuestion: null,
      score: 0,
      questionsAnswered: 0,
      isGameOver: false,
      loading: false,
      selectedAnswer: null,
      showFeedback: false,
      history: []
    });
    setCurrentMode(null);
  };

  if (!currentMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-12">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gold/10 rounded-full border border-gold/20">
              <Clapperboard className="w-16 h-16 text-gold" />
            </div>
          </div>
          <h1 className="text-6xl font-serif font-bold tracking-tight gold-gradient p-2">
            CineMaster AI
          </h1>
          <p className="text-zinc-400 max-w-md mx-auto text-lg">
            Testez vos connaissances cinématographiques grâce à des défis générés par l'IA.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          {MODES.map((mode, index) => (
            <motion.button
              key={mode.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleModeSelect(mode.id)}
              className={`group flex flex-col p-8 text-left glass-card hover:border-gold/50 transition-all cursor-pointer relative overflow-hidden`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${mode.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <mode.icon className="w-8 h-8 text-gold mb-6 relative z-10" />
              <h3 className="text-xl font-bold mb-2 relative z-10">{mode.label}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed relative z-10">{mode.desc}</p>
              <div className="mt-6 flex items-center text-gold text-xs font-bold uppercase tracking-widest relative z-10">
                Lancer <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  if (gameState.isGameOver) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-12 max-w-xl w-full text-center cinematic-shadow"
        >
          <Trophy className="w-20 h-20 text-gold mx-auto mb-8 animate-bounce" />
          <h2 className="text-4xl font-serif font-bold mb-4 italic">Coup de projecteur !</h2>
          <div className="text-6xl font-serif font-black text-gold mb-4">
            {gameState.score}/10
          </div>
          <p className="text-zinc-400 mb-12">
            Superbe performance ! Vous avez prouvé votre expertise cinématographique.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={() => handleModeSelect(currentMode!)}
              className="w-full py-4 bg-gold text-black font-bold rounded-xl flex items-center justify-center hover:bg-white transition-colors"
            >
              <Play className="w-5 h-5 mr-2" /> Rejouer ce mode
            </button>
            <button
              onClick={restart}
              className="w-full py-4 border border-zinc-800 text-zinc-400 font-bold rounded-xl flex items-center justify-center hover:bg-zinc-800 transition-colors"
            >
              <RotateCcw className="w-5 h-5 mr-2" /> Retour au menu
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-4xl mx-auto w-full">
      {/* Header Stat */}
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gold/10 rounded-lg">
            <Film className="w-5 h-5 text-gold" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Session</div>
            <div className="text-sm font-mono font-bold">{currentMode.replace('_', ' ')}</div>
          </div>
        </div>
        <div className="flex items-center space-x-8">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Progression</div>
            <div className="text-sm font-mono font-bold leading-none">{gameState.questionsAnswered + 1}/10</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Score</div>
            <div className="text-sm font-mono font-bold leading-none text-gold">{gameState.score}00</div>
          </div>
        </div>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {gameState.loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center space-y-4"
            >
              <div className="w-12 h-12 border-2 border-gold/20 border-t-gold rounded-full animate-spin" />
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-500 animate-pulse">Projection en cours...</p>
            </motion.div>
          ) : (
            <motion.div
              key={gameState.currentQuestion?.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full space-y-12"
            >
              {/* Question Card */}
              <div className="relative text-center pb-8 border-b border-zinc-800">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-4 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-bold text-gold uppercase tracking-widest">
                  Indice Actuel
                </div>
                <h2 className={`text-4xl font-serif leading-tight ${currentMode === GameMode.EMOJI ? 'text-6xl tracking-widest' : 'italic'}`}>
                  {gameState.currentQuestion?.clue}
                </h2>
                
                {showHint && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 flex items-center justify-center space-x-2 text-gold/60 italic text-sm"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>{gameState.currentQuestion?.hint}</span>
                  </motion.div>
                )}
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gameState.currentQuestion?.options.map((option, i) => {
                  const isSelected = gameState.selectedAnswer === option;
                  const isCorrect = option === gameState.currentQuestion?.answer;
                  const showCorrect = gameState.showFeedback && isCorrect;
                  const showWrong = gameState.showFeedback && isSelected && !isCorrect;

                  return (
                    <motion.button
                      key={i}
                      whileHover={!gameState.showFeedback ? { scale: 1.02 } : {}}
                      whileTap={!gameState.showFeedback ? { scale: 0.98 } : {}}
                      onClick={() => handleAnswer(option)}
                      disabled={gameState.showFeedback}
                      className={`
                        p-6 text-left rounded-xl border transition-all duration-300 relative overflow-hidden
                        ${!gameState.showFeedback ? 'bg-white/5 border-zinc-800 hover:border-gold/30 hover:bg-white/10' : ''}
                        ${showCorrect ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : ''}
                        ${showWrong ? 'bg-red-500/10 border-red-500 text-red-400' : ''}
                        ${gameState.showFeedback && !isSelected && !isCorrect ? 'opacity-30 border-zinc-900' : ''}
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-lg">{option}</span>
                        {showCorrect && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
                        {showWrong && <XCircle className="w-5 h-5 flex-shrink-0" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Actions & Feedback */}
              <div className="flex flex-col items-center space-y-6 pt-4">
                <AnimatePresence>
                  {gameState.showFeedback ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full text-center space-y-6"
                    >
                      <div className="p-6 glass-card border-gold/20 flex flex-col items-center space-y-3">
                        <div className="text-xs uppercase font-bold tracking-widest text-gold">L'anecdote du Maître</div>
                        <p className="text-zinc-300 italic">{gameState.currentQuestion?.explanation}</p>
                      </div>
                      <button
                        onClick={() => startNewLevel(currentMode)}
                        className="px-12 py-4 bg-white text-black font-bold rounded-full flex items-center justify-center hover:bg-gold transition-colors cinematic-shadow"
                      >
                        Passer au film suivant <ChevronRight className="w-5 h-5 ml-2" />
                      </button>
                    </motion.div>
                  ) : (
                    <div className="flex items-center space-x-6">
                      <button 
                        onClick={() => setShowHint(true)}
                        disabled={showHint}
                        className={`text-xs font-bold uppercase tracking-widest ${showHint ? 'text-zinc-700' : 'text-gold/40 hover:text-gold transition-colors'} flex items-center`}
                      >
                        <Lightbulb className="w-3 h-3 mr-2" /> Utiliser un indice
                      </button>
                      <div className="w-px h-4 bg-zinc-800" />
                      <button 
                        onClick={restart}
                        className="text-xs font-bold uppercase tracking-widest text-zinc-600 hover:text-white transition-colors"
                      >
                        Abandonner
                      </button>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer History Rail */}
      <div className="mt-12 pt-8 border-t border-dashed border-zinc-800 overflow-hidden">
        <div className="flex items-center space-x-4">
          <History className="w-4 h-4 text-zinc-600 flex-shrink-0" />
          <div className="flex space-x-2 overflow-x-auto pb-2 no-scrollbar">
            {gameState.history.length === 0 ? (
              <span className="text-[10px] uppercase font-bold text-zinc-700 tracking-widest">Aucun historique</span>
            ) : (
              gameState.history.map((item, i) => (
                <div 
                  key={i} 
                  className={`flex-shrink-0 px-3 py-1 rounded-full text-[10px] font-bold border ${item.isCorrect ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5' : 'border-red-500/20 text-red-500 bg-red-500/5'}`}
                >
                  {item.answer}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
