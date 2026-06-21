import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Sparkles, Smile, Award, Shield, Quote, ArrowRight, ArrowLeft,
  X, ChevronLeft, ChevronRight, Volume2, VolumeX, Music, Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { fatherImages, superheroPortrait } from './images';

// Simple synthesizer for emotional ambient notes
class AmbientSynth {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timeoutId = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playTone(freq, duration, type = 'triangle', volume = 0.08) {
    if (!this.ctx) return;
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      // Warm low-pass filter to sound like soft piano/synth
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, this.ctx.currentTime);
      
      // Envelope
      gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context error: ", e);
    }
  }

  // Plays a soft piano-like chord progression
  startLoop() {
    if (this.isPlaying) return;
    this.init();
    this.isPlaying = true;
    
    // Core chords: Cmaj7, Am7, Fmaj7, G6
    const chords = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
      [220.00, 261.63, 329.63, 392.00], // Am7 (A3, C4, E4, G4)
      [174.61, 261.63, 349.23, 440.00], // Fmaj7 (F3, C4, F4, A4)
      [196.00, 293.66, 392.00, 493.88]  // G6 (G3, D4, G4, B4)
    ];
    
    let index = 0;
    const playNext = () => {
      if (!this.isPlaying) return;
      
      const chord = chords[index];
      chord.forEach((note, i) => {
        // Arpeggiate slightly
        setTimeout(() => {
          this.playTone(note, 4.0, 'sine', 0.05);
          // Add a subtle high bell chime occasionally
          if (Math.random() > 0.6) {
            this.playTone(note * 2, 2.5, 'sine', 0.02);
          }
        }, i * 150);
      });

      index = (index + 1) % chords.length;
      this.timeoutId = setTimeout(playNext, 6000); // loop every 6 seconds
    };

    playNext();
  }

  stop() {
    this.isPlaying = false;
    if (this.timeoutId) clearTimeout(this.timeoutId);
  }
}

const synthInstance = new AmbientSynth();

// Tab definitions
const tabs = [
  { id: 'home', label: 'Home' },
  { id: 'superhero', label: 'Superhero' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'memory-flip', label: 'Memory Cards' },
  { id: 'letter', label: 'Letter' },
  { id: 'facts', label: 'Dad Facts' },
  { id: 'gallery', label: 'Photo Wall' },
  { id: 'reasons', label: 'Gratitude' }
];

export default function App() {
  // Opening states
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showWebsite, setShowWebsite] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  // Tab routing active section state
  const [activeTab, setActiveTab] = useState('home');

  // Lightbox modal states
  const [selectedImage, setSelectedImage] = useState(null);

  // Flip card states
  const [flippedCards, setFlippedCards] = useState({});

  // Sunglasses feature state
  const [sunglassesDropped, setSunglassesDropped] = useState(false);

  // Extra Emotional Modal State
  const [showLastMessage, setShowLastMessage] = useState(false);

  // Stats values
  const [yearsVal, setYearsVal] = useState(0);
  const [sacrificesVal, setSacrificesVal] = useState(0);

  // Letter typewriter trigger
  const [letterVisible, setLetterVisible] = useState(false);

  // Handle scroll to top on tab change
  useEffect(() => {
    if (showWebsite) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab, showWebsite]);

  // Handle Opening Progress Loading
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setLoading(false);
              setShowWebsite(true);
            }, 800); // Quick fade in transition
            return 100;
          }
          const add = Math.random() > 0.5 ? Math.floor(Math.random() * 8) + 6 : 4;
          return Math.min(prev + add, 100);
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [loading]);

  // Handle letter visibility triggers on activeTab
  useEffect(() => {
    if (activeTab === 'letter') {
      const timer = setTimeout(() => {
        setLetterVisible(true);
      }, 200);
      return () => clearTimeout(timer);
    } else {
      setLetterVisible(false);
    }
  }, [activeTab]);

  // Handle Facts counting triggers
  useEffect(() => {
    if (activeTab === 'facts') {
      let duration = 1500;
      let startTimestamp = null;

      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setYearsVal(Math.floor(progress * 20));
        setSacrificesVal(Math.floor(progress * 1000));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setYearsVal(20);
          setSacrificesVal(1000);
        }
      };

      window.requestAnimationFrame(step);
    } else {
      setYearsVal(0);
      setSacrificesVal(0);
    }
  }, [activeTab]);

  // Audio trigger helper
  const toggleAudio = () => {
    if (audioEnabled) {
      synthInstance.stop();
      setAudioEnabled(false);
    } else {
      synthInstance.startLoop();
      setAudioEnabled(true);
    }
  };

  // Trigger audio automatically once they interact
  const startJourney = () => {
    synthInstance.startLoop();
    setAudioEnabled(true);
    setActiveTab('superhero');
  };

  // Handle Flip Card
  const toggleFlip = (id) => {
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
    if (audioEnabled) {
      synthInstance.playTone(392, 0.4, 'sine', 0.05);
      setTimeout(() => synthInstance.playTone(493.88, 0.5, 'sine', 0.04), 100);
    }
  };

  // Final Emotional Button Action
  const triggerConfettiAndOverlay = () => {
    setShowLastMessage(true);
    if (audioEnabled) {
      synthInstance.playTone(261.63, 0.8, 'sine', 0.08); // C4
      setTimeout(() => synthInstance.playTone(329.63, 0.8, 'sine', 0.08), 150); // E4
      setTimeout(() => synthInstance.playTone(392.00, 0.8, 'sine', 0.08), 300); // G4
      setTimeout(() => synthInstance.playTone(523.25, 2.0, 'sine', 0.1), 450); // C5
    }

    const end = Date.now() + (4 * 1000);
    const colors = ['#80C4E9', '#3ABEF9', '#FFFFFF', '#3572EF', '#FFB0B0'];

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  // Generate Floating Particles array for backgrounds
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    const arr = [];
    for (let i = 0; i < 25; i++) {
      arr.push({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 12}s`,
        drift: `${(Math.random() * 120) - 60}px`,
        size: Math.random() * 8 + 4,
        type: Math.random() > 0.45 ? 'heart' : 'star',
        duration: `${Math.random() * 10 + 10}s`
      });
    }
    setParticles(arr);
  }, []);

  return (
    <div className="relative min-h-screen animated-bg selection:bg-sky-500/20 text-slate-100 font-sans pb-10">
      
      {/* ----------------- LOADING PAGE ANIMATION ----------------- */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            className="fixed inset-0 z-50 bg-[#050C16] flex flex-col items-center justify-center p-6"
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <div className="relative text-center max-w-md w-full glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-sky-500/10 via-transparent to-powder-blue/10 animate-pulse pointer-events-none" />
              
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="mb-8"
              >
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-sky-400 to-navy-light rounded-2xl flex items-center justify-center shadow-lg border border-white/20 mb-4 animate-bounce">
                  <Heart className="text-white fill-white animate-pulse" size={32} />
                </div>
                <h2 className="text-2xl font-serif tracking-wider text-slate-100 font-bold">
                  Ujasvi Presents
                </h2>
                <p className="text-sm text-sky-300/80 mt-1 uppercase tracking-widest font-semibold">
                  A Gift Crafted With Love
                </p>
              </motion.div>

              <div className="text-slate-300 font-serif text-lg mb-2">
                Loading 20 Years of Memories...
              </div>

              <div className="w-full bg-navy-dark h-2 rounded-full overflow-hidden border border-white/10 relative shadow-inner">
                <motion.div 
                  className="h-full bg-gradient-to-r from-sky-400 via-sky-300 to-powder-blue rounded-full shadow-[0_0_12px_rgba(58,190,249,0.7)]"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut" }}
                />
              </div>

              <div className="flex justify-between items-center mt-3 text-xs text-sky-200/60 font-mono">
                <span>SCANNING DAD_PORTRAIT.JPG...</span>
                <span>{progress}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------- STICKY NAVIGATION HEADER ----------------- */}
      {showWebsite && (
        <header className="fixed top-0 left-0 w-full z-40 bg-navy-dark/90 backdrop-blur-md border-b border-white/10 shadow-lg px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 select-none cursor-pointer" onClick={() => setActiveTab('home')}>
            <Heart className="text-red-500 fill-red-500 animate-pulse" size={20} />
            <h1 className="font-serif font-bold text-white text-base md:text-lg tracking-wide text-glow-sky">
              For My Hero, My Dad ❤️
            </h1>
          </div>

          {/* Tab Navigation Menu with horizontal swiping for mobile */}
          <nav className="flex gap-2 max-w-full overflow-x-auto scrollbar-none py-1 px-2 select-none">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (audioEnabled) {
                      synthInstance.playTone(329.63, 0.25, 'sine', 0.04); // E4 notes
                    }
                  }}
                  className={`px-3 py-1.5 rounded-full text-[10px] md:text-xs font-semibold uppercase tracking-wider transition-all duration-300 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-sky-500 text-white shadow-[0_0_12px_rgba(58,190,249,0.5)] border border-sky-300/30 scale-105'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-transparent hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Music Control Indicator */}
          <button 
            onClick={toggleAudio}
            className="p-2 bg-white/15 hover:bg-white/25 border border-white/10 rounded-full text-white transition-all shadow-md flex items-center gap-2 cursor-pointer"
            title={audioEnabled ? "Mute Music" : "Play Music"}
          >
            {audioEnabled ? (
              <>
                <Volume2 size={16} className="text-sky-300 animate-pulse" />
                <span className="text-[10px] text-sky-200 font-semibold tracking-wider uppercase hidden md:inline">Playing</span>
              </>
            ) : (
              <>
                <VolumeX size={16} className="text-slate-400" />
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase hidden md:inline">Mute</span>
              </>
            )}
          </button>
        </header>
      )}

      {/* Floating Particles in background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {particles.map((p) => (
          <div
            key={p.id}
            className="floating-particle text-sky-300/40"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              '--drift-x': p.drift,
              fontSize: `${p.size}px`
            }}
          >
            {p.type === 'heart' ? '❤️' : '✨'}
          </div>
        ))}
      </div>

      {/* ----------------- TAB RENDERING CONTENT CONTAINER ----------------- */}
      {showWebsite && (
        <main className="w-full pt-28 px-4 md:px-8 max-w-6xl mx-auto z-10 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="w-full min-h-[60vh] flex flex-col justify-between"
            >
              <div>
                {/* 1. Home / Hero Tab */}
                {activeTab === 'home' && (
                  <section className="min-h-[70vh] flex flex-col items-center justify-center text-center py-10">
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />
                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-white/10 mb-6"
                    >
                      <Sparkles size={16} className="text-sky-300 animate-spin-slow" />
                      <span className="text-xs md:text-sm font-semibold tracking-wider text-sky-200 uppercase">
                        A Father's Day Digital Tribute
                      </span>
                      <Heart size={14} className="text-pink-400 fill-pink-400" />
                    </motion.div>

                    <h2 className="text-4xl md:text-7xl font-serif font-bold tracking-tight text-white mb-6 text-glow-sky leading-tight">
                      Happy Father's Day Dad ❤️
                    </h2>

                    <p className="text-lg md:text-2xl text-slate-300 font-serif italic max-w-2xl mx-auto leading-relaxed border-l-2 border-r-2 border-sky-400/20 px-8 py-2 mb-10">
                      "You have been my strength, my support, my protector, and my home."
                    </p>

                    <button
                      onClick={startJourney}
                      className="px-8 py-4 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white font-semibold rounded-full shadow-[0_0_20px_rgba(58,190,249,0.4)] border border-sky-300/30 transition-all hover:scale-105 inline-flex items-center gap-3 cursor-pointer group"
                    >
                      <span>Begin Our Journey</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </section>
                )}

                {/* 2. Superhero Tab */}
                {activeTab === 'superhero' && (
                  <section className="py-8 flex flex-col lg:flex-row items-center gap-12">
                    <div className="w-full lg:w-1/2 flex justify-center">
                      <div className="relative group p-4 glass-panel rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden">
                        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-inner bg-slate-900 border border-white/10">
                          <img 
                            src={superheroPortrait} 
                            alt="Dad Portrait" 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out brightness-105"
                          />
                          
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                          
                          <button 
                            onClick={() => {
                              setSunglassesDropped(!sunglassesDropped);
                              if (audioEnabled) synthInstance.playTone(523.25, 0.3, 'sine', 0.05);
                            }}
                            className="absolute top-4 right-4 z-20 px-3 py-2 bg-black/60 backdrop-blur-md border border-white/20 rounded-full hover:bg-sky-500 hover:text-white transition-all text-xs font-semibold tracking-wider shadow-md text-sky-200"
                          >
                            🕶️ Toggle Cool Factor
                          </button>

                          <AnimatePresence>
                            {sunglassesDropped && (
                              <motion.div
                                initial={{ y: -200, opacity: 0, scale: 1.5 }}
                                animate={{ y: 55, opacity: 1, scale: 1 }}
                                exit={{ y: -200, opacity: 0, scale: 1.5 }}
                                className="absolute inset-x-0 mx-auto w-36 h-10 pointer-events-none select-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
                              >
                                <svg viewBox="0 0 120 40" fill="none" className="w-full h-full fill-slate-900 stroke-sky-400 stroke-2">
                                  <path d="M10 15C10 10 25 10 35 12C45 13.5 50 18 50 25C50 32 30 35 20 32C10 29 10 20 10 15Z" fill="#1e293b" />
                                  <path d="M15 15C20 12 30 12 34 13.5" stroke="#3abef9" strokeWidth="1.5" />
                                  <path d="M110 15C110 10 95 10 85 12C75 13.5 70 18 70 25C70 32 90 35 100 32C110 29 110 20 110 15Z" fill="#1e293b" />
                                  <path d="M75 13.5C79 12 89 12 94 15" stroke="#3abef9" strokeWidth="1.5" />
                                  <path d="M50 16C54 14 66 14 70 16" strokeWidth="2.5" />
                                  <path d="M10 15C5 13 0 12 0 12" />
                                  <path d="M110 15C115 13 120 12 120 12" />
                                </svg>
                                <div className="text-center text-[9px] text-sky-300 font-semibold bg-black/50 backdrop-blur-sm rounded-full py-0.5 mt-1">SUPERHERO MODE ACTIVE</div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="absolute bottom-4 left-4 right-4 text-left z-10 pointer-events-none">
                            <span className="text-[10px] text-sky-300 uppercase tracking-widest font-mono">Real-life Hero Portrait</span>
                            <h3 className="text-xl font-serif font-bold text-white leading-tight">Best Dad in the World</h3>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="w-full lg:w-1/2 flex flex-col justify-center text-left">
                      <div className="w-12 h-12 bg-sky-500/10 rounded-full flex items-center justify-center border border-sky-400/20 mb-6 text-sky-400">
                        <Shield size={24} />
                      </div>
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 01 / Portrait</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6">
                        My Real-Life Superhero
                      </h3>
                      <div className="h-1 w-20 bg-gradient-to-r from-sky-400 to-powder-blue mb-8 rounded-full" />
                      
                      <p className="text-lg md:text-xl text-slate-300 leading-relaxed font-serif italic border-l-4 border-sky-400/40 pl-6 mb-8">
                        Some heroes wear capes.<br />
                        Mine wears a smile, works hard every day,<br />
                        and silently carries the entire family on his shoulders.
                      </p>

                      <p className="text-slate-400 leading-relaxed max-w-lg mb-6">
                        You are the anchor that keeps our family steady. Without asking for praise, you support our dreams, protect us from hardship, and lead by example.
                      </p>
                    </div>
                  </section>
                )}

                {/* 3. Memory Timeline Tab */}
                {activeTab === 'timeline' && (
                  <section className="py-8">
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 02 / Chronology</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white">Memory Timeline</h3>
                      <p className="text-slate-400 mt-2 max-w-xl mx-auto text-sm">
                        Click any milestone card to view the detailed memories. Scroll horizontally to travel through the years.
                      </p>
                    </div>

                    <div className="w-full overflow-x-auto py-6 px-4 scrollbar-thin relative cursor-grab active:cursor-grabbing">
                      <div className="flex gap-6 min-w-max pb-4">
                        {fatherImages.map((img, index) => (
                          <div 
                            key={img.id}
                            onClick={() => setSelectedImage(img)}
                            className="w-[280px] md:w-[310px] glass-panel rounded-2xl overflow-hidden border border-white/10 hover:border-sky-400/40 p-4 transition-all duration-300 hover:-translate-y-2 cursor-pointer shadow-lg group"
                          >
                            <div className="relative h-40 rounded-xl overflow-hidden bg-slate-900 border border-white/5 mb-4">
                              <img 
                                src={img.url} 
                                alt={img.title} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                              />
                              <div className="absolute top-3 left-3 px-3 py-1 bg-sky-500/90 text-white rounded-full font-serif text-xs font-semibold shadow-md">
                                {img.year}
                              </div>
                            </div>

                            <span className="text-[9px] uppercase font-mono tracking-widest text-sky-300 block mb-1">
                              {img.tag}
                            </span>
                            <h4 className="text-base font-serif font-semibold text-white leading-tight mb-2 group-hover:text-sky-300 transition-colors">
                              {img.title}
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                              {img.caption}
                            </p>

                            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-sky-200/50">
                              <span>Click to open details</span>
                              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform text-sky-300" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                )}

                {/* 4. Memory Flip Cards Tab */}
                {activeTab === 'memory-flip' && (
                  <section className="py-8">
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 03 / Memory Cards</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white">Click For A Memory</h3>
                      <p className="text-slate-400 mt-2 max-w-xl mx-auto text-sm">
                        Click each card to flip it and reveal the heartfelt memories and answers hidden behind the questions.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {fatherImages.slice(0, 6).map((img, idx) => (
                        <div 
                          key={img.id}
                          onClick={() => toggleFlip(img.id)}
                          className="flip-card cursor-pointer h-[320px] w-full"
                        >
                          <div className={`flip-card-inner relative w-full h-full ${flippedCards[img.id] ? 'flip-card-flipped' : ''}`}>
                            {/* Card Front */}
                            <div className="flip-card-front absolute inset-0 w-full h-full glass-panel border border-white/10 rounded-3xl p-6 flex flex-col justify-between shadow-xl">
                              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                              <div className="flex justify-between items-start">
                                <span className="text-xs font-mono text-sky-400">MEMORY 0{idx + 1}</span>
                                <Heart size={20} className="text-sky-300/40 animate-pulse" />
                              </div>

                              <div className="my-auto text-center px-4">
                                <h4 className="text-lg md:text-xl font-serif text-slate-100 leading-snug">
                                  "{img.prompt}"
                                </h4>
                              </div>

                              <div className="text-center text-xs text-sky-200/50">
                                Click to reveal answer
                              </div>
                            </div>

                            {/* Card Back */}
                            <div className="flip-card-back absolute inset-0 w-full h-full bg-navy-light/95 border border-sky-400/30 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
                              <div className="relative h-2/3 w-full bg-slate-900">
                                <img 
                                  src={img.url} 
                                  alt="memory" 
                                  className="w-full h-full object-cover" 
                                />
                                <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/60 rounded text-[9px] font-mono text-sky-300">
                                  {img.year}
                                </div>
                              </div>
                              <div className="p-4 flex-grow flex flex-col justify-center bg-gradient-to-b from-navy-light to-navy-dark">
                                <h4 className="text-xs font-bold text-sky-300 mb-1">{img.title}</h4>
                                <p className="text-xs text-slate-200 leading-relaxed font-serif italic">
                                  {img.revealedCaption}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 5. Handwritten Letter Tab */}
                {activeTab === 'letter' && (
                  <section className="py-8 max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 04 / Letter</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white">Things I Want To Tell You</h3>
                    </div>

                    <div className="letter-paper p-6 md:p-12 text-left">
                      <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/10">
                        <div className="font-handwritten text-2xl md:text-3xl text-sky-300">
                          My Letter To Dad
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          June 21, 2026
                        </div>
                      </div>

                      <div className="font-handwritten text-lg md:text-2xl leading-relaxed md:leading-loose text-slate-200 pl-4 md:pl-10 space-y-4">
                        {letterVisible && (
                          <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                              visible: {
                                transition: {
                                  staggerChildren: 0.1
                                }
                              }
                            }}
                          >
                            {[
                              "Dear Dad,",
                              "Thank you for being my dad.",
                              "Thank you for supporting me through every struggle, even when I never said it out loud.",
                              "I know I can be annoying sometimes, but I hope I get many more years to annoy you.",
                              "You may not always show your emotions, but I have always felt your love in every sacrifice, every effort, and every silent act of care.",
                              "You have worked hard for us, stood beside us, and protected us even when nobody noticed.",
                              "You are my biggest support system.",
                              "I don't like comparing people, but if I had to choose the best dad in the world, I would choose you every single time.",
                              "Every year I give gifts, money, or something material.",
                              "This time I wanted to give you something different.",
                              "I wanted to create something with my own hands, something made with my skills, something that comes directly from my heart.",
                              "Please take care of your health.",
                              "Please spend more time with us.",
                              "The older I grow, the more I realize how lucky I am to have you.",
                              "I hope I have made you proud.",
                              "And if I haven't yet, I promise I'm trying every day.",
                              "I love you, Dad.",
                              "Happy Father's Day."
                            ].map((line, idx) => (
                              <motion.p
                                key={idx}
                                variants={{
                                  hidden: { opacity: 0, y: 10 },
                                  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
                                }}
                                className="pb-2"
                              >
                                {line}
                              </motion.p>
                            ))}
                            
                            <motion.div
                              variants={{
                                hidden: { opacity: 0, y: 10 },
                                visible: { opacity: 1, y: 0, transition: { duration: 0.8 } }
                              }}
                              className="text-right mt-10 pr-4 md:pr-10"
                            >
                              <span className="font-serif italic text-sm md:text-base text-slate-400">With all my love,</span><br />
                              <span className="text-xl md:text-3xl text-glow-sky text-sky-200 block mt-2 font-handwritten font-semibold select-none">– Your Daughter ❤️</span>
                            </motion.div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </section>
                )}

                {/* 6. Dad Facts Tab */}
                {activeTab === 'facts' && (
                  <section className="py-8">
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 05 / Statistics</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white">Dad Facts</h3>
                      <p className="text-slate-400 mt-2 max-w-xl mx-auto text-sm">
                        A quick dashboard counting some of the infinite values you've provided over the years.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                      {/* Stat 1 */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/10 text-center flex flex-col justify-between h-40 shadow-lg">
                        <div className="w-10 h-10 mx-auto bg-sky-500/10 rounded-full flex items-center justify-center text-sky-400 border border-sky-400/20 mb-2">
                          <Calendar size={18} />
                        </div>
                        <div className="text-2xl md:text-3xl font-serif font-extrabold text-white text-glow-sky">
                          {yearsVal}+
                        </div>
                        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-2">
                          Years Supporting Me
                        </div>
                      </div>

                      {/* Stat 2 */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/10 text-center flex flex-col justify-between h-40 shadow-lg">
                        <div className="w-10 h-10 mx-auto bg-sky-500/10 rounded-full flex items-center justify-center text-sky-400 border border-sky-400/20 mb-2">
                          <Heart size={18} className="fill-sky-500/20" />
                        </div>
                        <div className="text-2xl md:text-3xl font-serif font-extrabold text-white text-glow-sky">
                          {sacrificesVal}+
                        </div>
                        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-2">
                          Sacrifices Made
                        </div>
                      </div>

                      {/* Stat 3 */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/10 text-center flex flex-col justify-between h-40 shadow-lg">
                        <div className="w-10 h-10 mx-auto bg-sky-500/10 rounded-full flex items-center justify-center text-sky-400 border border-sky-400/20 mb-2">
                          <Sparkles size={18} />
                        </div>
                        <div className="text-2xl md:text-3xl font-serif font-extrabold text-white text-glow-sky">
                          Infinite
                        </div>
                        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-2">
                          Love &amp; Protection
                        </div>
                      </div>

                      {/* Stat 4 */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/10 text-center flex flex-col justify-between h-40 shadow-lg">
                        <div className="w-10 h-10 mx-auto bg-sky-500/10 rounded-full flex items-center justify-center text-sky-400 border border-sky-400/20 mb-2">
                          <Smile size={18} />
                        </div>
                        <div className="text-2xl md:text-3xl font-serif font-extrabold text-white text-glow-sky">
                          Unlimited
                        </div>
                        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-2">
                          Patience with Me
                        </div>
                      </div>

                      {/* Stat 5 */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/10 text-center flex flex-col justify-between h-40 shadow-lg sm:col-span-2 lg:col-span-1">
                        <div className="w-10 h-10 mx-auto bg-sky-500/10 rounded-full flex items-center justify-center text-sky-400 border border-sky-400/20 mb-2">
                          <Award size={18} />
                        </div>
                        <div className="text-base font-serif font-bold text-white text-glow-sky">
                          Lifetime
                        </div>
                        <div className="text-[9px] font-semibold text-sky-300 uppercase tracking-widest">
                          Best Dad Ever
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* 7. Gallery Tab */}
                {activeTab === 'gallery' && (
                  <section className="py-8">
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 06 / Photo Wall</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white">Our Photo Wall</h3>
                      <p className="text-slate-400 mt-2 max-w-xl mx-auto text-sm">
                        A premium Pinterest masonry collection of our memories. Click any image to open full details.
                      </p>
                    </div>

                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6 [column-fill:_balance]">
                      {fatherImages.map((img) => (
                        <div
                          key={img.id}
                          onClick={() => setSelectedImage(img)}
                          className="break-inside-avoid relative overflow-hidden rounded-2xl border border-white/10 shadow-lg cursor-pointer group bg-slate-900"
                        >
                          <div className="absolute top-3 left-3 z-10 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-[9px] font-mono tracking-wider text-sky-300">
                            {img.year}
                          </div>
                          
                          <img 
                            src={img.url} 
                            alt={img.title} 
                            className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 group-hover:brightness-105"
                          />

                          <div className="absolute inset-0 border border-transparent group-hover:border-sky-400/50 rounded-2xl transition-all duration-300 pointer-events-none" />
                          
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-left">
                            <span className="text-[9px] font-mono tracking-widest text-sky-300 uppercase mb-1">{img.tag}</span>
                            <h4 className="text-base font-serif font-bold text-white leading-tight mb-1">{img.title}</h4>
                            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{img.caption}</p>
                            <span className="mt-2 text-[9px] text-sky-200 font-semibold uppercase tracking-wider flex items-center gap-1">
                              View details ➔
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 8. Reasons / Gratitude Tab */}
                {activeTab === 'reasons' && (
                  <section className="py-8">
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-widest text-sky-300 font-semibold mb-2 block">Section 07 / Reasons</span>
                      <h3 className="text-3xl md:text-5xl font-serif font-bold text-white">Why You Are The Best</h3>
                      <p className="text-slate-400 mt-2 max-w-xl mx-auto text-sm">
                        Hover over these cards to release small floating hearts.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                      {[
                        { title: "Because you never gave up.", text: "Whenever times got tough, you held your head high and showed us that perseverance is the only way forward." },
                        { title: "Because you always protected us.", text: "From late night worries to shielding us from life's hardships, we always felt safe behind you." },
                        { title: "Because you worked hard.", text: "Your sweat and dedication built the very foundation of the life and opportunities we enjoy today." },
                        { title: "Because you cared silently.", text: "No announcements, no demands for recognition. Your love is written in every silent act of protection and care." },
                        { title: "Because you believed in me.", text: "When I doubted myself, your quiet confidence gave me the courage to stand up and try again." },
                        { title: "Because you are my hero.", text: "If I could combine all the qualities of strength, kindness, and love, they would spell your name." }
                      ].map((reason, idx) => (
                        <motion.div
                          key={idx}
                          className="glass-panel p-6 rounded-2xl border border-white/10 shadow-lg relative group overflow-hidden cursor-pointer"
                          whileHover={{ 
                            y: -5,
                            borderColor: 'rgba(128, 196, 233, 0.4)',
                            boxShadow: '0 10px 30px rgba(128, 196, 233, 0.15)'
                          }}
                          onMouseEnter={() => {
                            if (audioEnabled) {
                              synthInstance.playTone(523.25 + (idx * 60), 0.3, 'sine', 0.03);
                            }
                          }}
                        >
                          <span className="absolute top-4 right-6 font-mono text-[9px] text-sky-400/40 font-bold">REASON #0{idx + 1}</span>
                          <div className="w-10 h-10 bg-sky-500/10 rounded-full flex items-center justify-center border border-sky-400/20 text-sky-400 mb-4 group-hover:scale-110 transition-transform">
                            <Heart size={16} className="group-hover:fill-sky-400 transition-colors" />
                          </div>
                          
                          <h4 className="text-lg font-serif font-bold text-white mb-2 group-hover:text-sky-300 transition-colors">
                            {reason.title}
                          </h4>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {reason.text}
                          </p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Final Signoff */}
                    <div className="text-center max-w-2xl mx-auto py-12 border-t border-white/5">
                      <Quote className="mx-auto text-sky-300/20 mb-6" size={48} />
                      
                      <h4 className="text-2xl md:text-4xl font-serif leading-snug text-slate-100 font-semibold mb-6">
                        "If I could choose my father in every lifetime,<br />
                        I would still choose you.<br />
                        <span className="text-sky-300 text-glow-sky">Again.</span> And <span className="text-sky-300 text-glow-sky">again.</span> And <span className="text-sky-300 text-glow-sky">again.</span>"
                      </h4>
                      
                      <p className="text-xl md:text-2xl font-serif text-white tracking-wide text-glow-sky font-semibold mb-12">
                        Happy Father's Day ❤️
                      </p>

                      <div className="mb-12 select-none">
                        <span className="text-[10px] text-slate-500 font-mono tracking-widest block uppercase mb-1">Designed and Built by</span>
                        <span className="font-handwritten text-3xl md:text-5xl text-sky-200 glow-signature">
                          Made with Love by Ujasvi
                        </span>
                      </div>

                      {/* Emotional action */}
                      <button
                        onClick={triggerConfettiAndOverlay}
                        className="px-8 py-4 bg-gradient-to-r from-red-500 via-pink-600 to-sky-600 text-white font-bold rounded-full shadow-[0_0_20px_rgba(239,68,68,0.4)] border border-red-300/30 transition-all hover:scale-105 flex items-center gap-3 cursor-pointer text-sm animate-pulse mx-auto"
                      >
                        <Heart className="fill-white" size={16} />
                        <span>One Last Message ❤️</span>
                      </button>
                    </div>
                  </section>
                )}
              </div>

              {/* ----------------- PAGE TURNER FOOTER CONTROLS ----------------- */}
              <div className="mt-16 pt-6 border-t border-white/5 flex items-center justify-between select-none">
                {activeTab !== 'home' ? (
                  <button
                    onClick={() => {
                      const idx = tabs.findIndex(t => t.id === activeTab);
                      if (idx > 0) setActiveTab(tabs[idx - 1].id);
                    }}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs font-semibold text-sky-200 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>Previous Section</span>
                  </button>
                ) : <div />}

                {activeTab !== 'reasons' ? (
                  <button
                    onClick={() => {
                      const idx = tabs.findIndex(t => t.id === activeTab);
                      if (idx < tabs.length - 1) setActiveTab(tabs[idx + 1].id);
                    }}
                    className="px-5 py-2 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-400/30 rounded-full text-xs font-semibold text-sky-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>Next Section</span>
                    <ArrowRight size={14} />
                  </button>
                ) : <div />}
              </div>

            </motion.div>
          </AnimatePresence>
        </main>
      )}

      {/* ----------------- UPGRADED LIGHTBOX MODAL GALLERY ----------------- */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)} // Click outside to close modal
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 md:p-6 backdrop-blur-md cursor-zoom-out"
          >
            {/* Inner Modal Card Container */}
            <div 
              onClick={(e) => e.stopPropagation()} // Prevent modal close when clicking inside card
              className="max-w-5xl w-full flex flex-col lg:flex-row items-center gap-6 relative bg-navy/95 border border-white/15 p-6 md:p-8 rounded-3xl shadow-2xl cursor-default select-none"
            >
              {/* EXIT X BUTTON: Inside card corner, highly visible, no clashing */}
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 z-30 p-2 bg-white/10 hover:bg-white/20 text-white hover:text-red-400 border border-white/15 rounded-full transition-all shadow-md cursor-pointer flex items-center justify-center"
                title="Close Details"
              >
                <X size={18} />
              </button>

              {/* Photo View */}
              <div className="w-full lg:w-2/3 flex items-center justify-center max-h-[50vh] md:max-h-[65vh]">
                <img 
                  src={selectedImage.url} 
                  alt={selectedImage.title} 
                  className="max-h-[50vh] md:max-h-[65vh] w-auto max-w-full object-contain rounded-xl border border-white/10 shadow-lg bg-slate-950" 
                />
              </div>

              {/* Information Panel */}
              <div className="w-full lg:w-1/3 text-left glass-panel p-6 rounded-2xl border border-white/10 relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-sky-500/5 via-transparent to-transparent pointer-events-none" />

                <div className="flex items-center gap-3 mb-3">
                  <span className="px-2.5 py-0.5 bg-sky-500 text-white rounded-full font-serif text-xs font-semibold shadow-sm">
                    {selectedImage.year}
                  </span>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-sky-300">
                    {selectedImage.tag}
                  </span>
                </div>

                <h3 className="text-xl md:text-2xl font-serif font-bold text-white mb-3">
                  {selectedImage.title}
                </h3>
                
                <div className="h-[1px] w-full bg-white/10 mb-4" />

                <p className="text-slate-200 leading-relaxed font-serif italic text-sm md:text-base mb-6 border-l-2 border-sky-400/40 pl-3">
                  "{selectedImage.caption}"
                </p>

                {/* Footer buttons within detail panel */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      confetti({ particleCount: 30, spread: 60, colors: ['#80C4E9', '#3ABEF9'] });
                      if (audioEnabled) synthInstance.playTone(440, 0.4, 'sine', 0.05);
                    }}
                    className="flex-grow py-2.5 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(58,190,249,0.3)] hover:scale-[1.02] cursor-pointer"
                  >
                    <Heart size={12} className="fill-white" />
                    <span>Send a Hug</span>
                  </button>
                  
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="flex-grow py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-semibold rounded-xl border border-white/10 transition-colors text-xs flex items-center justify-center gap-1 hover:scale-[1.02] cursor-pointer"
                  >
                    <span>← Exit View</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------- EXTRA EMOTIONAL FEATURE OVERLAY ----------------- */}
      <AnimatePresence>
        {showLastMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#050C16]/98 flex items-center justify-center p-6 backdrop-blur-xl overflow-y-auto"
          >
            {/* Heart float generator */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
              {Array.from({ length: 15 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: "110vh", x: `${Math.random() * 100}vw`, scale: Math.random() * 0.5 + 0.5, opacity: 0 }}
                  animate={{ y: "-10vh", x: `calc(${Math.random() * 100}vw + ${(Math.random() * 200) - 100}px)`, opacity: [0, 0.8, 0.8, 0] }}
                  transition={{ duration: Math.random() * 6 + 6, repeat: Infinity, delay: Math.random() * 2 }}
                  className="absolute text-red-400 text-2xl select-none"
                >
                  ❤️
                </motion.div>
              ))}
            </div>

            {/* Content box */}
            <motion.div 
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="max-w-2xl w-full glass-panel p-8 md:p-12 rounded-3xl border border-red-500/20 shadow-2xl relative text-center z-10 bg-gradient-to-b from-[#0B192C]/80 to-[#050C16]/95"
            >
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-red-500/5 via-transparent to-transparent pointer-events-none" />

              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg border border-red-300/30 mb-8 animate-pulse">
                <Heart className="text-white fill-white" size={32} />
              </div>

              <h3 className="text-2xl md:text-4xl font-serif text-white font-bold mb-8 leading-snug text-glow-sky">
                Thank you for being my first hero,<br />
                my strongest support,<br />
                and my forever home.
              </h3>

              <p className="text-3xl md:text-5xl font-handwritten text-sky-200 mb-12 select-none">
                I love you, Dad.
              </p>

              <div className="h-[1px] w-24 bg-white/10 mx-auto mb-8" />

              <button 
                onClick={() => {
                  setShowLastMessage(false);
                  confetti.reset();
                }}
                className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-full border border-white/20 hover:scale-105 transition-transform duration-300 cursor-pointer text-xs"
              >
                Go Back to Memories
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
