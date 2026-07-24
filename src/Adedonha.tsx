import React, { useState, useEffect, useRef } from 'react';
import { 
  Trophy, Timer, Play, RotateCcw, Award, RefreshCw, Star, ArrowLeft,
  Check, AlertTriangle, Plus, Trash2, Zap, HelpCircle, User, Users,
  Sparkles, CheckCircle2, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Alfabeto sem K, W, Y para o jogo clássico de Adedonha chileno/brasileiro
const LETTERS = "ABCDEFGHIJLMNOPQRSTUVXZ".split("");

const ROULETTE_COLORS = [
  '#ff9f1c', '#ffbf69', '#2ec4b6', '#cbf3f0', '#ff6b6b', 
  '#4ea8de', '#560bad', '#f72585', '#70e000', '#ffd166',
  '#06d6a0', '#118ab2', '#073b4c', '#ff4d6d', '#ff85a1', '#a2d2ff'
];

// Funções de Áudio Sintetizado
const playBeep = (freq = 880, duration = 0.1) => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) { console.error("Audio error", e); }
};

const playHorn = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(110, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(55, audioCtx.currentTime + 1.2);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.2);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 1.2);
  } catch (e) { console.error("Audio error", e); }
};

const playSuccess = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = audioCtx.currentTime;
    
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.setValueAtTime(659.25, now + 0.1); // E5
    osc1.frequency.setValueAtTime(783.99, now + 0.2); // G5
    osc1.frequency.setValueAtTime(1046.50, now + 0.3); // C6
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(261.63, now); // C4
    osc2.frequency.setValueAtTime(329.63, now + 0.12); // E4
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    gainNode.gain.setValueAtTime(0.12, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.5);
    osc2.stop(now + 0.5);
  } catch (e) { console.error("Audio error", e); }
};

// Ícones Estilo Disney (SVG)
const CartoonIcon = ({ type }: { type: string }) => {
  const icons: Record<string, React.ReactNode> = {
    adjetivo: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <circle cx="50" cy="50" r="35" fill="#fef08a" stroke="#333" strokeWidth="2" />
        <circle cx="40" cy="45" r="5" fill="#333" /><circle cx="60" cy="45" r="5" fill="#333" />
        <path d="M35 65s5 10 15 10 15-10 15-10" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M20 20l10 10M80 20L70 30" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
    animal: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <path d="M30 40c0-10 20-20 20-20s20 10 20 20" fill="#fb923c" stroke="#333" strokeWidth="2" />
        <circle cx="50" cy="60" r="30" fill="#fb923c" stroke="#333" strokeWidth="2" />
        <path d="M35 30c-5-15 10-15 10 0M65 30c5-15-10-15-10 0" fill="#fdba74" stroke="#333" strokeWidth="2" />
      </svg>
    ),
    cep: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <circle cx="50" cy="50" r="35" fill="#93c5fd" stroke="#333" strokeWidth="2" />
        <path d="M50 20c-8 0-15 7-15 15 0 12 15 25 15 25s15-13 15-25c0-8-7-15-15-15z" fill="#ef4444" stroke="#333" strokeWidth="2" />
        <circle cx="50" cy="35" r="5" fill="#fff" />
      </svg>
    ),
    comida: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <path d="M15 45h70l-35 45z" fill="#fde047" stroke="#333" strokeWidth="2" />
        <path d="M15 45c0-12 15-25 35-25s35 13 35 25z" fill="#ef4444" stroke="#333" strokeWidth="2" />
      </svg>
    ),
    cor: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <path d="M20 60c0-25 25-45 55-30s25 45 0 55-55-5-55-25z" fill="#f8fafc" stroke="#333" strokeWidth="2" />
        <circle cx="40" cy="45" r="8" fill="#ef4444" stroke="#333" strokeWidth="1" />
        <circle cx="60" cy="40" r="8" fill="#3b82f6" stroke="#333" strokeWidth="1" />
        <circle cx="65" cy="65" r="8" fill="#10b981" stroke="#333" strokeWidth="1" />
      </svg>
    ),
    famoso: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <path d="M50 10l12 25h28l-22 18 8 27-26-18-26 18 8-27-22-18h28z" fill="#fde047" stroke="#333" strokeWidth="2" />
      </svg>
    ),
    fruta: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <circle cx="50" cy="55" r="35" fill="#ef4444" stroke="#333" strokeWidth="2" />
        <path d="M50 20c0-10 5-15 5-15" stroke="#4a2d1f" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 20s-10-5-15 5c0 0 5 10 15 0z" fill="#22c55e" stroke="#333" strokeWidth="1" />
      </svg>
    ),
    nome: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <circle cx="50" cy="40" r="25" fill="#ffd1ba" stroke="#333" strokeWidth="2" />
        <path d="M50 15c-10 0-15 5-15 12s5 10 15 10 15-3 15-10-5-12-15-12z" fill="#4a2d1f" />
        <path d="M25 85c0-15 10-25 25-25s25 10 25 25" fill="#3b82f6" stroke="#333" strokeWidth="2" />
      </svg>
    ),
    objeto: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <rect x="20" y="40" width="60" height="40" fill="#f97316" stroke="#333" strokeWidth="2" rx="5" />
        <path d="M20 40l30 20 30-20" fill="none" stroke="#333" strokeWidth="2" />
      </svg>
    ),
    profissao: (
      <svg viewBox="0 0 100 100" className="w-8 h-8">
        <rect x="25" y="60" width="50" height="20" fill="#333" rx="5" />
        <circle cx="50" cy="45" r="25" fill="#94a3b8" stroke="#333" strokeWidth="2" />
      </svg>
    )
  };
  return icons[type] || null;
};

const CATEGORIES = [
  { name: "ADJETIVO", type: "adjetivo" },
  { name: "ANIMAL", type: "animal" },
  { name: "CEP (Cidade/Estado/País)", type: "cep" },
  { name: "COMIDA", type: "comida" },
  { name: "COR", type: "cor" },
  { name: "FAMOSO(A)", type: "famoso" },
  { name: "FRUTA", type: "fruta" },
  { name: "NOME", type: "nome" },
  { name: "OBJETO", type: "objeto" },
  { name: "PROFISSÃO", type: "profissao" },
];

const RouletteCanvas = ({ onFinished, isSpinning, selectedLetter }: any) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      LETTERS.forEach((letter, i) => {
        const sliceAngle = (2 * Math.PI) / LETTERS.length;
        const startAngle = i * sliceAngle + angle;
        const endAngle = (i + 1) * sliceAngle + angle;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.fillStyle = ROULETTE_COLORS[i % ROULETTE_COLORS.length];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#1e293b";
        ctx.font = 'bold 30px "Fredoka", sans-serif';
        ctx.fillText(letter, radius - 10, 10);
        ctx.restore();
      });
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - radius - 5);
      ctx.lineTo(centerX - 18, centerY - radius - 35);
      ctx.lineTo(centerX + 18, centerY - radius - 35);
      ctx.closePath();
      ctx.fillStyle = "#ea580c";
      ctx.fill();
    };
    draw();
  }, [angle]);

  useEffect(() => {
    if (isSpinning) {
      let start: number | null = null;
      const duration = 5000;
      const extraSpins = 20 + Math.random() * 10;
      const animate = (timestamp: number) => {
        if (!start) start = timestamp;
        const progress = timestamp - start;
        const easeOut = 1 - Math.pow(1 - Math.min(progress / duration, 1), 3);
        setAngle(easeOut * extraSpins);
        if (progress < duration) {
          requestAnimationFrame(animate);
        } else {
          const finalAngle = (easeOut * extraSpins) % (2 * Math.PI);
          const sliceSize = (2 * Math.PI) / LETTERS.length;
          const normalizedAngle = (1.5 * Math.PI - finalAngle) % (2 * Math.PI);
          const index = Math.floor((normalizedAngle < 0 ? normalizedAngle + 2 * Math.PI : normalizedAngle) / sliceSize);
          onFinished(LETTERS[index % LETTERS.length]);
        }
      };
      requestAnimationFrame(animate);
    }
  }, [isSpinning]);

  return (
    <div className="relative flex items-center justify-center w-full max-w-[320px] aspect-square mx-auto">
      <canvas ref={canvasRef} width={420} height={420} className="w-full h-full rounded-full shadow-2xl bg-white p-2" />
      <div className="absolute flex items-center justify-center pointer-events-none">
         {selectedLetter && !isSpinning && (
            <motion.div initial={{scale:0}} animate={{scale:1.15}} className="bg-white/95 w-28 h-28 rounded-full flex items-center justify-center shadow-2xl border-8 border-slate-800">
               <span className="text-7xl font-display font-black text-slate-800">{selectedLetter}</span>
            </motion.div>
         )}
      </div>
    </div>
  );
};

const AdedonhaGame = ({ onBack }: { onBack: () => void }) => {
  const firstInputRef = useRef<HTMLInputElement>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [showLargeLetter, setShowLargeLetter] = useState(false);
  const [largeLetterCountdown, setLargeLetterCountdown] = useState(3);
  const [showParou, setShowParou] = useState(false);
  const [timer, setTimer] = useState(300);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isMSNShake, setIsMSNShake] = useState(false);
  
  // Respostas e Notas do Jogador selecionado para computar rodada
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answerScores, setAnswerScores] = useState<Record<string, number>>({});
  const [selectedComputePlayerId, setSelectedComputePlayerId] = useState<string>('');

  // Notificação flutuante de pontos
  const [scoreNotification, setScoreNotification] = useState<{show: boolean, text: string, x: number, y: number} | null>(null);

  const [ranking, setRanking] = useState<any[]>(() => {
    const saved = localStorage.getItem('adedonha_ranking_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Error parsing ranking v2", e);
      }
    }
    return [
      { id: 'p1', name: '', score: 0 },
      { id: 'p2', name: '', score: 0 },
      { id: 'p3', name: '', score: 0 },
      { id: 'p4', name: '', score: 0 },
    ];
  });

  useEffect(() => {
    localStorage.setItem('adedonha_ranking_v2', JSON.stringify(ranking));
    // Se o jogador selecionado para calcular for deletado, reseta
    if (ranking.length > 0 && !ranking.some(p => p.id === selectedComputePlayerId)) {
      setSelectedComputePlayerId(ranking[0].id);
    } else if (ranking.length === 0) {
      setSelectedComputePlayerId('');
    }
  }, [ranking]);

  useEffect(() => {
    if (ranking.length > 0 && !selectedComputePlayerId) {
      setSelectedComputePlayerId(ranking[0].id);
    }
  }, [ranking, selectedComputePlayerId]);

  // Cronômetro da letra gigante com auto-foco no campo de escrita
  useEffect(() => {
    let interval: any = null;
    if (showLargeLetter) {
      interval = setInterval(() => {
        setLargeLetterCountdown(prev => {
          if (prev <= 1) {
            setShowLargeLetter(false);
            clearInterval(interval);
            setTimeout(() => {
              firstInputRef.current?.focus();
            }, 100);
            return 3;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showLargeLetter]);

  useEffect(() => {
    let interval: any = null;
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer(t => {
          const newTime = t - 1;
          if (newTime <= 10 && newTime > 0) playBeep(880, 0.1); 
          if (newTime === 0) {
            playHorn();
            setIsMSNShake(true);
            setShowParou(true);
            setTimeout(() => setIsMSNShake(false), 2000);
            setTimeout(() => setShowParou(false), 5000);
          }
          return newTime;
        });
      }, 1000);
    } else if (timer === 0) {
      setIsTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSpin = () => {
    if (isSpinning) return;
    
    // Ativa o AudioContext no primeiro clique
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioCtx.resume();
    } catch (e) {}

    setIsSpinning(true);
    setSelectedLetter(null);
    setShowParou(false);
    setTimer(300); // 300 segundos (5 minutos) de contagem regressiva
    setIsTimerActive(false);
    // Limpa respostas e pontuações da rodada atual para nova letra
    setAnswers({});
    setAnswerScores({});
  };

  const onSpinFinished = (letter: string) => {
    setIsSpinning(false);
    setSelectedLetter(letter);
    setLargeLetterCountdown(3);
    setShowLargeLetter(true);
    setIsTimerActive(true);
    playSuccess();
  };

  const addPlayer = () => {
    const newId = `player-${Date.now()}-${Math.random()}`;
    const newPlayer = { id: newId, name: '', score: 0 };
    setRanking(prev => [...prev, newPlayer]);
    if (!selectedComputePlayerId) {
      setSelectedComputePlayerId(newId);
    }
  };

  const removePlayer = (id: string) => {
    setRanking(prev => prev.filter(p => p.id !== id));
  };

  const updateRankingScore = (id: string, value: string | number) => {
    const scoreVal = typeof value === 'number' ? value : parseInt(value) || 0;
    setRanking(prev => prev.map(p => p.id === id ? { ...p, score: Math.max(0, scoreVal) } : p));
  };

  const updateRankingName = (id: string, value: string) => {
    setRanking(prev => prev.map(p => p.id === id ? { ...p, name: value } : p));
  };

  const sortRanking = () => {
    setRanking(prev => [...prev].sort((a, b) => b.score - a.score));
    playBeep(650, 0.25);
  };

  const resetScores = () => {
    if(window.confirm("Zerar a pontuação de todos os participantes?")) {
      setRanking(prev => prev.map(p => ({ ...p, score: 0 })));
    }
  };

  const clearRanking = () => {
    if(window.confirm("Excluir todos os participantes do ranking ativo?")) {
      setRanking([]);
    }
  };

  const resetGame = () => {
    setTimer(300);
    setIsTimerActive(false);
    setSelectedLetter(null);
    setIsMSNShake(false);
    setShowParou(false);
    setAnswers({});
    setAnswerScores({});
  };

  const handleCategoryScoreSelect = (categoryType: string, points: number) => {
    setAnswerScores(prev => ({
      ...prev,
      [categoryType]: points
    }));
    playBeep(780, 0.08);
  };

  const handleAnswerChange = (categoryType: string, val: string) => {
    setAnswers(prev => ({
      ...prev,
      [categoryType]: val
    }));
  };

  const totalCalculatedForRound = (Object.values(answerScores) as number[]).reduce((acc: number, curr: number) => acc + curr, 0);

  const applyRoundPointsToPlayer = () => {
    if (!selectedComputePlayerId) return;
    const player = ranking.find(p => p.id === selectedComputePlayerId);
    if (!player) return;

    const oldScore = player.score;
    const newScore = oldScore + totalCalculatedForRound;

    updateRankingScore(selectedComputePlayerId, newScore);
    playSuccess();

    const playerNameDisplay = player.name || `Jogador (${player.id.slice(-4)})`;

    // Trigger visual notification overlay
    setScoreNotification({
      show: true,
      text: `+${totalCalculatedForRound} pts para ${playerNameDisplay}!`,
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    });

    setTimeout(() => {
      setScoreNotification(null);
    }, 2500);

    // Se houver mais de 1 jogador, alterna automaticamente para o próximo jogador
    if (ranking.length > 1) {
      const currentIndex = ranking.findIndex(p => p.id === selectedComputePlayerId);
      const nextIndex = (currentIndex + 1) % ranking.length;
      setSelectedComputePlayerId(ranking[nextIndex].id);
    }

    // Reseta apenas as respostas/pontuações calculadas do formulário da rodada para o próximo jogador
    setAnswers({});
    setAnswerScores({});
  };

  // Skip visual overlay com foco automático no primeiro item
  const skipLargeLetterOverlay = () => {
    setShowLargeLetter(false);
    playSuccess();
    setTimeout(() => {
      firstInputRef.current?.focus();
    }, 100);
  };

  const screenVariants = {
    shake: {
      x: [0, -15, 15, -15, 15, -10, 10, -5, 5, 0],
      y: [0, 8, -8, 8, -8, 4, -4, 4, -4, 0],
      transition: { duration: 0.4, repeat: 3 }
    },
    jitter: {
      x: [0, -2, 2, -2, 2, 0],
      transition: { duration: 0.1, repeat: Infinity }
    }
  };

  return (
    <motion.div 
      animate={isMSNShake ? "shake" : (timer <= 10 && timer > 0 ? "jitter" : {})}
      variants={screenVariants}
      id="adedonha_game_screen"
      className="min-h-screen bg-[#121212] text-white p-4 flex flex-col gap-6 font-sans relative overflow-x-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1e1e24] via-[#121212] to-[#0d0d11] pointer-events-none" />

      {/* OVERLAY LETRA GIGANTE POR 5 SEGUNDOS COM BARRA DE PROGRESSO & BOTÃO PULAR */}
      <AnimatePresence>
        {showLargeLetter && selectedLetter && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 12 }}
              className="text-center flex flex-col items-center gap-2"
            >
              <h2 className="text-3xl sm:text-4xl font-display font-medium text-slate-400 tracking-wider mb-2">LETRA SORTEADA!</h2>
              <div className="relative flex items-center justify-center">
                 {/* Sombra de brilho neon */}
                 <div className="absolute w-80 h-80 bg-yellow-400/20 rounded-full blur-3xl animate-pulse" />
                 <h1 className="text-[20rem] sm:text-[24rem] font-display font-black text-yellow-400 leading-none select-none drop-shadow-[0_0_50px_rgba(250,204,21,0.6)] z-10">
                   {selectedLetter}
                 </h1>
              </div>
              <p className="text-gray-400 font-sans mt-4 text-base tracking-wide">
                A rodada começa em <strong className="text-yellow-400 text-lg">{largeLetterCountdown}</strong> segundos...
              </p>
            </motion.div>

            {/* Progress bar do countdown de 5s */}
            <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden mt-6">
              <motion.div 
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 5, ease: "linear" }}
                className="h-full bg-yellow-400"
              />
            </div>

            {/* Botão de Pular para começar imediatamente */}
            <button
              onClick={skipLargeLetterOverlay}
              className="mt-8 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-bold text-sm text-white transition-all transform hover:scale-105"
            >
              Começar Agora ➔
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OVERLAY PAROU! */}
      <AnimatePresence>
        {showParou && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.2 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0, scale: 3 }} 
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-red-950/90 backdrop-blur-md"
          >
             <motion.div
               animate={{ scale: [1, 1.15, 1] }}
               transition={{ duration: 0.8, repeat: Infinity }}
               className="text-center"
             >
                <span className="text-[6rem] sm:text-[10rem] font-display font-black text-red-500 uppercase tracking-widest drop-shadow-[0_0_40px_rgba(239,68,68,0.7)]">
                  PAROU!
                </span>
                <p className="text-gray-300 font-sans text-xl mt-4">
                  Lápis para cima! Mãos desocupadas!
                </p>
             </motion.div>
             <button
               onClick={() => setShowParou(false)}
               className="mt-8 px-6 py-2.5 bg-white/20 hover:bg-white/30 rounded-xl text-white font-bold text-sm transition-all"
             >
               Fechar Alerta
             </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notificação flutuante de sucesso ao registrar pontos */}
      <AnimatePresence>
        {scoreNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1.2 }}
            exit={{ opacity: 0, y: -50, scale: 1 }}
            className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center"
          >
            <div className="bg-green-600 text-white font-display font-black px-8 py-4 rounded-3xl shadow-2xl border-4 border-white flex items-center gap-3 animate-bounce">
              <Sparkles size={28} />
              <span className="text-xl tracking-wider">{scoreNotification.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Header principal */}
      <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/10 pb-6 pt-4 relative z-20">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button 
            onClick={onBack} 
            className="p-3 bg-white/5 hover:bg-white/10 text-yellow-400 hover:text-yellow-300 border border-white/10 rounded-2xl transition-all shadow-lg flex items-center justify-center flex-shrink-0"
            aria-label="Voltar para Sala de Jogos"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 id="adedonha_title" className="text-3xl sm:text-4xl font-display font-black text-white tracking-wide uppercase">
              ADEDONHA INTERATIVA
            </h1>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              O mestre do vocabulário, raciocínio rápido e estratégia de pontuação!
            </p>
          </div>
        </div>

        {/* Cronômetro e Botões Globais */}
        <div className="flex items-center gap-3 bg-slate-900 border border-white/10 py-1.5 px-4 rounded-2xl shadow-xl w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2">
            <Timer size={20} className={isTimerActive ? "text-yellow-400 animate-pulse" : "text-gray-400"} />
            <span className={`text-2xl font-mono font-bold tracking-wider ${timer <= 15 ? "text-red-500 animate-pulse" : "text-yellow-400"}`}>
              {formatTime(timer)}
            </span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsTimerActive(!isTimerActive)} 
              title={isTimerActive ? "Pausar Tempo" : "Iniciar Tempo"}
              className={`p-2 rounded-xl text-white transition-all ${isTimerActive ? 'bg-amber-600 hover:bg-amber-500' : 'bg-green-600 hover:bg-green-500'}`}
            >
              <Play size={16} fill="white" />
            </button>
            <button 
              onClick={() => setTimer(prev => prev + 30)} 
              title="Adicionar +30 Segundos"
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-gray-300 rounded-xl text-xs font-bold"
            >
              +30s
            </button>
            <button 
              onClick={resetGame} 
              title="Zerar Rodada Atual"
              className="p-2 bg-red-900/30 hover:bg-red-900/60 border border-red-500/20 text-red-400 rounded-xl transition-all"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Layout Principal de Duas Colunas (Responsivo) */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 pb-16">
        
        {/* COLUNA ESQUERDA: Roleta, Tabuleiro de Categorias e Legenda de Pontuação (lg:col-span-8) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Seção Superior: Caixa de Giro da Roleta */}
          <section className="bg-slate-900/90 border border-white/10 rounded-[2.5rem] p-6 shadow-2xl flex flex-col md:flex-row items-center gap-6 justify-center">
            <div className="w-full md:w-auto flex-shrink-0 flex justify-center">
              <RouletteCanvas onFinished={onSpinFinished} isSpinning={isSpinning} selectedLetter={selectedLetter} />
            </div>
            
            <div className="flex-1 flex flex-col gap-4 text-center md:text-left w-full">
              <span className="text-yellow-400 font-display font-bold text-sm tracking-widest uppercase">
                ROLETA DE ALFABETO
              </span>
              <h3 className="text-2xl font-display font-black text-white leading-tight">
                Gire a roleta para selecionar a letra da rodada!
              </h3>
              <p className="text-sm text-gray-400 font-sans">
                Ao parar, a letra escolhida cobrirá a tela por 5 segundos. Todos os participantes devem escrever termos que comecem com essa letra para cada item!
              </p>
              
              <button 
                onClick={handleSpin} 
                disabled={isSpinning} 
                className="w-full md:w-auto mt-2 px-8 py-4 bg-orange-600 hover:bg-orange-500 hover:scale-[1.03] text-white font-display font-black text-lg tracking-widest rounded-2xl shadow-[0_4px_20px_rgba(234,88,12,0.4)] transition-all disabled:opacity-40 disabled:hover:scale-100 uppercase"
              >
                {isSpinning ? "SORTEANDO LETRA..." : "GIRAR ROLETA ➔"}
              </button>
            </div>
          </section>

          {/* Seção Central Interativa: FICHA DE JOGO & ITENS DE 1 a 10 */}
          <div className="flex flex-col gap-6">
            {/* Legenda de Pontos - Regras mostradas em destaque na Ficha */}
            <section className="bg-slate-900 border border-white/10 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-2">
                <Award size={18} className="text-yellow-400" />
                <h4 className="text-sm font-display font-bold text-yellow-400 uppercase tracking-widest">
                  Tabela de Pontuação da Rodada:
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                <div className="bg-white/5 border border-[#107C10]/20 p-2.5 rounded-xl flex items-center justify-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-gray-200">
                    Ser o <strong>Único</strong>: <strong className="text-green-400 text-sm">15 pts</strong>
                  </span>
                </div>
                <div className="bg-white/5 border border-amber-500/20 p-2.5 rounded-xl flex items-center justify-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <span className="text-gray-200">
                    Escrever <strong>Diferente</strong>: <strong className="text-amber-400 text-sm">10 pts</strong>
                  </span>
                </div>
                <div className="bg-white/5 border border-sky-500/20 p-2.5 rounded-xl flex items-center justify-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-sky-500"></div>
                  <span className="text-gray-200">
                    Escrever <strong>Igual</strong>: <strong className="text-sky-400 text-sm">5 pts</strong>
                  </span>
                </div>
              </div>
            </section>

            {/* Lista completa dos 10 ITENS */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-display uppercase tracking-widest text-white bg-purple-600/40 border border-purple-500/30 px-3 py-1 rounded-full animate-pulse">
                      Letra Ativa: {selectedLetter || "Aguardando..."}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-display font-black text-white tracking-wide">
                      FICHA DE RESPOSTAS
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setAnswers({});
                      setAnswerScores({});
                      playBeep(600, 0.1);
                    }}
                    className="text-xs text-red-400 hover:text-red-300 transition-all underline font-bold"
                  >
                    Limpar Ficha
                  </button>
                </div>

                {/* Banner de Categoria Liberada */}
                {selectedLetter && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 bg-gradient-to-r from-purple-900/80 via-indigo-900/80 to-slate-900 border-2 border-purple-500/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-yellow-400 text-slate-950 font-display font-black text-3xl flex items-center justify-center shadow-lg animate-bounce flex-shrink-0">
                        {selectedLetter}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Sparkles className="text-yellow-400" size={18} />
                          <span className="text-white font-display font-black text-base sm:text-lg uppercase tracking-wider">
                            LETRA '{selectedLetter}' LIBERADA PARA ESCRITA!
                          </span>
                        </div>
                        <p className="text-xs text-purple-200 font-sans mt-0.5">
                          Todas as categorias foram liberadas. Digite suas respostas com <strong>'{selectedLetter}'</strong> e compute os pontos do duelo online!
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => firstInputRef.current?.focus()}
                      className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-display font-black text-xs uppercase rounded-xl transition-all shadow-md flex items-center gap-2 active:scale-95"
                    >
                      ✍️ Começar no Item 1
                    </button>
                  </motion.div>
                )}
              </div>

              <div className="flex flex-col gap-4">
                {CATEGORIES.map((cat, i) => {
                  const answerText = answers[cat.type] || "";
                  const currentScore = answerScores[cat.type] || 0;
                  
                  // Auto-validação de letra
                  const isNotEmpty = answerText.trim().length > 0;
                  const startsWithCorrectLetter = isNotEmpty && selectedLetter && 
                    answerText.trim().toLowerCase().startsWith(selectedLetter.toLowerCase());

                  const borderClass = isNotEmpty
                    ? (!selectedLetter 
                        ? 'border-purple-600/40 shadow-[0_0_12px_rgba(138,43,226,0.15)]' 
                        : startsWithCorrectLetter 
                          ? 'border-green-600/50 shadow-[0_0_12px_rgba(22,163,74,0.08)] shadow-green-500/10' 
                          : 'border-amber-600/50')
                    : 'border-white/10 hover:border-white/20';

                  return (
                    <div 
                      key={cat.type} 
                      className={`bg-slate-900 border transition-all rounded-3xl p-5 flex flex-col gap-3.5 ${borderClass}`}
                    >
                      {/* Topo do Bloco: Nome, Ícone e Input */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          {/* Círculo do Número */}
                          <div className="w-9 h-9 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-white font-extrabold text-base flex-shrink-0 shadow-inner">
                            {i + 1}
                          </div>
                          <div className="bg-white/5 p-2 rounded-xl flex-shrink-0 border border-white/10">
                            <CartoonIcon type={cat.type} />
                          </div>
                          <span className="text-white font-display font-black text-xl sm:text-2xl uppercase tracking-wider drop-shadow-sm">
                            {cat.name}
                          </span>
                        </div>

                        {/* Campo de Escrita / Input */}
                        <div className="flex-1 w-full max-w-sm relative">
                          <input 
                            ref={i === 0 ? firstInputRef : null}
                            type="text"
                            placeholder={selectedLetter ? `Palavra com ${selectedLetter}...` : "Escreva uma resposta..."}
                            value={answerText}
                            onChange={(e) => handleAnswerChange(cat.type, e.target.value)}
                            className="w-full bg-black/60 border-2 border-white/20 focus:border-[#8A2BE2] outline-none rounded-2xl px-5 py-3.5 text-lg sm:text-xl font-sans font-bold text-white placeholder-white/30 transition-all pr-12 focus:scale-[1.01] shadow-lg"
                          />
                          {isNotEmpty && (
                            <div className="absolute right-4 top-4">
                              {!selectedLetter ? (
                                <HelpCircle className="text-purple-400" size={20} />
                              ) : startsWithCorrectLetter ? (
                                <Check className="text-green-400 font-bold" size={20} />
                              ) : (
                                <AlertTriangle className="text-amber-400 animate-bounce" size={20} />
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Seletor de pontuação interativa para este item */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/5">
                        <div className="text-xs font-sans">
                          {/* Texto informativo de auto-validação */}
                          {!isNotEmpty ? (
                            <span className="text-gray-400 flex items-center gap-1.5">
                              <HelpCircle size={14} /> Aguardando digitação...
                            </span>
                          ) : !selectedLetter ? (
                            <span className="text-purple-300 font-bold flex items-center gap-1.5">
                              ✓ Resposta anotada (Nenhuma letra ativa para validação)
                            </span>
                          ) : startsWithCorrectLetter ? (
                            <span className="text-green-400 font-bold flex items-center gap-1.5">
                              ✓ Inicia corretamente com '{selectedLetter}'
                            </span>
                          ) : (
                            <span className="text-amber-400 font-bold flex items-center gap-1.5">
                              ⚠ Deve começar com a letra '{selectedLetter}'!
                            </span>
                          )}
                        </div>

                        {/* Botões de Ação de Pontos por Item */}
                        <div className="flex items-center gap-1 self-end">
                          <span className="text-xs text-gray-500 font-bold mr-1.5">RODADA PONTOS:</span>
                          {[
                            { val: 0, label: "0 pts", color: "bg-slate-800 hover:bg-slate-700 hover:border-white/20 text-gray-400 border border-white/5" },
                            { val: 5, label: "5 pts (Igual)", color: "bg-sky-950/70 hover:bg-sky-900 text-sky-400 border border-sky-500/30" },
                            { val: 10, label: "10 pts (Diferente)", color: "bg-amber-950/70 hover:bg-amber-900 text-amber-400 border border-amber-500/30" },
                            { val: 15, label: "15 pts (Único)", color: "bg-green-950/70 hover:bg-green-900 text-green-400 border border-green-500/30" },
                          ].map((option) => (
                            <button
                              key={option.val}
                              onClick={() => handleCategoryScoreSelect(cat.type, option.val)}
                              className={`text-[11px] font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all transform active:scale-95 ${
                                currentScore === option.val
                                  ? (option.val === 0 ? 'bg-slate-700 text-white border-white' :
                                     option.val === 5 ? 'bg-sky-600 text-white border-white shadow-md shadow-sky-500/20 scale-[1.03]' :
                                     option.val === 10 ? 'bg-amber-600 text-white border-white shadow-md shadow-amber-500/20 scale-[1.03]' :
                                     'bg-green-600 text-white border-white shadow-md shadow-green-500/20 scale-[1.03]')
                                  : option.color
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CALCULADORA DE SOMATÓRIA E ENVIAR AO RANKING */}
            <section className="bg-gradient-to-r from-[#211130] to-[#120a1c] border border-[#8A2BE2]/30 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 mt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-display font-black text-white tracking-wide uppercase flex items-center gap-2">
                    <Zap size={20} className="text-[#8A2BE2] animate-bounce" />
                    Calculadora Dinâmica de Rodada
                  </h3>
                  <p className="text-xs text-purple-300 font-sans mt-0.5">
                    Estime seus pontos e some-os diretamente ao participante correspondente no ranking ativo!
                  </p>
                </div>

                <div className="bg-[#121214] border border-white/10 px-6 py-3 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 shadow-lg">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest font-sans">
                    SOMA TOTAL
                  </span>
                  <span className="text-3xl font-display font-black text-green-400">
                    {totalCalculatedForRound} <span className="text-sm font-bold text-gray-200">pts</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 pt-3 border-t border-purple-500/20">
                <div className="w-full sm:flex-1 flex items-center gap-2">
                  <User size={16} className="text-gray-400" />
                  <span className="text-sm font-semibold text-gray-200">Somar estes pontos no perfil de:</span>
                  
                  <select
                    value={selectedComputePlayerId}
                    onChange={(e) => setSelectedComputePlayerId(e.target.value)}
                    className="flex-1 bg-black/60 border border-white/10 text-white font-sans font-bold uppercase py-2 px-3 rounded-xl text-xs outline-none focus:border-[#8A2BE2]"
                    disabled={ranking.length === 0}
                  >
                    {ranking.length === 0 ? (
                      <option value="">(Cadastre um jogador primeiro)</option>
                    ) : (
                      ranking.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name || `Jogador Sem Nome (${p.id.slice(-4)})`} (Atual: {p.score} pts)
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <button
                  onClick={applyRoundPointsToPlayer}
                  disabled={ranking.length === 0 || totalCalculatedForRound === 0}
                  className="w-full sm:w-auto px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-display font-black text-sm tracking-widest rounded-xl shadow-lg transition-all disabled:opacity-40 disabled:hover:scale-100 uppercase"
                >
                  Computar Pontos ✓
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* COLUNA DIREITA: RANKING ATIVO DE PARTICIPANTES (lg:col-span-4 Sticky) */}
        <div className="lg:col-span-4 lg:sticky lg:top-4 flex flex-col gap-6">
          
          {/* Placar de Duelo Online - Comparativo de Pontos */}
          {(() => {
            const sorted = [...ranking].sort((a, b) => b.score - a.score);
            const leader = sorted[0];
            const runnerUp = sorted[1];
            const gap = (leader?.score || 0) - (runnerUp?.score || 0);

            if (ranking.length < 2) return null;

            return (
              <section className="bg-gradient-to-br from-amber-950/60 via-slate-900 to-purple-950/60 border-2 border-amber-500/40 rounded-[2rem] p-5 shadow-2xl flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Trophy className="text-yellow-400 animate-bounce" size={20} />
                    <h3 className="text-sm font-display font-black text-yellow-400 uppercase tracking-widest">
                      PLACAR DO DUELO ONLINE
                    </h3>
                  </div>
                  <span className="text-[10px] bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 px-2.5 py-0.5 rounded-full font-bold uppercase">
                    AO VIVO
                  </span>
                </div>

                {gap > 0 ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/10">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">👑</span>
                        <div className="flex flex-col">
                          <span className="text-xs text-gray-400 font-bold uppercase">Líder Atual</span>
                          <span className="text-base font-display font-black text-white uppercase">
                            {leader.name || `Jogador (${leader.id.slice(-4)})`}
                          </span>
                        </div>
                      </div>
                      <span className="text-2xl font-display font-black text-yellow-400">
                        {leader.score} <span className="text-xs text-gray-300 font-bold">pts</span>
                      </span>
                    </div>

                    <div className="text-xs text-green-400 font-bold bg-green-950/60 border border-green-500/40 px-3.5 py-2 rounded-xl flex items-center justify-between">
                      <span>Vantagem sobre {runnerUp?.name || "Oponente"}:</span>
                      <strong className="text-base font-black">+{gap} pts</strong>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-2 px-3 bg-sky-950/60 border border-sky-400/30 rounded-xl text-xs font-bold text-sky-300 flex items-center justify-center gap-2">
                    <span>🤝</span>
                    <span>Empate Técnico em <strong>{leader?.score || 0} pts</strong>! Cada ponto conta!</span>
                  </div>
                )}
              </section>
            );
          })()}

          {/* Menu de Legenda de Regras (Sempre Ativo) */}
          <section className="bg-slate-900 border border-white/10 rounded-[2rem] p-5 shadow-xl">
            <h3 className="text-md font-display font-black text-yellow-400 tracking-wider mb-2 flex items-center gap-2 uppercase">
              <Award size={18} fill="currentColor" /> Legenda de Regras Oficiais
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans mb-3">
              Utilize o cálculo de pontuação interativa para rodadas baseado nessas regras fundamentais da mesa:
            </p>
            <ul className="space-y-2.5 font-sans text-xs">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 bg-sky-500/25 border border-sky-400/50 rounded-lg flex items-center justify-center text-[10px] font-bold text-sky-400 flex-shrink-0 mt-0.5">
                  5
                </span>
                <div className="flex-1 text-gray-300">
                  <strong className="text-white">Escrita Igual (Repetido):</strong> Se você escreveu a mesma palavra que qualquer outro participante na rodada.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 bg-amber-500/25 border border-amber-400/50 rounded-lg flex items-center justify-center text-[10px] font-bold text-amber-400 flex-shrink-0 mt-0.5">
                  10
                </span>
                <div className="flex-1 text-gray-300">
                  <strong className="text-white">Escrita Diferente:</strong> Se você preencheu o item mas foi diferente de outros participantes que digitaram na categoria.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 bg-green-500/25 border border-green-400/50 rounded-lg flex items-center justify-center text-[10px] font-bold text-green-400 flex-shrink-0 mt-0.5">
                  15
                </span>
                <div className="flex-1 text-gray-300">
                  <strong className="text-white">Único a Escrever:</strong> Se somente você conseguiu preencher esta categoria e ninguém mais enviou termo válido.
                </div>
              </li>
            </ul>
          </section>

          {/* Ranking Ativo e Registros de Participantes */}
          <section className="bg-slate-900/95 border border-white/10 rounded-[2rem] p-6 shadow-2xl flex flex-col gap-4">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="text-lg font-display font-black text-white tracking-wide uppercase flex items-center gap-1.5">
                  <Users size={18} className="text-orange-500" />
                  Ranking Ativo
                </h3>
                <span className="text-[10px] text-gray-400 font-sans tracking-tight">
                  Tabela dinâmica de todos os participantes
                </span>
              </div>
              <button 
                onClick={addPlayer}
                className="bg-green-600 hover:bg-green-500 text-white font-bold font-sans text-xs py-2 px-3.5 rounded-xl transition-all shadow-md flex items-center gap-1"
              >
                <Plus size={14} /> JOGADOR
              </button>
            </div>

            {/* Controle Avançado de Ordenação / Reset */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={sortRanking}
                title="Ordenar jogadores do maior ao menor placar"
                className="bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 text-orange-400 font-bold font-sans text-[10px] py-1.5 rounded-lg transition-all uppercase"
              >
                📊 Ordenar
              </button>
              <button
                onClick={resetScores}
                title="Limpar todos os pontos"
                className="bg-yellow-600/10 hover:bg-yellow-600/20 border border-yellow-600/20 text-yellow-500 font-bold font-sans text-[10px] py-1.5 rounded-lg transition-all uppercase"
              >
                🔄 Zerar
              </button>
              <button
                onClick={clearRanking}
                title="Apagar lista de participantes"
                className="bg-red-900/10 hover:bg-red-900/20 border border-red-500/10 text-red-400 font-bold font-sans text-[10px] py-1.5 rounded-lg transition-all uppercase"
              >
                🗑️ Excluir
              </button>
            </div>

            {/* Lista Scrollable de Jogadores */}
            <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
              {ranking.length === 0 ? (
                <div className="py-12 text-center text-gray-500 font-sans text-sm flex flex-col items-center gap-2">
                  <Users size={24} className="text-gray-600" />
                  <span>Sem participantes cadastrados.</span>
                  <button
                    onClick={addPlayer}
                    className="mt-2 text-xs text-orange-400 hover:underline font-bold"
                  >
                    Toque aqui para adicionar
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {ranking.map((player: any, idx: number) => {
                    // Medalha ou numeração correspondente ao ranking
                    const isTop1 = idx === 0;
                    const isTop2 = idx === 1;
                    const isTop3 = idx === 2;

                    return (
                      <motion.div 
                        key={player.id} 
                        layout 
                        className={`flex flex-col gap-2 p-3 bg-black/45 border transition-all rounded-2xl ${
                          player.id === selectedComputePlayerId
                            ? 'border-purple-500 shadow-lg'
                            : 'border-white/5 hover:border-white/10'
                        }`}
                      >
                        {/* Nome, Posição, Placar */}
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 shadow-md ${
                            isTop1 ? 'bg-yellow-400 text-slate-900 animate-pulse' :
                            isTop2 ? 'bg-slate-300 text-slate-900' :
                            isTop3 ? 'bg-amber-600 text-white' :
                            'bg-slate-800 text-gray-400'
                          }`}>
                            {isTop1 ? "🥇" : isTop2 ? "🥈" : isTop3 ? "🥉" : idx + 1}
                          </div>

                          <div className="flex-1">
                            <input 
                              type="text" 
                              placeholder="Toque para digitar o nome..." 
                              value={player.name} 
                              onChange={(e) => updateRankingName(player.id, e.target.value)} 
                              className="w-full bg-transparent border-b border-white/20 focus:border-purple-400 outline-none text-base sm:text-lg font-sans font-black uppercase text-white placeholder-white/30 transition-colors py-1 px-0.5"
                            />
                          </div>

                          <div className="flex items-center gap-1">
                            <input 
                              type="number" 
                              placeholder="0" 
                              value={player.score} 
                              onChange={(e) => updateRankingScore(player.id, e.target.value)} 
                              className="w-14 bg-black/60 rounded-xl text-center text-yellow-400 outline-none py-2 text-sm sm:text-base font-black border border-white/20 focus:border-green-500 transition-colors"
                            />
                            <span className="text-xs text-gray-300 font-sans font-black">pts</span>
                          </div>
                        </div>

                        {/* Controles de Pontuação Manual e Botão de Ativação de Ficha */}
                        <div className="flex items-center justify-between gap-1 mt-1 pt-1.5 border-t border-white/5">
                          <button
                            onClick={() => setSelectedComputePlayerId(player.id)}
                            className={`text-[9px] font-bold px-2.5 py-1.5 rounded-lg font-sans transition-all flex items-center gap-1 ${
                              player.id === selectedComputePlayerId
                                ? 'bg-purple-600 text-white font-extrabold ring-1 ring-purple-300'
                                : 'bg-slate-800 text-gray-400 hover:bg-slate-700 hover:text-white'
                            }`}
                          >
                            <CheckCircle2 size={10} />
                            {player.id === selectedComputePlayerId ? "Calculando..." : "Selecionar"}
                          </button>

                          {/* Ajustes Rápidos Manuais */}
                          <div className="flex items-center gap-1 ml-auto">
                            <button
                              onClick={() => {
                                updateRankingScore(player.id, player.score + 5);
                                playBeep(850, 0.05);
                              }}
                              title="Adicionar 5 pontos"
                              className="bg-sky-950 hover:bg-sky-900 border border-sky-400/20 text-sky-400 text-[10px] font-bold px-2 py-1 rounded-lg font-sans shadow active:scale-95 transition-all"
                            >
                              +5
                            </button>
                            <button
                              onClick={() => {
                                updateRankingScore(player.id, player.score + 10);
                                playBeep(900, 0.05);
                              }}
                              title="Adicionar 10 pontos"
                              className="bg-amber-950 hover:bg-amber-900 border border-amber-400/20 text-amber-400 text-[10px] font-bold px-2 py-1 rounded-lg font-sans shadow active:scale-95 transition-all"
                            >
                              +10
                            </button>
                            <button
                              onClick={() => {
                                updateRankingScore(player.id, player.score + 15);
                                playBeep(950, 0.05);
                              }}
                              title="Adicionar 15 pontos"
                              className="bg-green-950 hover:bg-green-900 border border-green-400/20 text-green-400 text-[10px] font-bold px-2 py-1 rounded-lg font-sans shadow active:scale-95 transition-all"
                            >
                              +15
                            </button>
                            <button
                              onClick={() => {
                                updateRankingScore(player.id, Math.max(0, player.score - 5));
                                playBeep(450, 0.05);
                              }}
                              title="Subtrair 5 pontos"
                              className="bg-red-950 hover:bg-red-900 border border-red-400/20 text-red-400 text-[10px] font-bold px-1.5 py-1 rounded-lg font-sans shadow active:scale-95 transition-all"
                            >
                              -5
                            </button>
                            <button
                              onClick={() => removePlayer(player.id)}
                              title="Excluir Participante"
                              className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg text-xs ml-1"
                            >
                              ❌
                            </button>
                          </div>
                        </div>

                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

          </section>

        </div>

      </main>
    </motion.div>
  );
};

export default AdedonhaGame;
