import { useState, useEffect } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser 
} from "firebase/auth";
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  where, 
  serverTimestamp,
  getDoc 
} from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import { Game, BoardState, PrivateState } from "./types";
import { CELEBRITIES } from "./constants/celebrities";
import GameBoard from "./components/GameBoard";
import { 
  Users, 
  Trophy, 
  Play, 
  LogOut, 
  RefreshCw, 
  ChevronRight,
  ShieldAlert,
  Dna,
  HandMetal,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [showMask, setShowMask] = useState(false);
  const [actingSlot, setActingSlot] = useState<'p1' | 'p2' | null>(null); // For local play switching

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  // Listen to active game
  useEffect(() => {
    if (!user) return;

    // Find a game where user is player1 or player2
    const q1 = query(collection(db, "games"), where("player1", "==", user.uid), where("status", "in", ["waiting", "selecting", "playing", "finished"]));
    const q2 = query(collection(db, "games"), where("player2", "==", user.uid), where("status", "in", ["selecting", "playing", "finished"]));

    const unsub1 = onSnapshot(q1, (snap) => {
      if (!snap.empty) {
        const g = { id: snap.docs[0].id, ...snap.docs[0].data() } as Game;
        setGame(g);
        // Default acting slot
        if (!actingSlot) setActingSlot('p1');
      }
    });

    const unsub2 = onSnapshot(q2, (snap) => {
      if (!snap.empty) {
        const g = { id: snap.docs[0].id, ...snap.docs[0].data() } as Game;
        setGame(g);
        // Default acting slot
        if (!actingSlot) {
            setActingSlot(g.player2 === user.uid && g.player1 !== user.uid ? 'p2' : 'p1');
        }
      }
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, [user, actingSlot]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      console.error(err);
    }
  };

  const createGame = async () => {
    if (!user) return;
    const gameData = {
      status: "waiting",
      player1: user.uid,
      turn: 'p1',
      p1Ready: false,
      p2Ready: false,
      boards: {
        p1: {},
        p2: {}
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await addDoc(collection(db, "games"), gameData);
  };

  const joinGame = async (gameId: string) => {
    if (!user) return;
    const gameRef = doc(db, "games", gameId);
    
    await updateDoc(gameRef, {
      status: "selecting",
      player2: user.uid,
      'boards.p2': {},
      updatedAt: serverTimestamp(),
    });
  };

  const selectSecretChar = async (celebId: string) => {
    if (!user || !game || game.status !== "selecting") return;
    
    const slot = actingSlot || (game.player1 === user.uid ? 'p1' : 'p2');
    const update: any = {
      updatedAt: serverTimestamp(),
    };

    if (slot === 'p1') {
      update.p1SecretId = celebId;
      update.p1Ready = true;
    } else {
      update.p2SecretId = celebId;
      update.p2Ready = true;
    }

    // Sequence for one screen: If P1 selects, mask and hand to P2
    if (slot === 'p1' && !game.p2Ready) {
        setShowMask(true);
        setActingSlot('p2');
    }

    // If both ready, start game
    const p1ReadyNow = (slot === 'p1') ? true : game.p1Ready;
    const p2ReadyNow = (slot === 'p2') ? true : game.p2Ready;

    if (p1ReadyNow && p2ReadyNow) {
      update.status = "playing";
      update.turn = 'p1'; // Start with P1
      setActingSlot('p1');
      setShowMask(true); // Mask before first turn
    }

    await updateDoc(doc(db, "games", game.id), update);
  };

  const toggleCard = async (celebId: string) => {
    if (!user || !game || game.status !== "playing") return;
    if (!actingSlot) return;

    const currentBoard = game.boards[actingSlot] || {};
    const newBoard = { ...currentBoard, [celebId]: !currentBoard[celebId] };

    await updateDoc(doc(db, "games", game.id), {
      [`boards.${actingSlot}`]: newBoard,
      updatedAt: serverTimestamp(),
    });
  };

  const endTurn = async () => {
    if (!user || !game) return;
    
    // Switch turn
    const nextTurn = game.turn === 'p1' ? 'p2' : 'p1';
    
    setShowMask(true);
    
    // For local play, also toggle the acting slot
    setActingSlot(actingSlot === 'p1' ? 'p2' : 'p1');

    await updateDoc(doc(db, "games", game.id), {
      turn: nextTurn,
      updatedAt: serverTimestamp(),
    });
  };

  const makeGuess = async (celebId: string) => {
    if (!user || !game || !actingSlot) return;
    
    const opponentSecret = actingSlot === 'p1' ? game.p2SecretId : game.p1SecretId;

    if (celebId === opponentSecret) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      await updateDoc(doc(db, "games", game.id), {
        status: "finished",
        winner: actingSlot, // 'p1' or 'p2'
        updatedAt: serverTimestamp(),
      });
    } else {
      alert("INCORRECT IDENTIFICATION. ACCESS DENIED. TURN FORFEITED.");
      endTurn();
    }
  };

  const resetGame = async () => {
    if (!game || !user) return;
    await updateDoc(doc(db, "games", game.id), {
      status: 'selecting',
      p1Ready: false,
      p2Ready: false,
      p1SecretId: "",
      p2SecretId: "",
      winner: null,
      boards: { p1: {}, p2: {} },
      turn: 'p1',
      updatedAt: serverTimestamp(),
    });
    setActingSlot('p1');
  };

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-mono">LOADING_SESSION...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white p-6 relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(225,29,72,0.15),transparent)] pointer-events-none" />
        
        <div className="z-10 text-center space-y-12 max-w-2xl">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-flex items-center gap-3 bg-rose-600/10 border border-rose-600/30 px-6 py-2 skew-x-[-10deg]"
          >
            <ShieldAlert size={16} className="text-rose-500" />
            <span className="text-rose-500 text-xs font-black uppercase tracking-[0.3em] font-mono">Restricted Access // Celeb Elite</span>
          </motion.div>
          
          <div className="space-y-2">
            <h1 className="text-8xl sm:text-9xl font-black tracking-tighter italic leading-none uppercase underline decoration-rose-600 decoration-8 underline-offset-8">
              GUESS <span className="text-rose-600">WHO?</span>
            </h1>
            <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.4em] font-mono pt-4">CELEBRITY ELITE EDITION // GLOBAL_INTEL</p>
          </div>

          <p className="text-zinc-400 text-xl font-medium max-w-lg mx-auto leading-tight italic">
            Advanced cryptographic identification for top-tier operatives. Identify the target. Terminate the unknown.
          </p>

          <button
            onClick={handleLogin}
            className="w-full bg-white text-black font-black py-6 text-2xl uppercase tracking-tighter skew-x-[-10deg] hover:bg-rose-600 hover:text-white transition-all transform hover:scale-[1.02] active:scale-95 shadow-[10px_10px_0_rgba(225,29,72,0.3)] relative group"
          >
            <span className="relative z-10 flex items-center justify-center gap-4">
              <Play fill="currentColor" size={24} /> INITIATE BREACH_SEQUENCE
            </span>
            <div className="absolute inset-0 bg-rose-500 opacity-0 group-hover:opacity-100 blur transition-opacity -z-10" />
          </button>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans">
        <header className="flex justify-between items-center p-8 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-6">
            {user.photoURL && (
              <div className="relative">
                <img src={user.photoURL} className="w-16 h-16 rounded-2xl object-cover border-2 border-rose-600 skew-x-[-10deg]" referrerPolicy="no-referrer" />
                <div className="absolute -bottom-1 -right-1 bg-rose-600 w-4 h-4 rounded-full border-2 border-zinc-950" />
              </div>
            )}
            <div>
              <h1 className="text-4xl font-black italic tracking-tighter uppercase underline decoration-rose-600 decoration-4 underline-offset-4">COMMAND<span className="text-rose-600">_INTEL</span></h1>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] mt-2 font-mono">Agent: {user.displayName} // ID_{user.uid.slice(0, 8)}</p>
            </div>
          </div>
          <button onClick={() => signOut(auth)} className="bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-rose-500 hover:border-rose-500/30 px-6 py-3 font-black text-xs uppercase transition-all skew-x-[-10deg] flex items-center gap-3">
            <LogOut size={14} /> ABORT_MISSION
          </button>
        </header>

        <div className="flex-1 p-8 sm:p-12 overflow-y-auto">
          <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-zinc-900 border border-zinc-800 p-12 space-y-10 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-600/5 -mr-16 -mt-16 rounded-full blur-3xl group-hover:bg-rose-600/20 transition-all" />
              <div className="w-24 h-24 bg-rose-600 flex items-center justify-center text-white skew-x-[-10deg] shadow-[8px_8px_0_rgba(255,255,255,0.1)]">
                <Plus size={48} strokeWidth={3} />
              </div>
              <div className="space-y-6">
                <h2 className="text-5xl font-black italic uppercase leading-none tracking-tighter">NEW_ENCRYPTION</h2>
                <p className="text-zinc-500 text-lg font-medium leading-tight italic">Generate a fresh identification field. Standard protocols apply.</p>
              </div>
              <button onClick={createGame} className="bg-rose-600 hover:bg-rose-500 w-full py-6 font-black text-xl uppercase skew-x-[-5deg] transition-all shadow-[10px_10px_0_rgba(0,0,0,0.3)] active:translate-y-2 active:shadow-none">
                INITIALIZE_STRIKE
              </button>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-zinc-900 border border-zinc-800 p-12 space-y-10 relative overflow-hidden group"
            >
              <div className="absolute bottom-0 right-0 p-8 opacity-5">
                 <Dna size={200} />
              </div>
              <div className="w-24 h-24 bg-white text-black flex items-center justify-center skew-x-[-10deg] shadow-[8px_8px_0_rgba(225,29,72,0.3)]">
                <Users size={48} strokeWidth={3} />
              </div>
              <div className="space-y-6">
                <h2 className="text-5xl font-black italic uppercase leading-none tracking-tighter">JOIN_CHANNEL</h2>
                <p className="text-zinc-500 text-lg font-medium leading-tight italic">Detect active frequencies and synchronize identity identification.</p>
              </div>
              
              <AvailableGames onJoin={joinGame} currentUid={user.uid} />
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  const isMyTurn = actingSlot === game.turn;
  const myBoard = actingSlot ? (game.boards[actingSlot] || {}) : {};
  const mySecretId = actingSlot === 'p1' ? game.p1SecretId : game.p2SecretId;
  const secretChar = CELEBRITIES.find(c => c.id === mySecretId);

  const amReady = (actingSlot === 'p1' && game.p1Ready) || (actingSlot === 'p2' && game.p2Ready);

  if (game.status === 'waiting') {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-8 text-center font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(225,29,72,0.1),transparent)] pointer-events-none" />
        <div className="bg-zinc-900 border border-zinc-800 p-16 space-y-10 max-w-xl skew-x-[-2deg]">
          <RefreshCw size={64} className="animate-spin text-rose-600 mx-auto" strokeWidth={3} />
          <h2 className="text-6xl font-black italic uppercase tracking-tighter">WAITING_FOR_OPPONENT</h2>
          <p className="text-zinc-500 font-mono text-xs tracking-[0.3em] uppercase">Scanning for secondary operative synchronization...</p>
          <div className="pt-8 border-t border-zinc-800 space-y-4">
             <p className="text-rose-500 font-black italic">TARGET_ID: {game.id.slice(0, 8)}</p>
             <button 
              onClick={() => joinGame(game.id)}
              className="bg-zinc-800 px-8 py-3 font-black uppercase text-xs hover:bg-rose-600 transition-colors"
             >
               START LOCAL SESSION
             </button>
          </div>
        </div>
      </div>
    );
  }

  if (game.status === 'selecting') {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans relative">
         <AnimatePresence>
            {showMask && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-zinc-950 flex flex-col items-center justify-center p-8 text-center"
                >
                    <ShieldAlert size={100} className="text-rose-600 mb-8" />
                    <h2 className="text-4xl font-black italic uppercase mb-4">HAND TERMINAL TO {actingSlot?.toUpperCase() === 'P1' ? 'PLAYER 1' : 'PLAYER 2'}</h2>
                    <button 
                        onClick={() => setShowMask(false)}
                        className="bg-white text-black font-black px-12 py-4 uppercase skew-x-[-10deg] hover:bg-rose-600 hover:text-white transition-all shadow-[10px_10px_0_rgba(225,29,72,0.3)]"
                    >
                        I AM {actingSlot?.toUpperCase() === 'P1' ? 'PLAYER 1' : 'PLAYER 2'} - ACCESS GRANTED
                    </button>
                </motion.div>
            )}
        </AnimatePresence>

        <header className="p-8 border-b border-zinc-900 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-black italic uppercase tracking-tighter underline decoration-rose-600 decoration-4">{actingSlot === 'p1' ? 'PLAYER 1' : 'PLAYER 2'}_SELECTION</h1>
              <p className="text-rose-500 font-mono text-[10px] uppercase font-black tracking-widest mt-1">IDENTITY ENCRYPTION PROTOCOL ACTIVE</p>
            </div>
            <div className="text-right">
                <p className="text-[10px] text-zinc-500 font-black uppercase font-mono tracking-widest">Phase_01</p>
                <p className="text-xl font-black italic uppercase">{amReady ? 'LOCKED' : 'CHOOSE_ASSET'}</p>
            </div>
        </header>
        
        <main className="flex-1 p-8 overflow-y-auto">
          {amReady ? (
            <div className="max-w-2xl mx-auto py-20 text-center space-y-12">
               <div className="w-32 h-32 bg-rose-600 flex items-center justify-center mx-auto skew-x-[-10deg]">
                  <ShieldAlert size={64} className="text-white" />
               </div>
               <div className="space-y-4">
                  <img 
                    src={secretChar?.imageUrl} 
                    className="w-24 h-24 object-cover mx-auto border-2 border-rose-600 mb-4 skew-x-[-10deg]" 
                    referrerPolicy="no-referrer"
                  />
                  <h2 className="text-6xl font-black italic uppercase tracking-tighter">ASSET_LOCKED</h2>
                  <p className="text-zinc-500 italic text-xl max-w-lg mx-auto">"Identity verified. Transmission encrypted. Waiting for secondary operative."</p>
               </div>
            </div>
          ) : (
            <div className="max-w-6xl mx-auto space-y-12">
               <div className="text-center space-y-2">
                  <h2 className="text-7xl font-black italic uppercase tracking-tighter">WHO ARE <span className="text-rose-600">YOU?</span></h2>
                  <p className="text-zinc-500 font-mono text-xs tracking-[0.4em] uppercase">SELECT YOUR SECRET IDENTITY, {actingSlot === 'p1' ? 'PLAYER 1' : 'PLAYER 2'}</p>
               </div>
               <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {CELEBRITIES.map(c => (
                    <motion.button
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      key={c.id}
                      onClick={() => selectSecretChar(c.id)}
                      className="bg-zinc-900 border border-zinc-800 p-4 text-center space-y-4 hover:border-rose-600 transition-all skew-x-[-2deg] group"
                    >
                      <div className="aspect-square w-full overflow-hidden border border-zinc-800 transition-all duration-300">
                        <img 
                          src={c.imageUrl} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <p className="font-black italic uppercase tracking-tighter text-sm truncate">{c.name}</p>
                    </motion.button>
                  ))}
               </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-rose-600 selection:text-white flex flex-col">
      <AnimatePresence>
        {(!isMyTurn || showMask) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-zinc-950 flex flex-col items-center justify-center p-8 text-center"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(225,29,72,0.1),transparent)]" />
            <motion.div 
              animate={{ rotate: 10, scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
              className="mb-12"
            >
              <ShieldAlert size={120} className="text-rose-600" strokeWidth={3} />
            </motion.div>
            <h2 className="text-7xl font-black italic mb-4 tracking-tighter uppercase underline decoration-rose-600 decoration-8 underline-offset-8">ENCRYPTED_STATE</h2>
            <p className="text-zinc-500 mb-16 max-w-md font-mono uppercase text-xs tracking-[0.4em] leading-relaxed">
              DEVICE TRANSFER PROTOCOL ACTIVE. PASS TERMINAL TO SECONDARY OPERATIVE.
            </p>
            
            {isMyTurn && (
              <button 
                onClick={() => setShowMask(false)}
                className="bg-white text-black font-black px-20 py-6 text-3xl uppercase skew-x-[-10deg] hover:bg-rose-600 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-[15px_15px_0_rgba(225,29,72,0.3)]"
              >
                GRANT ACCESS
              </button>
            )}
            
            {!isMyTurn && (
              <div className="flex items-center gap-6 text-rose-500 font-mono font-bold uppercase tracking-[0.4em] text-sm bg-rose-600/5 px-10 py-5 border border-rose-600/20">
                <RefreshCw size={24} className="animate-spin" />
                ANALYZING OPERATIVE RESPONSE...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header className="flex justify-between items-center p-6 border-b border-zinc-800 bg-zinc-950 z-10 shrink-0">
        <div className="flex flex-col">
          <h1 className="text-5xl font-black tracking-tighter leading-none italic uppercase underline decoration-rose-600 decoration-4">GUESS_INTEL</h1>
          <span className="text-[10px] font-mono text-rose-500 uppercase tracking-[0.3em] mt-1 underline underline-offset-4">Celebrity Elite Edition // v2.04</span>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-1 font-mono">Current Operative</p>
            <p className="text-2xl font-black font-mono leading-none italic">
              {isMyTurn ? <span className="text-rose-500">YOU_IDENTIFYING</span> : <span className="text-zinc-700">WAITING_INTEL</span>}
            </p>
          </div>
          {secretChar && (
            <div className="bg-zinc-900 border border-zinc-800 p-2 pr-6 flex items-center gap-4 group">
               <img src={secretChar.imageUrl} className="w-12 h-12 object-cover grayscale brightness-75 group-hover:grayscale-0 transition-all border border-zinc-700" />
               <div>
                  <p className="text-[8px] text-zinc-500 font-black uppercase tracking-widest">Secret_Identity</p>
                  <p className="text-sm font-black italic uppercase tracking-tighter">{secretChar.name}</p>
               </div>
            </div>
          )}
        </div>
      </header>

      {/* MAIN */}
      <main className={`flex-1 flex flex-col xl:flex-row overflow-hidden transition-all duration-700 ${!isMyTurn || showMask ? 'blur-3xl grayscale' : ''}`}>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-zinc-900 custom-scrollbar">
          <GameBoard 
            boardState={myBoard} 
            onToggle={toggleCard} 
            secretCharId={mySecretId}
          />
        </div>

        {/* CONTROLS ASIDE */}
        <aside className="w-full xl:w-[450px] bg-zinc-950 border-l border-zinc-900 p-8 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
          <div className="space-y-10 flex-1">
            <section className="space-y-6">
              <h3 className="font-black italic tracking-tighter flex items-center gap-3 text-2xl text-rose-600 uppercase underline decoration-rose-600/30 underline-offset-8">
                 <ShieldAlert size={28} /> MISSION_CONTROL
              </h3>
              
              {game.status === 'finished' ? (
                <div className="bg-rose-600 p-10 space-y-8 text-center skew-x-[-2deg] shadow-[15px_15px_0_rgba(255,255,255,0.05)]">
                   <div className="w-24 h-24 bg-black text-white flex items-center justify-center mx-auto skew-x-[-10deg]">
                      <Trophy size={50} strokeWidth={3} />
                   </div>
                   <div className="space-y-4">
                     <p className="text-5xl font-black italic tracking-tighter uppercase leading-none">OBJECTIVE_COMPLETED</p>
                     <p className="text-black text-sm font-black uppercase tracking-[0.2em] font-mono mb-8">
                        {game.winner === 'p1' ? 'PLAYER 1' : 'PLAYER 2'} IDENTIFIED THE TARGET SUCCESSFULLY.
                     </p>

                     <div className="flex justify-center gap-12 pt-8 border-t-2 border-black/10">
                        <div className="text-center group">
                          <p className="text-[10px] font-black uppercase mb-3 text-black/50">Player 1 Target</p>
                          <div className="w-24 h-24 overflow-hidden border-2 border-black bg-black mx-auto">
                            {game.p1SecretId && (
                              <img 
                                src={CELEBRITIES.find(c => c.id === game.p1SecretId)?.imageUrl} 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </div>
                          <p className="mt-2 font-black italic uppercase text-[10px] text-zinc-900">{CELEBRITIES.find(c => c.id === game.p1SecretId)?.name}</p>
                        </div>
                        <div className="text-center group">
                          <p className="text-[10px] font-black uppercase mb-3 text-black/50">Player 2 Target</p>
                          <div className="w-24 h-24 overflow-hidden border-2 border-black bg-black mx-auto">
                            {game.p2SecretId && (
                              <img 
                                src={CELEBRITIES.find(c => c.id === game.p2SecretId)?.imageUrl} 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </div>
                          <p className="mt-2 font-black italic uppercase text-[10px] text-zinc-900">{CELEBRITIES.find(c => c.id === game.p2SecretId)?.name}</p>
                        </div>
                     </div>
                   </div>
                   <button 
                    onClick={resetGame}
                    className="w-full bg-black text-white py-5 font-black text-lg uppercase skew-x-[5deg] hover:bg-zinc-800 transition-all border-4 border-white/10"
                   >
                     RE-ENCRYPT BOARD
                   </button>
                </div>
              ) : (
                <div className="space-y-10">
                  <div className="p-6 bg-zinc-900/50 border-l-4 border-rose-600">
                    <p className="text-zinc-400 text-sm italic font-medium leading-snug">"Triangulate positions. Cross-reference available intel. Eliminate non-matches with absolute certainty."</p>
                  </div>
                  
                  <div className="space-y-4">
                    <label className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] block font-mono">TARGET_ACQUISITION</label>
                    <div className="relative group">
                      <select 
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) {
                            if (confirm(`INITIATE TERMINAL STRIKE ON: ${val.toUpperCase()}? INCORRECT IDENTIFICATION RESULTS IN DATA FORFEIT.`)) {
                              makeGuess(val);
                            }
                            e.target.value = "";
                          }
                        }}
                        disabled={!isMyTurn}
                        className="w-full bg-zinc-900 border-2 border-zinc-800 p-6 text-sm font-black uppercase tracking-tighter focus:outline-none focus:border-rose-600 transition-all appearance-none cursor-pointer disabled:opacity-30 skew-x-[-2deg]"
                      >
                        <option value="">-- IDENTIFY ASSET --</option>
                        {CELEBRITIES.filter(c => !myBoard[c.id]).map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500 group-hover:text-rose-500 transition-colors">
                        <ChevronRight size={20} className="rotate-90" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-zinc-900">
                    <h4 className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-8 font-mono">ENCRYPTION_CHANNELS</h4>
                    <div className="space-y-8">
                        <div className="flex items-center justify-between p-4 bg-zinc-900/30 rounded-xl">
                         <div className="flex items-center gap-4">
                            {user.photoURL && game.player1 === user.uid ? (
                              <img src={user.photoURL} className="w-12 h-12 rounded-lg object-cover grayscale brightness-50" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-12 h-12 bg-zinc-800 flex items-center justify-center font-black text-xs text-zinc-600 skew-x-[-10deg] border border-zinc-700">OP_1</div>
                            )}
                            <div>
                               <p className="text-[10px] text-zinc-600 font-black uppercase font-mono">Local Operative</p>
                               <p className="text-sm font-black tracking-tight uppercase italic">{game.player1 === user.uid ? 'PLAYER_1 (YOU)' : 'PLAYER_1'}</p>
                            </div>
                         </div>
                         <div className={`w-3 h-3 rounded-full ${game.turn === 'p1' ? 'bg-rose-600 shadow-[0_0_15px_#e11d48]' : 'bg-zinc-800'}`} />
                       </div>
                       
                       <div className="flex items-center justify-between p-4 bg-zinc-900/30 rounded-xl">
                         <div className="flex items-center gap-4">
                            {user.photoURL && game.player2 === user.uid ? (
                              <img src={user.photoURL} className="w-12 h-12 rounded-lg object-cover grayscale brightness-50" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-12 h-12 bg-zinc-800 flex items-center justify-center font-black text-xs text-zinc-600 skew-x-[-10deg] border border-zinc-700">OP_2</div>
                            )}
                            <div>
                               <p className="text-[10px] text-zinc-600 font-black uppercase font-mono">Secondary Field</p>
                               <p className="text-sm font-black tracking-tight uppercase italic underline decoration-rose-600/20">{game.player2 ? (game.player2 === user.uid ? 'PLAYER_2 (YOU)' : 'PLAYER_2') : 'LINKING...'}</p>
                            </div>
                         </div>
                         <div className={`w-3 h-3 rounded-full ${game.turn === 'p2' ? 'bg-rose-600 shadow-[0_0_15px_#e11d48]' : 'bg-zinc-800'}`} />
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* FOOTER ACTION */}
          <div className="pt-8 shrink-0">
            <button 
              onClick={endTurn}
              disabled={!isMyTurn}
              className="w-full bg-rose-600 py-6 font-black text-lg uppercase tracking-widest skew-x-[-10deg] hover:bg-white hover:text-rose-600 transition-all shadow-[10px_10px_0_rgba(255,255,255,0.05)] disabled:opacity-20 disabled:grayscale active:translate-y-2 group"
            >
              <span className="flex items-center justify-center gap-4">
                END_TURN <span className="opacity-40">&</span> HAND_OFF <ChevronRight size={24} className="group-hover:translate-x-2 transition-transform" />
              </span>
            </button>
            <p className="text-[9px] text-zinc-600 font-mono uppercase tracking-[0.2em] mt-6 text-center italic">
              Caution: unauthorized viewing of remote terminal during encrypted hand-off is a Level 5 breach.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}

function AvailableGames({ onJoin, currentUid }: { onJoin: (id: string) => void, currentUid: string }) {
  const [games, setGames] = useState<Game[]>([]);

  useEffect(() => {
    const q = query(collection(db, "games"), where("status", "==", "waiting"));
    return onSnapshot(q, (snap) => {
      setGames(snap.docs.map(d => ({ id: d.id, ...d.data() } as Game)).filter(g => g.player1 !== currentUid));
    });
  }, [currentUid]);

  return (
    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
      {games.length === 0 ? (
        <div className="py-20 text-center border-4 border-dashed border-zinc-800 skew-x-[-2deg]">
          <p className="text-zinc-700 text-sm font-black uppercase tracking-[0.4em] font-mono italic animate-pulse">Scanning Frequencies...</p>
        </div>
      ) : (
        games.map(g => (
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            key={g.id} 
            className="flex items-center justify-between p-6 bg-zinc-950 border border-zinc-800 hover:border-rose-600/50 transition-all group skew-x-[-4deg]"
          >
            <div className="flex items-center gap-6">
              <div className="w-4 h-4 bg-rose-600 animate-pulse shadow-[0_0_10px_#e11d48]" />
              <span className="font-black italic text-lg tracking-tighter uppercase">SIG_{g.id.slice(0, 8)}</span>
            </div>
            <button 
              onClick={() => onJoin(g.id)} 
              className="bg-white text-black px-8 py-3 font-black uppercase text-xs tracking-widest hover:bg-rose-600 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-[8px_8px_0_rgba(225,29,72,0.3)]"
            >
              SYNC_ENCRYPTION
            </button>
          </motion.div>
        ))
      )}
    </div>
  );
}
