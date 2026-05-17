import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  Settings, 
  User, 
  BarChart3, 
  Play, 
  Zap, 
  Flame, 
  Clock, 
  Target,
  ChevronLeft,
  Coins,
  Shield,
  Star,
  Info,
  Mic,
  ShoppingBag,
  Palette
} from 'lucide-react';
import { Difficulty, GameMode, GameStats, PlayerProfile, GameState } from './types.ts';
import { DIFFICULTY_CONFIG, INITIAL_STATS, INITIAL_PROFILE } from './constants.ts';
import { useLocalStorage, cn } from './lib/utils.ts';

export default function App() {
  const [view, setView] = useState<'splash' | 'lobby' | 'game' | 'stats' | 'profile' | 'leaderboard' | 'settings' | 'store'>('splash');
  const [stats, setStats] = useLocalStorage<GameStats>('neon_stats', INITIAL_STATS);
  const [profile, setProfile] = useLocalStorage<PlayerProfile>('neon_profile', INITIAL_PROFILE);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');

  const simulations = useMemo(() => [
    { name: "CyberDrift", score: 9500, level: 42 },
    { name: "NeonRaider", score: 8200, level: 35 },
    { name: "GlitchFree", score: 7800, level: 31 },
    { name: "EchoVoid", score: 6500, level: 25 },
  ], []);

  const handleStartGame = (difficulty: Difficulty, mode: GameMode) => {
    setSelectedDifficulty(difficulty);
    setSelectedMode(mode);
    setView('game');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30 overflow-hidden relative">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[150px]" />
      </div>

      <AnimatePresence mode="wait">
        {view === 'splash' && (
          <SplashScreen key="splash" onEnter={() => setView('lobby')} profile={profile} />
        )}

        {view === 'lobby' && (
          <LobbyScreen 
            key="lobby"
            onStart={handleStartGame} 
            onViewStats={() => setView('stats')}
            onViewProfile={() => setView('profile')}
            onViewLeaderboard={() => setView('leaderboard')}
            onViewSettings={() => setView('settings')}
            onViewStore={() => setView('store')}
            profile={profile}
            stats={stats}
          />
        )}

        {view === 'store' && (
          <StoreScreen 
            key="store"
            stats={stats}
            setStats={setStats}
            profile={profile}
            setProfile={setProfile}
            onBack={() => setView('lobby')} 
          />
        )}

        {view === 'game' && (
          <GameScreen 
            key="game"
            difficulty={selectedDifficulty}
            mode={selectedMode}
            onExit={() => setView('lobby')}
            stats={stats}
            setStats={setStats}
            profile={profile}
            setProfile={setProfile}
          />
        )}

        {view === 'stats' && (
          <StatsScreen 
            key="stats"
            stats={stats} 
            onBack={() => setView('lobby')} 
          />
        )}

        {view === 'profile' && (
          <ProfileScreen 
            key="profile"
            profile={profile} 
            setProfile={setProfile}
            stats={stats}
            onBack={() => setView('lobby')} 
          />
        )}

        {view === 'leaderboard' && (
          <LeaderboardScreen 
            key="leaderboard"
            simulations={simulations} 
            onBack={() => setView('lobby')} 
          />
        )}

        {view === 'settings' && (
          <SettingsScreen 
            key="settings"
            onBack={() => setView('lobby')} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SplashScreen({ onEnter, profile }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      className="flex flex-col items-center justify-center min-h-screen relative z-10 px-6 text-center"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <div className="w-24 h-24 bg-cyan-500 rounded-2xl rotate-12 flex items-center justify-center shadow-[0_0_40px_rgba(6,182,212,0.5)] mb-4 mx-auto">
          <Zap className="w-12 h-12 text-[#050505] fill-current" />
        </div>
        <h1 className="text-7xl md:text-8xl font-black italic tracking-tighter leading-none mb-2">
          NEON<br />GUESS
        </h1>
        <p className="text-cyan-400 font-mono tracking-widest text-sm uppercase">Neural Pattern Matching System</p>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(6,182,212,0.6)' }}
        whileTap={{ scale: 0.95 }}
        onClick={onEnter}
        className="px-12 py-5 bg-cyan-500 text-[#050505] font-black text-2xl skew-x-[-10deg] hover:bg-cyan-400 transition-colors"
      >
        <span className="skew-x-[10deg] block">INITIALIZE</span>
      </motion.button>
      
      <div className="absolute bottom-10 text-zinc-500 font-mono text-[10px] uppercase tracking-tighter">
        Ver 2.4.0 // User: {profile.name} // Connection: Secure
      </div>
    </motion.div>
  );
}

function LobbyScreen({ onStart, onViewStats, onViewProfile, onViewLeaderboard, onViewSettings, onViewStore, profile, stats }: any) {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [mode, setMode] = useState<GameMode>('classic');
  const [recommendation, setRecommendation] = useState<string>('');

  useEffect(() => {
    const fetchRec = async () => {
      try {
        const res = await fetch('/api/ai/recommendation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stats })
        });
        const data = await res.json();
        setRecommendation(data.recommendation);
      } catch (e) {
        setRecommendation('SYNC_DATA: Objective is to penetrate the easy-tier firewall first.');
      }
    };
    fetchRec();
  }, []);

  const modes = [
    { id: 'classic', name: 'Classic', icon: Target, desc: 'Pure guessing' },
    { id: 'timer', name: 'Time Attack', icon: Clock, desc: 'Beat the clock' },
    { id: 'survival', name: 'Survival', icon: Shield, desc: 'Harder targets every win' },
    { id: 'endless', name: 'Endless', icon: Flame, desc: 'Constant scaling' },
  ];

  const difficulties = [
    { id: 'easy', label: 'EASY', range: '1-10' },
    { id: 'medium', label: 'MED', range: '1-50' },
    { id: 'hard', label: 'HARD', range: '1-100' },
    { id: 'extreme', label: 'EXT', range: '1-1000' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-6 md:p-12 max-w-7xl mx-auto min-h-screen z-10 relative"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h2 className="text-4xl font-black italic tracking-tight">OPERATIONS</h2>
          <div className="flex items-center gap-3 mt-2">
            <div className="px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 font-mono text-[10px] rounded uppercase">Lvl {stats.level}</div>
            <div className="flex items-center gap-1 text-zinc-400 font-mono text-[10px] uppercase">
              <Coins className="w-3 h-3 text-yellow-500" />
              {stats.coins} Cr
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <NavButton icon={ShoppingBag} label="Store" onClick={onViewStore} />
          <NavButton icon={User} label="Profile" onClick={onViewProfile} />
          <NavButton icon={BarChart3} label="Stats" onClick={onViewStats} />
          <NavButton icon={Trophy} label="Rank" onClick={onViewLeaderboard} />
          <NavButton icon={Settings} label="Config" onClick={onViewSettings} />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 flex flex-col gap-8">
          <section>
            <h3 className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <span className="w-1 h-1 bg-yellow-500 rounded-full" /> Intelligence / Intelligence
            </h3>
            <div className="bg-white/5 border border-white/10 p-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 text-[8px] font-mono text-yellow-500/50 uppercase">Daily Directive</div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-yellow-500/10 rounded flex items-center justify-center">
                  <Star className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <div className="text-sm font-bold uppercase">Daily Breach Challenge</div>
                  <div className="text-[10px] font-mono text-zinc-500">Reach Survival Level 5 today for +1000 XP bonus.</div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <span className="w-1 h-1 bg-cyan-500 rounded-full" /> Selection / Mode
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {modes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={cn(
                    "flex items-center gap-4 p-5 border text-left transition-all relative overflow-hidden group",
                    mode === m.id 
                      ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.1)]" 
                      : "bg-white/5 border-white/10 text-zinc-400 hover:border-white/20"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 flex items-center justify-center rounded-lg font-bold",
                    mode === m.id ? "bg-cyan-500 text-[#050505]" : "bg-white/5 text-white/50 group-hover:text-white"
                  )}>
                    <m.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-lg font-bold uppercase tracking-tight">{m.name}</div>
                    <div className="text-xs opacity-60 font-mono">{m.desc}</div>
                  </div>
                  {mode === m.id && (
                    <motion.div 
                      layoutId="active-mode" 
                      className="absolute right-[-10px] top-[-10px] w-12 h-12 bg-cyan-500/20 rotate-45 border-l border-b border-cyan-500/50" 
                    />
                  )}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <span className="w-1 h-1 bg-purple-500 rounded-full" /> Selection / Difficulty
            </h3>
            <div className="flex flex-wrap gap-3">
              {difficulties.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDifficulty(d.id as any)}
                  className={cn(
                    "px-6 py-4 flex flex-col items-center border transition-all min-w-[100px]",
                    difficulty === d.id 
                      ? "bg-purple-500/10 border-purple-500 text-purple-400" 
                      : "bg-white/5 border-white/10 text-zinc-400 hover:border-white/20"
                  )}
                >
                  <span className="text-lg font-black italic">{d.label}</span>
                  <span className="text-[10px] font-mono opacity-50">{d.range}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white/5 border border-white/10 p-8 flex flex-col h-full relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
               <Zap className="w-32 h-32" />
             </div>
             
             <div className="relative z-10 flex flex-col h-full">
               <div className="mb-8">
                 <h4 className="text-xs font-mono text-cyan-500 mb-1">CURRENT MISSION</h4>
                 <div className="text-2xl font-bold uppercase tracking-tighter leading-none mb-4">
                   {mode} BREACH // {difficulty}
                 </div>
                 <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                   {recommendation || "Target requires deep neural simulation. Range restricted to " + (difficulties.find(d => d.id === difficulty)?.range) + ". Precision is mandatory."}
                 </p>
                 
                 <div className="space-y-3">
                    <MissionDetail label="XP Reward" value={`${DIFFICULTY_CONFIG[difficulty].xpMult * 100}`} color="text-cyan-400" />
                    <MissionDetail label="Base Multiplier" value={`x${DIFFICULTY_CONFIG[difficulty].xpMult}`} color="text-yellow-500" />
                    <MissionDetail label="Attempts" value={`${DIFFICULTY_CONFIG[difficulty].attempts}`} color="text-purple-400" />
                 </div>
               </div>

               <div className="mt-auto pt-8">
                 <button 
                  onClick={() => onStart(difficulty, mode)}
                  className="w-full py-5 bg-white text-[#050505] font-black text-xl hover:bg-cyan-400 hover:text-black transition-all flex items-center justify-center gap-3 group"
                 >
                   ENGAGE <Play className="w-5 h-5 fill-current group-hover:translate-x-1 transition-transform" />
                 </button>
               </div>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function NavButton({ icon: Icon, label, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className="p-3 bg-white/5 hover:bg-cyan-500 text-zinc-400 hover:text-black transition-all rounded group relative"
    >
      <Icon className="w-5 h-5" />
      <span className="absolute bottom-[-20px] left-1/2 -translate-x-1/2 text-[8px] font-mono uppercase opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400 whitespace-nowrap">
        {label}
      </span>
    </button>
  );
}

function MissionDetail({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="flex justify-between items-center border-b border-white/5 pb-2">
      <span className="text-[10px] font-mono text-zinc-500 uppercase">{label}</span>
      <span className={cn("font-bold text-sm", color)}>{value}</span>
    </div>
  );
}

function GameScreen({ difficulty, mode, onExit, stats, setStats, profile, setProfile }: any) {
  const [survivalLevel, setSurvivalLevel] = useState(1);
  const currentMaxAttempts = mode === 'survival' 
    ? Math.max(2, DIFFICULTY_CONFIG[difficulty].attempts - (survivalLevel - 1)) 
    : DIFFICULTY_CONFIG[difficulty].attempts;

  const [gameState, setGameState] = useState<GameState>({
    target: Math.floor(Math.random() * DIFFICULTY_CONFIG[difficulty].range[1]) + DIFFICULTY_CONFIG[difficulty].range[0],
    range: DIFFICULTY_CONFIG[difficulty].range,
    attemptsRemaining: currentMaxAttempts,
    maxAttempts: currentMaxAttempts,
    history: [],
    status: 'playing',
    startTime: Date.now(),
    hints: [],
    combo: 0
  });

  const [guess, setGuess] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [timer, setTimer] = useState(mode === 'timer' ? 30 : 0);

  useEffect(() => {
    // Sync max attempts when survival level changes
    setGameState(s => ({ ...s, attemptsRemaining: currentMaxAttempts, maxAttempts: currentMaxAttempts }));
  }, [survivalLevel, currentMaxAttempts]);

  useEffect(() => {
    let interval: any;
    if (gameState.status === 'playing') {
      interval = setInterval(() => {
        if (mode === 'timer') {
          setTimer(t => {
            if (t <= 1) {
              handleGameOver('lost');
              return 0;
            }
            return t - 1;
          });
        } else {
          setTimer(t => t + 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.status, mode]);

  const handleGameOver = (status: 'won' | 'lost', comboMult = 1) => {
    const timeUsed = mode === 'timer' ? 30 - timer : timer;
    const finalState = { ...gameState, status, endTime: Date.now() };
    setGameState(finalState);

    if (status === 'won') {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#a855f7', '#ffffff']
      });
      if (window.navigator.vibrate) window.navigator.vibrate([100, 50, 100]);
    } else {
      if (window.navigator.vibrate) window.navigator.vibrate(200);
    }
    
    const config = DIFFICULTY_CONFIG[difficulty];
    const xpGained = status === 'won' ? config.xpMult * 100 * comboMult : 20;
    const coinsGained = status === 'won' ? config.xpMult * 10 * comboMult : 0;

    const newStats = { ...stats };
    newStats.totalGuesses += gameState.history.length + (status === 'won' ? 1 : 0);
    if (status === 'won') {
      newStats.wins += 1;
      newStats.correctGuesses += 1;
      newStats.xp += xpGained;
      newStats.coins += coinsGained;
      if (timeUsed < newStats.fastestGuessSecs) newStats.fastestGuessSecs = timeUsed;
    } else {
      newStats.losses += 1;
    }
    
    const nextLevelXp = newStats.level * 1000;
    if (newStats.xp >= nextLevelXp) {
      newStats.level += 1;
    }
    
    setStats(newStats);
    setShowResult(true);
  };

  const handleGuess = async () => {
    const num = parseInt(guess);
    if (isNaN(num) || num < gameState.range[0] || num > gameState.range[1]) return;
    
    if (window.navigator.vibrate) window.navigator.vibrate(20);
    
    if (num === gameState.target) {
      // Combo logic
      const used = gameState.history.length + 1;
      let comboMult = 1;
      if (used <= 3) comboMult = 2;
      if (used === 1) comboMult = 5;
      
      handleGameOver('won', comboMult);
    } else {
      const nextAttempts = gameState.attemptsRemaining - 1;
      const nextHistory = [...gameState.history, num];
      
      if (nextAttempts <= 0) {
        setGameState(s => ({ ...s, attemptsRemaining: 0, history: nextHistory }));
        handleGameOver('lost');
      } else {
        setGameState(s => ({ ...s, attemptsRemaining: nextAttempts, history: nextHistory }));
        setGuess('');
        getAiHint(num, gameState.target, nextHistory);
      }
    }
  };

  const getAiHint = async (lastGuess: number, target: number, history: number[]) => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai/hints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: lastGuess, target, history, mode, difficulty })
      });
      const data = await res.json();
      setGameState(s => ({ ...s, lastAiHint: data.hint }));
    } catch (e) {
      const hint = lastGuess < target ? "Higher. Temperature rising." : "Lower. System cooling.";
      setGameState(s => ({ ...s, lastAiHint: hint }));
    } finally {
      setLoadingAi(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Neural voice link not available in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      const match = speechToText.match(/\d+/);
      if (match) {
        setGuess(match[0]);
      }
    };
  };

  return (
    <div className="p-6 h-screen flex flex-col z-10 relative">
      <header className="flex justify-between items-center mb-8">
        <button onClick={onExit} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors uppercase font-mono text-xs">
          <ChevronLeft className="w-4 h-4" /> Terminate Mission
        </button>
        <div className="flex gap-8 items-center">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Sync Error Rate</span>
              <span className="text-xl font-bold font-mono text-cyan-400">{(gameState.history.length / gameState.maxAttempts * 100).toFixed(0)}%</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Timeline</span>
              <span className={cn("text-xl font-bold font-mono", mode === 'timer' && timer < 10 ? "text-red-500 animate-pulse" : "text-white")}>
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </span>
            </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
        <motion.div 
          className="w-full text-center mb-12"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="inline-flex gap-2 mb-4">
            {Array.from({ length: gameState.maxAttempts }).map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "h-1 w-6 transition-all duration-500",
                  i < gameState.attemptsRemaining ? "bg-cyan-500" : "bg-white/10"
                )} 
              />
            ))}
          </div>
          <h2 className="text-xl font-mono uppercase tracking-[0.3em] text-zinc-400">Target Range: {gameState.range[0]} - {gameState.range[1]}</h2>
        </motion.div>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div className="space-y-8">
            <div className="relative">
              <input 
                type="number" 
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGuess()}
                placeholder="000"
                autoFocus
                className="w-full bg-white/5 border-2 border-white/10 p-8 text-6xl md:text-8xl font-black italic text-center focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-white/5"
              />
              <div className="absolute top-0 right-0 p-2 text-[10px] font-mono text-zinc-600 uppercase">Entry Port</div>
              <button 
                onClick={startVoiceInput}
                className="absolute left-4 bottom-4 p-2 text-zinc-500 hover:text-cyan-400 transition-colors"
                title="Voice Input (Neural Sync)"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>

            <button 
              onClick={handleGuess}
              disabled={gameState.status !== 'playing' || !guess}
              className="w-full py-6 bg-cyan-500 text-black font-black text-2xl hover:bg-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
            >
              <div className="relative z-10">TRANSMIT GUESS</div>
              <motion.div 
                className="absolute inset-0 bg-white/20 translate-x-[-100%]"
                animate={{ translateX: guess ? '0%' : '-100%' }}
                transition={{ type: 'spring', damping: 20 }}
              />
            </button>

            <AnimatePresence mode="wait">
              {gameState.lastAiHint && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="p-6 bg-white/5 border border-white/10 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-2 text-[8px] font-mono text-cyan-500/50 uppercase">Neural Feedback</div>
                  <p className="text-cyan-400 font-mono text-sm uppercase italic leading-relaxed">
                    "{gameState.lastAiHint}"
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="h-full flex flex-col">
            <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 flex items-center justify-between">
              <span>Sync Log</span>
              <span>Attempts Left: {gameState.attemptsRemaining}</span>
            </h3>
            <div className="flex-1 bg-white/[0.02] border border-white/5 p-4 overflow-y-auto space-y-2 max-h-[300px] md:max-h-none custom-scrollbar">
              <AnimatePresence initial={false}>
                {gameState.history.slice().reverse().map((h, i) => (
                  <motion.div 
                    key={gameState.history.length - i}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="flex justify-between items-center bg-white/5 p-3 border-l-2 border-red-500/50"
                  >
                    <span className="font-mono text-xs text-zinc-500">#{gameState.history.length - i}</span>
                    <span className="text-xl font-bold italic">{h}</span>
                    <span className="text-[10px] font-mono uppercase text-red-500/70">Mismatched</span>
                  </motion.div>
                ))}
                {gameState.history.length === 0 && (
                  <div className="h-full flex items-center justify-center text-zinc-600 font-mono text-xs uppercase animate-pulse">
                    Waiting for neural input...
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showResult && (
          <ResultPortal 
            gameState={gameState} 
            difficulty={difficulty} 
            mode={mode}
            survivalLevel={survivalLevel}
            onClose={() => {
              setShowResult(false);
              onExit();
            }} 
            onRetry={() => {
               if (gameState.status === 'won' && mode === 'survival') {
                 setSurvivalLevel(sl => sl + 1);
               }
               setShowResult(false);
               setGameState({
                target: Math.floor(Math.random() * DIFFICULTY_CONFIG[difficulty].range[1]) + DIFFICULTY_CONFIG[difficulty].range[0],
                range: DIFFICULTY_CONFIG[difficulty].range,
                attemptsRemaining: currentMaxAttempts,
                maxAttempts: currentMaxAttempts,
                history: [],
                status: 'playing',
                startTime: Date.now(),
                hints: [],
                combo: 0
              });
              setGuess('');
              setTimer(mode === 'timer' ? 30 : 0);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultPortal({ gameState, difficulty, onClose, onRetry, mode, survivalLevel }: any) {
  const won = gameState.status === 'won';
  const config = DIFFICULTY_CONFIG[difficulty];
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#050505]/90 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className={cn(
          "max-w-md w-full p-8 border shadow-2xl relative overflow-hidden",
          won ? "bg-cyan-900/20 border-cyan-500/50" : "bg-red-900/20 border-red-500/50"
        )}
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          {won ? <Trophy className="w-32 h-32 text-cyan-500" /> : <Shield className="w-32 h-32 text-red-500" />}
        </div>

        <div className="relative z-10 text-center">
          {mode === 'survival' && won && (
            <div className="bg-cyan-500 text-black font-mono text-[10px] px-2 py-0.5 inline-block mb-4 uppercase">Survival Level {survivalLevel} Reached</div>
          )}
          <div className={cn(
            "text-6xl font-black italic tracking-tighter mb-2",
            won ? "text-cyan-400" : "text-red-500"
          )}>
            {won ? "MISSION SUCCESS" : "MISSION FAILED"}
          </div>
          <p className="text-zinc-400 font-mono text-xs uppercase tracking-widest mb-8">
            Result code: {won ? 'NEURAL_SYNC_COMPLETE' : 'DATA_CORRUPTION_DETECTED'}
          </p>

          <div className="space-y-4 mb-10">
            <div className="flex justify-between items-center text-zinc-500 font-mono text-xs uppercase border-b border-white/5 pb-2">
              <span>Secret Number</span>
              <span className="text-white text-lg font-bold">{gameState.target}</span>
            </div>
            <div className="flex justify-between items-center text-zinc-500 font-mono text-xs uppercase border-b border-white/5 pb-2">
              <span>Attempts Recorded</span>
              <span className="text-white text-lg font-bold">{gameState.history.length + (won ? 1 : 0)}</span>
            </div>
             <div className="flex justify-between items-center text-zinc-500 font-mono text-xs uppercase border-b border-white/5 pb-2">
              <span>XP EARNED</span>
              <span className="text-cyan-400 text-lg font-bold">+{won ? config.xpMult * 100 : 20}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={onClose}
              className="py-4 bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10"
            >
              LOBBY
            </button>
            <button 
              onClick={onRetry}
              className={cn(
                "py-4 text-black font-black transition-all",
                won ? "bg-cyan-500 hover:bg-cyan-400" : "bg-red-500 hover:bg-red-400"
              )}
            >
              {won && mode === 'survival' ? "NEXT LEVEL" : "RE-INITIATE"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatsScreen({ stats, onBack }: any) {
  const metrics = [
    { label: 'Wins', value: stats.wins, icon: Trophy, color: 'text-yellow-500' },
    { label: 'Losses', value: stats.losses, icon: Info, color: 'text-red-500' },
    { label: 'Accuracy', value: `${stats.accuracy}%`, icon: Target, color: 'text-cyan-500' },
    { label: 'Best Time', value: stats.fastestGuessSecs === Infinity ? 'N/A' : `${stats.fastestGuessSecs}s`, icon: Clock, color: 'text-purple-500' },
    { label: 'Total XP', value: stats.xp, icon: Zap, color: 'text-cyan-400' },
    { label: 'Level', value: stats.level, icon: Star, color: 'text-yellow-400' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-12 max-w-4xl mx-auto min-h-screen z-10 relative"
    >
      <header className="mb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors uppercase font-mono text-xs mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to Base
        </button>
        <h2 className="text-5xl font-black italic tracking-tighter">ARCHIVE / STATS</h2>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {metrics.map((m, i) => (
          <div key={i} className="bg-white/5 border border-white/10 p-6 flex flex-col gap-4">
            <m.icon className={cn("w-6 h-6", m.color)} />
            <div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{m.label}</div>
              <div className="text-3xl font-black italic">{m.value}</div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ProfileScreen({ profile, setProfile, stats, onBack }: any) {
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(profile.name);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-6 md:p-12 max-w-4xl mx-auto min-h-screen z-10 relative"
    >
      <header className="mb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors uppercase font-mono text-xs mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to Base
        </button>
        <h2 className="text-5xl font-black italic tracking-tighter">OPERATOR PROFILE</h2>
      </header>

      <div className="bg-white/5 border border-white/10 p-8 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-40 h-40 bg-zinc-800 border-4 border-cyan-500 rounded-full flex items-center justify-center overflow-hidden relative group">
          <User className="w-20 h-20 text-zinc-700" />
        </div>

        <div className="flex-1 text-center md:text-left">
          {editingName ? (
            <div className="flex gap-2">
              <input 
                value={newName} 
                onChange={(e) => setNewName(e.target.value)}
                className="bg-zinc-900 border border-cyan-500 p-2 text-2xl font-black italic focus:outline-none"
              />
              <button 
                onClick={() => {
                  setProfile({ ...profile, name: newName });
                  setEditingName(false);
                }}
                className="bg-cyan-500 text-black px-4 py-2 font-bold"
              >
                SAVE
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <h3 className="text-4xl font-black italic tracking-tighter hover:text-cyan-400 cursor-pointer transition-colors" onClick={() => setEditingName(true)}>
                {profile.name}
              </h3>
            </div>
          )}
          <p className="font-mono text-cyan-500/60 uppercase text-xs mt-1">Class: Neural Specialist // ID: {profile.avatarId}</p>
          
          <div className="mt-8 flex gap-4 overflow-x-auto pb-4">
             <AchievementBadge name="Early Adopter" date="2026.05.17" />
             <AchievementBadge name="First Sync" date="2026.05.17" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AchievementBadge({ name, date }: any) {
  return (
    <div className="min-w-[120px] p-4 border bg-cyan-500/10 border-cyan-500/30 flex flex-col items-center gap-2">
      <div className="w-10 h-10 rounded bg-cyan-500/20 flex items-center justify-center">
        <Star className="w-5 h-5 text-cyan-500" />
      </div>
      <div className="text-[10px] font-black italic tracking-tighter text-center">{name}</div>
      <div className="text-[8px] font-mono text-zinc-500">{date}</div>
    </div>
  );
}

function LeaderboardScreen({ simulations, onBack }: any) {
  const [stats] = useLocalStorage<GameStats>('neon_stats', INITIAL_STATS);
  const [profile] = useLocalStorage<PlayerProfile>('neon_profile', INITIAL_PROFILE);
  
  const allRankings = useMemo(() => {
    const list = [...simulations, { name: profile.name, score: stats.xp, level: stats.level, isPlayer: true }];
    return list.sort((a, b) => b.score - a.score);
  }, [simulations, stats, profile]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-6 md:p-12 max-w-4xl mx-auto min-h-screen z-10 relative"
    >
       <header className="mb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors uppercase font-mono text-xs mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to Base
        </button>
        <h2 className="text-5xl font-black italic tracking-tighter uppercase tracking-[-0.05em]">GLOBAL_RANKINGS</h2>
      </header>

      <div className="space-y-4">
        {allRankings.map((s, i) => (
          <div key={i} className={cn(
            "bg-white/5 border border-white/10 p-6 flex justify-between items-center group transition-all",
            s.isPlayer ? "border-cyan-500 bg-cyan-500/5" : "hover:border-white/20"
          )}>
            <div className="flex items-center gap-6">
              <span className={cn(
                "text-4xl font-black italic",
                s.isPlayer ? "text-cyan-500" : "text-zinc-700"
              )}>#{i + 1}</span>
              <div>
                <div className="text-xl font-bold uppercase">{s.name} {s.isPlayer && "(YOU)"}</div>
                <div className="text-xs font-mono text-zinc-500 uppercase">Neural Rank: {s.level}</div>
              </div>
            </div>
            <div className="text-3xl font-black italic text-cyan-400">{s.score} <span className="text-[10px] font-mono text-zinc-500 align-middle">CP</span></div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function SettingsScreen({ onBack }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 md:p-12 max-w-2xl mx-auto min-h-screen z-10 relative"
    >
       <header className="mb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors uppercase font-mono text-xs mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to Base
        </button>
        <h2 className="text-5xl font-black italic tracking-tighter uppercase">SYSTEM_CONFIG</h2>
      </header>

      <div className="space-y-8">
        <SettingToggle label="Neural SFX" description="Haptic feedback & audio pulses" active />
        <SettingToggle label="Ambient Loop" description="Cyber-synths background music" />
        <SettingToggle label="AI Assistance" description="Advanced neural hints from Gemini" active />
        <SettingToggle label="High Contrast" description="Enhanced UI visibility" />
      </div>
    </motion.div>
  );
}

function SettingToggle({ label, description, active }: { label: string, description: string, active?: boolean }) {
  const [isOn, setIsOn] = useState(active);
  return (
    <div className="flex justify-between items-center bg-white/5 p-4 border border-white/5">
      <div className="mr-4">
        <div className="text-xl font-bold uppercase">{label}</div>
        <div className="text-xs font-mono text-zinc-500">{description}</div>
      </div>
      <button 
        onClick={() => setIsOn(!isOn)}
        className={cn(
          "w-14 h-8 p-1 transition-all flex items-center relative rounded-full",
          isOn ? "bg-cyan-500" : "bg-white/10"
        )}
      >
        <motion.div 
          animate={{ x: isOn ? 24 : 0 }}
          className="h-6 w-6 bg-white shadow-sm rounded-full"
        />
      </button>
    </div>
  );
}

function StoreScreen({ stats, setStats, profile, setProfile, onBack }: any) {
  const items = [
    { id: 'theme-obsidian', name: 'Obsidian Void', type: 'theme', price: 500, icon: Palette },
    { id: 'theme-matrix', name: 'Matrix Pulse', type: 'theme', price: 1000, icon: Palette },
    { id: 'theme-lunar', name: 'Lunar Eclipse', type: 'theme', price: 1500, icon: Palette },
    { id: 'theme-gold', name: 'Golden Sovereign', type: 'theme', price: 5000, icon: Palette },
    { id: 'avatar-skull', name: 'Ghost Rider', type: 'avatar', price: 200, icon: User },
    { id: 'avatar-dragon', name: 'Dragon Core', type: 'avatar', price: 800, icon: User },
  ];

  const handlePurchase = (item: any) => {
    if (stats.coins >= item.price) {
      setStats({ ...stats, coins: stats.coins - item.price });
      if (item.type === 'theme') {
        setProfile({ ...profile, unlockedThemes: [...profile.unlockedThemes, item.id] });
      } else {
        setProfile({ ...profile, achievements: [...profile.achievements, item.name] });
      }
    } else {
      alert("Insufficient Neural Credits.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-6 md:p-12 max-w-4xl mx-auto min-h-screen z-10 relative"
    >
       <header className="mb-12">
        <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors uppercase font-mono text-xs mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to Base
        </button>
        <div className="flex justify-between items-end">
          <h2 className="text-5xl font-black italic tracking-tighter uppercase">NEURAL_MARKET</h2>
          <div className="flex items-center gap-2 text-yellow-500 font-mono text-xl font-bold">
            <Coins className="w-6 h-6" /> {stats.coins} Cr
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => {
          const isOwned = profile.unlockedThemes.includes(item.id) || profile.achievements.includes(item.name);
          return (
            <div key={item.id} className="bg-white/5 border border-white/10 p-6 flex justify-between items-center transition-all hover:bg-white/[0.07]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/5 rounded flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <div className="text-lg font-bold uppercase">{item.name}</div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">{item.type}</div>
                </div>
              </div>
              
              <button 
                onClick={() => !isOwned && handlePurchase(item)}
                disabled={isOwned}
                className={cn(
                  "px-6 py-2 font-bold uppercase tracking-tight transition-all",
                  isOwned ? "bg-zinc-800 text-zinc-500 cursor-default" : "bg-cyan-500 text-black hover:bg-cyan-400"
                )}
              >
                {isOwned ? "EQUIPPED" : `${item.price} Cr`}
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
