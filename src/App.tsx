import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bird, 
  Coins, 
  Trophy, 
  Store, 
  Home, 
  Play, 
  Plus, 
  Trash2, 
  Heart, 
  Zap, 
  TrendingUp,
  Camera,
  ChevronRight,
  Info,
  Clock, // Added Clock for training
  Dumbbell // Added Dumbbell for training
} from 'lucide-react';
import { Pigeon, GameState } from './types';
import { INITIAL_PIGEONS, PIGEON_TYPES, MAX_STAMINA, MAX_SPEED, TRAINING_COST, TRAINING_DURATION, TRAINING_BOOST } from './constants';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('kabootar_baazi_state');
    return saved ? JSON.parse(saved) : {
      coins: 500,
      pigeons: INITIAL_PIGEONS,
      wins: 0,
      losses: 0
    };
  });

  const [activeTab, setActiveTab] = useState<'loft' | 'baazi' | 'bazaar' | 'taleem'>('loft');
  const [selectedPigeon, setSelectedPigeon] = useState<Pigeon | null>(null);
  const [isBattleInProgress, setIsBattleInProgress] = useState(false);
  const [battleResult, setBattleResult] = useState<{ winner: 'player' | 'enemy' | 'draw', log: string[] } | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('kabootar_baazi_state', JSON.stringify(gameState));
  }, [gameState]);

  // Check for completed training every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      
      setGameState(prev => {
        let hasFinishedTraining = false;
        const updatedPigeons = prev.pigeons.map(p => {
          if (p.trainingUntil && now >= p.trainingUntil) {
            hasFinishedTraining = true;
            const boost = TRAINING_BOOST;
            return {
              ...p,
              stamina: p.trainingType === 'stamina' ? Math.min(p.stamina + boost, MAX_STAMINA) : p.stamina,
              speed: p.trainingType === 'speed' ? Math.min(p.speed + boost, MAX_SPEED) : p.speed,
              experience: p.experience + 20,
              trainingUntil: undefined,
              trainingType: undefined
            };
          }
          return p;
        });

        if (hasFinishedTraining) {
          // Use setTimeout to avoid side effect in updater
          setTimeout(() => showNotification("Taleem mukammal ho gayi! (Training complete)"), 0);
          return { ...prev, pigeons: updatedPigeons };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const buyPigeon = (type: typeof PIGEON_TYPES[0]) => {
    if (gameState.coins < type.cost) {
      showNotification("Paisa kum hai! (Not enough coins)");
      return;
    }

    const newPigeon: Pigeon = {
      id: Math.random().toString(36).substr(2, 9),
      name: `Kabootar #${gameState.pigeons.length + 1}`,
      type: type.name,
      stamina: type.baseStamina,
      speed: type.baseSpeed,
      experience: 0,
      isReady: true
    };

    setGameState(prev => ({
      ...prev,
      coins: prev.coins - type.cost,
      pigeons: [...prev.pigeons, newPigeon]
    }));
    showNotification(`${type.name} khareed liya! (Bought ${type.name})`);
  };

  const sellPigeon = (id: string) => {
    const pigeon = gameState.pigeons.find(p => p.id === id);
    if (!pigeon) return;

    setGameState(prev => ({
      ...prev,
      coins: prev.coins + 50,
      pigeons: prev.pigeons.filter(p => p.id !== id)
    }));
    showNotification("Kabootar bech diya! (Sold pigeon)");
  };

  const feedPigeon = (id: string) => {
    if (gameState.coins < 20) {
      showNotification("Paisa kum hai!");
      return;
    }

    setGameState(prev => ({
      ...prev,
      coins: prev.coins - 20,
      pigeons: prev.pigeons.map(p => {
        if (p.id === id) {
          return { ...p, stamina: Math.min(p.stamina + 30, MAX_STAMINA) };
        }
        return p;
      })
    }));
    showNotification("Daana khila diya! (Fed the pigeon)");
  };

  const startTraining = (id: string, type: 'speed' | 'stamina') => {
    const pigeon = gameState.pigeons.find(p => p.id === id);
    if (!pigeon) return;

    if (gameState.coins < TRAINING_COST) {
      showNotification("Taleem k liye paise chahiye! (Not enough coins for training)");
      return;
    }

    if (pigeon.trainingUntil) {
      showNotification("Pehly hi taleem jaari hai! (Already training)");
      return;
    }

    setGameState(prev => ({
      ...prev,
      coins: prev.coins - TRAINING_COST,
      pigeons: prev.pigeons.map(p => {
        if (p.id === id) {
          return {
            ...p,
            trainingUntil: Date.now() + TRAINING_DURATION,
            trainingType: type
          };
        }
        return p;
      })
    }));
    showNotification(`${type === 'speed' ? 'Raftaar' : 'Dum'} ki taleem shuru! (Training started)`);
  };

  const startBaazi = () => {
    if (!selectedPigeon) return;
    if (selectedPigeon.stamina < 20) {
      showNotification("Kabootar thaka hua hai! (Pigeon is too tired)");
      return;
    }
    if (selectedPigeon.trainingUntil) {
      showNotification("Aapka kabootar abhi taleem lay raha hai! (Pigeon is currently training)");
      return;
    }

    setIsBattleInProgress(true);
    setBattleResult(null);

    // Simulate Battle
    setTimeout(() => {
      const playerStr = (selectedPigeon.stamina * 0.6) + (selectedPigeon.speed * 0.4) + (Math.random() * 20);
      const enemyStr = 40 + (Math.random() * 50);

      let winner: 'player' | 'enemy' | 'draw';
      let log: string[] = [];
      let capturedPigeon: Pigeon | null = null;

      if (playerStr > enemyStr + 15) {
        winner = 'player';
        log = ["Uran shuru hui!", "Aapka kabootar bhot ooncha gaya...", "Dushman ka kabootar dab gaya!", "🔥 AAP NE DUSHMAN KA KABOOTAR PAKAR LIYA!"];
        
        // Capture logic
        const randomType = PIGEON_TYPES[Math.floor(Math.random() * PIGEON_TYPES.length)];
        capturedPigeon = {
          id: Math.random().toString(36).substr(2, 9),
          name: `Pakar-hua ${randomType.name}`,
          type: randomType.name,
          stamina: 30,
          speed: randomType.baseSpeed,
          experience: 0,
          isReady: true
        };
      } else if (playerStr > enemyStr + 5) {
        winner = 'player';
        log = ["Uran shuru hui!", "Aapka kabootar ooncha gaya...", "Dushman piche reh gaya!", "🏆 BAAZI JEET GAYE!"];
      } else if (enemyStr > playerStr + 5) {
        winner = 'enemy';
        log = ["Hawa tez thi!", "Dushman ka kabootar tez nikla...", "Aapka kabootar thak gaya.", "💀 BAAZI HAAR GAYE."];
      } else {
        winner = 'draw';
        log = ["Dono barabar urey!", "Shaam ho gayi...", "Faisla nahi ho saka.", "🤝 DRAW!"];
      }

      setBattleResult({ winner, log });
      setIsBattleInProgress(false);

      setGameState(prev => ({
        ...prev,
        coins: winner === 'player' ? prev.coins + 100 : (winner === 'draw' ? prev.coins + 20 : prev.coins),
        wins: winner === 'player' ? prev.wins + 1 : prev.wins,
        losses: winner === 'enemy' ? prev.losses + 1 : prev.losses,
        pigeons: [
          ...prev.pigeons.map(p => {
            if (p.id === selectedPigeon.id) {
              return {
                ...p,
                stamina: Math.max(p.stamina - 20, 0),
                experience: winner === 'player' ? p.experience + 10 : p.experience + 2
              };
            }
            return p;
          }),
          ...(capturedPigeon ? [capturedPigeon] : [])
        ]
      }));
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-warm-bg flex flex-col md:flex-row overflow-hidden relative">
      {/* Background Atmosphere Overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none z-0">
        <div className="absolute top-10 left-10 w-64 h-64 border-2 border-olive rounded-full" />
        <div className="absolute bottom-10 right-10 w-96 h-96 border-4 border-terracotta rounded-full" />
      </div>

      {/* Sidebar Navigation */}
      <nav className="w-full md:w-24 bg-olive border-r border-olive/20 flex flex-row md:flex-col items-center justify-center p-4 gap-8 z-20">
        <div className="hidden md:block mb-8">
          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
            <Bird className="text-white" size={24} />
          </div>
        </div>
        
        <NavButton 
          active={activeTab === 'loft'} 
          onClick={() => setActiveTab('loft')} 
          icon={<Home />} 
          label="Chhat" 
        />
        <NavButton 
          active={activeTab === 'taleem'} 
          onClick={() => setActiveTab('taleem')} 
          icon={<Dumbbell />} 
          label="Taleem" 
        />
        <NavButton 
          active={activeTab === 'baazi'} 
          onClick={() => { setActiveTab('baazi'); setSelectedPigeon(null); setBattleResult(null); }} 
          icon={<Play />} 
          label="Baazi" 
        />
        <NavButton 
          active={activeTab === 'bazaar'} 
          onClick={() => setActiveTab('bazaar')} 
          icon={<Store />} 
          label="Bazaar" 
        />
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10 z-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-olive tracking-tight drop-shadow-sm">
              Kabootar Baazi
            </h1>
            <p className="text-stone-500 font-serif italic mt-2 text-lg">Sky is the limit.</p>
          </div>
          
          <div className="flex gap-6 items-center">
            <div className="bg-white/80 backdrop-blur px-5 py-3 rounded-2xl border border-stone-200 flex items-center gap-3 shadow-sm">
              <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-yellow-900">
                <Coins size={18} />
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider font-bold text-stone-400">Paisa</span>
                <span className="text-xl font-bold font-mono">{gameState.coins}</span>
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur px-5 py-3 rounded-2xl border border-stone-200 flex items-center gap-3 shadow-sm">
              <div className="w-8 h-8 bg-olive rounded-full flex items-center justify-center text-white">
                <Trophy size={18} />
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider font-bold text-stone-400">Records</span>
                <span className="text-xl font-bold font-mono">{gameState.wins} - {gameState.losses}</span>
              </div>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'loft' && (
            <motion.section 
              key="loft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {gameState.pigeons.map((pigeon, idx) => (
                <PigeonCard 
                  key={pigeon.id} 
                  pigeon={pigeon} 
                  onSell={() => sellPigeon(pigeon.id)}
                  onFeed={() => feedPigeon(pigeon.id)}
                  onTrain={(type) => startTraining(pigeon.id, type)}
                  index={idx}
                />
              ))}
              {gameState.pigeons.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-stone-400 border-2 border-dashed border-stone-200 rounded-3xl">
                  <Bird size={48} className="mb-4 opacity-50" />
                  <p className="font-serif text-xl">Loft khali hai, Bazaar jao!</p>
                  <button 
                    onClick={() => setActiveTab('bazaar')}
                    className="mt-4 px-6 py-2 bg-olive text-white rounded-full hover:bg-opacity-90 transition-all font-medium"
                  >
                    Go to Bazaar
                  </button>
                </div>
              )}
            </motion.section>
          )}

          {activeTab === 'taleem' && (
            <motion.section 
              key="taleem"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-10"
            >
              <div className="bg-sky-50 rounded-[3rem] border border-stone-200 p-10 relative overflow-hidden h-[400px]">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                   {[...Array(5)].map((_, i) => (
                     <motion.div 
                       key={i}
                       animate={{ 
                         x: [0, 100, -100, 0],
                         y: [0, 50, -50, 0]
                       }}
                       transition={{ repeat: Infinity, duration: 10 + i * 2, ease: "linear" }}
                       className="absolute"
                       style={{ top: `${20 + i * 15}%`, left: `${10 + i * 20}%` }}
                     >
                       <Bird size={40} className="text-olive" />
                     </motion.div>
                   ))}
                </div>

                <div className="relative z-10 flex flex-col items-center justify-center h-full text-center">
                  <Dumbbell size={64} className="text-olive mb-4" />
                  <h2 className="text-4xl font-serif font-bold text-stone-800">Taleem-Gah</h2>
                  <p className="text-lg text-stone-500 font-serif italic mb-8">Kabootar ki raftaar aur dum barhanay ki jagah.</p>
                  
                  <div className="flex gap-4 p-4 bg-white/50 backdrop-blur rounded-2xl border border-white/50">
                     <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">Training Stats:</span>
                     <span className="text-xs font-bold text-olive uppercase tracking-widest">{gameState.pigeons.filter(p => p.trainingUntil).length} Pigeons in training</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {gameState.pigeons.map((pigeon, idx) => (
                   <PigeonCard 
                    key={pigeon.id} 
                    pigeon={pigeon} 
                    onSell={() => sellPigeon(pigeon.id)}
                    onFeed={() => feedPigeon(pigeon.id)}
                    onTrain={(type) => startTraining(pigeon.id, type)}
                    index={idx}
                  />
                 ))}
              </div>
            </motion.section>
          )}

          {activeTab === 'baazi' && (
            <motion.section 
              key="baazi"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto h-[70vh] flex flex-col"
            >
              {!selectedPigeon ? (
                <div className="flex-1 bg-stone-200/50 rounded-3xl border-2 border-stone-300 border-dashed flex flex-col items-center justify-center p-10 text-center">
                  <Play size={64} className="text-stone-400 mb-6" />
                  <h2 className="text-3xl font-serif font-bold text-stone-700 mb-2">Select Your Champion</h2>
                  <p className="text-stone-500 mb-8 max-w-md">Har Baazi main aapko ek behtareen kabootar chahiye hota hai. Apna champion chunain.</p>
                  <div className="flex flex-wrap justify-center gap-4">
                    {gameState.pigeons.map(p => (
                      <button 
                        key={p.id}
                        onClick={() => setSelectedPigeon(p)}
                        className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl hover:shadow-lg transition-all border border-stone-200 group"
                      >
                        <div className="w-10 h-10 bg-olive/10 rounded-full flex items-center justify-center text-olive group-hover:bg-olive group-hover:text-white transition-colors">
                          <Bird size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-sm">{p.name}</p>
                          <p className="text-[10px] text-stone-500">{p.type} • Sta: {p.stamina}%</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex-1 bg-white rounded-3xl shadow-xl border border-stone-200 p-8 flex flex-col relative overflow-hidden">
                  {/* Battle UI */}
                  {isBattleInProgress ? (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-10">
                      <div className="relative w-full h-40 overflow-hidden rounded-2xl bg-sky-50 border border-sky-100 italic font-serif flex items-center justify-center text-sky-800">
                        <motion.div 
                          animate={{ 
                            y: [-20, 20, -20],
                            x: [-10, 10, -10],
                          }}
                          transition={{ repeat: Infinity, duration: 1 }}
                          className="absolute left-1/4"
                        >
                          <Bird size={48} className="text-olive" />
                        </motion.div>
                        
                        <div className="text-6xl font-bold opacity-10">VS</div>

                        <motion.div 
                          animate={{ 
                            y: [20, -20, 20],
                            x: [10, -10, 10],
                          }}
                          transition={{ repeat: Infinity, duration: 0.8 }}
                          className="absolute right-1/4"
                        >
                          <Bird size={48} className="text-red-800" />
                        </motion.div>
                        <p className="absolute bottom-4 animate-pulse">Uran jaari hai...</p>
                      </div>
                      <div className="grid grid-cols-3 w-full gap-4">
                        <div className="text-center p-4 bg-stone-50 rounded-xl border border-stone-100">
                          <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">Stamina</p>
                          <p className="text-2xl font-bold text-olive">{selectedPigeon.stamina}%</p>
                        </div>
                        <div className="text-center p-4 bg-stone-50 rounded-xl border border-stone-100">
                          <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">Speed</p>
                          <p className="text-2xl font-bold text-olive">{selectedPigeon.speed}</p>
                        </div>
                        <div className="text-center p-4 bg-stone-50 rounded-xl border border-stone-100">
                          <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">Luck</p>
                          <p className="text-2xl font-bold text-olive">?</p>
                        </div>
                      </div>
                    </div>
                  ) : battleResult ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-lg ${
                        battleResult.winner === 'player' ? 'bg-green-500 text-white' : 
                        battleResult.winner === 'enemy' ? 'bg-red-500 text-white' : 'bg-stone-500 text-white'
                      }`}>
                         {battleResult.winner === 'player' ? <Trophy size={48} /> : 
                          battleResult.winner === 'enemy' ? <Trash2 size={48} /> : <Info size={48} />}
                      </div>
                      <h2 className="text-4xl font-serif font-bold mb-4">
                        {battleResult.winner === 'player' ? "Fateh!" : 
                         battleResult.winner === 'enemy' ? "Shikast..." : "Barabar."}
                      </h2>
                      <div className="bg-stone-100 p-6 rounded-2xl w-full max-w-sm mb-8">
                        {battleResult.log.map((entry, i) => (
                          <motion.p 
                            key={i} 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.5 }}
                            className={`text-sm ${i === battleResult.log.length - 1 ? 'font-bold mt-2' : 'text-stone-600'}`}
                          >
                            {entry}
                          </motion.p>
                        ))}
                      </div>
                      <button 
                        onClick={() => setSelectedPigeon(null)}
                        className="px-8 py-3 bg-olive text-white rounded-full font-bold hover:scale-105 transition-transform"
                      >
                        Chhat par waapis
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center">
                       <div className="w-48 h-48 bg-stone-50 rounded-full border-8 border-olive/10 flex items-center justify-center overflow-hidden mb-8">
                          <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
                            <Bird size={100} className="text-stone-300" />
                          </motion.div>
                       </div>
                       <h2 className="text-4xl font-serif font-bold text-stone-800">{selectedPigeon.name}</h2>
                       <p className="text-olive font-medium mb-10 text-lg tracking-widest uppercase">{selectedPigeon.type}</p>
                       
                       <div className="flex gap-4">
                          <button 
                            onClick={startBaazi}
                            className="bg-olive text-white px-10 py-4 rounded-full font-bold flex items-center gap-3 hover:shadow-xl transition-all hover:-translate-y-1"
                          >
                            <Play fill="currentColor" /> KABOOTAR URAO!
                          </button>
                          <button 
                            onClick={() => setSelectedPigeon(null)}
                            className="bg-white border-2 border-stone-200 text-stone-600 px-8 py-4 rounded-full font-bold hover:bg-stone-50 transition-all"
                          >
                            Cancel
                          </button>
                       </div>
                    </div>
                  )}
                </div>
              )}
            </motion.section>
          )}

          {activeTab === 'bazaar' && (
            <motion.section 
              key="bazaar"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-10 text-center">
                <h2 className="text-4xl font-serif font-bold text-stone-800">Shahi Bazaar</h2>
                <p className="text-stone-500 font-serif italic">Naye kabootar aur behtareen nasl yahan milti hai.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {PIGEON_TYPES.map((type) => (
                  <div 
                    key={type.name} 
                    className="bg-white rounded-3xl overflow-hidden shadow-lg border border-stone-200 flex flex-col group hover:shadow-2xl transition-all duration-500"
                  >
                    <div className={`h-40 ${type.color} flex items-center justify-center relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                      <Bird size={64} className="text-white drop-shadow-lg group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute top-4 right-4 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-white text-xs font-bold">
                        NEW
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="text-2xl font-serif font-bold mb-2">{type.name}</h3>
                      <div className="space-y-2 mb-6">
                        <StatBar icon={<Heart size={14}/>} label="Sta" value={type.baseStamina} max={MAX_STAMINA} color="bg-red-400" />
                        <StatBar icon={<Zap size={14}/>} label="Spd" value={type.baseSpeed} max={MAX_SPEED} color="bg-yellow-400" />
                      </div>
                      <button 
                        onClick={() => buyPigeon(type)}
                        className="mt-auto w-full py-4 bg-olive text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all flex group-hover:gap-4"
                      >
                        <Coins size={18} /> {type.cost} Khareedein
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-8 py-4 rounded-2xl shadow-2xl z-50 font-medium tracking-wide flex items-center gap-3"
          >
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
            {notification}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function NavButton({ active, onClick, icon, label }: NavButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 group relative ${active ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
    >
      <div className={`p-4 rounded-2xl transition-all duration-300 ${active ? 'bg-white/10 shadow-lg scale-110' : 'group-hover:bg-white/5'}`}>
        {React.cloneElement(icon as React.isValidElement, { size: 28 })}
      </div>
      <span className="text-[10px] uppercase font-bold tracking-[0.2em] mt-1">{label}</span>
      {active && (
        <motion.div 
          layoutId="active-indicator" 
          className="absolute -right-10 hidden md:block w-3 h-3 bg-white rounded-full" 
        />
      )}
    </button>
  );
}

interface PigeonCardProps {
  key?: React.Key;
  pigeon: Pigeon;
  onSell: () => void;
  onFeed: () => void;
  onTrain: (type: 'speed' | 'stamina') => void;
  index: number;
}

function PigeonCard({ pigeon, onSell, onFeed, onTrain, index }: PigeonCardProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!pigeon.trainingUntil) {
      setTimeLeft(0);
      return;
    }

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((pigeon.trainingUntil! - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [pigeon.trainingUntil]);

  const isTraining = !!pigeon.trainingUntil && timeLeft > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden hover:shadow-xl transition-all group duration-500 relative"
    >
      {isTraining && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="text-stone-300 mb-4"
          >
            <Clock size={48} />
          </motion.div>
          <h4 className="text-xl font-serif font-bold text-stone-800">Taleem Jari Hai...</h4>
          <p className="text-sm text-stone-500 mb-4">{pigeon.trainingType === 'speed' ? 'Raftaar' : 'Dum'} Training</p>
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mb-2">
            <motion.div 
              initial={{ width: "0%" }}
              animate={{ width: `${((TRAINING_DURATION - (timeLeft * 1000)) / TRAINING_DURATION) * 100}%` }}
              className="h-full bg-olive" 
            />
          </div>
          <p className="text-xs font-mono font-bold text-stone-400">{timeLeft}s remaining</p>
        </div>
      )}

      <div className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="w-14 h-14 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-400 group-hover:bg-terracotta group-hover:text-white transition-all duration-500">
            <Bird size={32} />
          </div>
          <div className="flex gap-2">
            {/* Training Dropdown/Buttons */}
            <div className="flex gap-1 bg-stone-50 p-1 rounded-xl border border-stone-100">
               <button 
                onClick={() => onTrain('speed')}
                title="Train Speed (100 coins)"
                className="p-2 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
              >
                <Zap size={16} />
              </button>
              <button 
                onClick={() => onTrain('stamina')}
                title="Train Stamina (100 coins)"
                className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              >
                <Heart size={16} />
              </button>
            </div>
            
            <button 
              onClick={onFeed}
              title="Feed Pigeon (20 coins)"
              className="p-3 bg-stone-50 text-stone-400 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all shadow-sm"
            >
              <Plus size={20} />
            </button>
            <button 
              onClick={onSell}
              title="Sell Pigeon (50 coins)"
              className="p-3 bg-stone-50 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all shadow-sm"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-2xl font-serif font-bold text-stone-800">{pigeon.name}</h3>
          <div className="flex items-center gap-2 mb-4">
            <p className="text-xs uppercase tracking-widest font-bold text-olive">{pigeon.type}</p>
            {pigeon.name.includes('Pakar-hua') && (
              <span className="text-[8px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold border border-red-200">Captured</span>
            )}
          </div>
          
          <div className="space-y-3">
             <StatBar icon={<Heart size={14}/>} label="Health" value={pigeon.stamina} max={MAX_STAMINA} color="bg-red-400" />
             <StatBar icon={<Zap size={14}/>} label="Speed" value={pigeon.speed} max={MAX_SPEED} color="bg-blue-400" />
             <StatBar icon={<TrendingUp size={14}/>} label="XP" value={pigeon.experience} max={200} color="bg-purple-400" />
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t border-stone-100">
          <div className="flex gap-1">
             {[...Array(3)].map((_, i) => (
               <div key={i} className={`w-2 h-2 rounded-full ${i < Math.floor(pigeon.experience / 30) ? 'bg-yellow-400' : 'bg-stone-200'}`} />
             ))}
          </div>
          <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wide">Lvl {Math.floor(pigeon.experience / 50) + 1}</span>
        </div>
      </div>
    </motion.div>
  );
}

interface StatBarProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  max: number;
  color: string;
}

function StatBar({ icon, label, value, max, color }: StatBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-stone-400">
        <span className="flex items-center gap-1">{icon} {label}</span>
        <span>{value} / {max}</span>
      </div>
      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          className={`h-full ${color}`} 
        />
      </div>
    </div>
  );
}
