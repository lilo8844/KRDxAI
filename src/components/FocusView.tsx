"use client";

import React, { useState, useEffect, useRef } from "react";
import { useStudyStore } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import { Clock, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles } from "lucide-react";

interface AudioTrack {
  id: string;
  name: string;
  desc: string;
  url: string;
  isPlaying: boolean;
  volume: number;
}

export default function FocusView() {
  const {
    addFocusTime,
    language,
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    ambientProfile,
    ambientVolume,
    audibleTicking,
  } = useStudyStore();
  const t = translations[language];

  // Pomodoro States
  const [timerMode, setTimerMode] = useState<"focus" | "short" | "long">("focus");
  const [timeLeft, setTimeLeft] = useState(() => (focusDuration || 25) * 60);
  const [isActive, setIsActive] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Piano custom states
  const [selectedPianoTrack, setSelectedPianoTrack] = useState("/music/piano.m4a");
  const [selectedItalianTrack, setSelectedItalianTrack] = useState("/music/italian-tempo.m4a");
  const [selectedFrenchTrack, setSelectedFrenchTrack] = useState("/music/french-amour.m4a");

  const [pianoCurrentTime, setPianoCurrentTime] = useState(0);
  const [pianoDuration, setPianoDuration] = useState(0);
  const [italianCurrentTime, setItalianCurrentTime] = useState(0);
  const [italianDuration, setItalianDuration] = useState(0);
  const [frenchCurrentTime, setFrenchCurrentTime] = useState(0);
  const [frenchDuration, setFrenchDuration] = useState(0);

  const initialTimes = {
    focus: (focusDuration || 25) * 60,
    short: (shortBreakDuration || 5) * 60,
    long: (longBreakDuration || 15) * 60,
  };

  // Audio Mixer States
  const [tracks, setTracks] = useState<AudioTrack[]>([
    { id: "lofi", name: "Lo-Fi Beats", desc: "Chill beats to study to", url: "/music/lofi.m4a", isPlaying: false, volume: 0.5 },
    { id: "rain", name: "Gentle Rain", desc: "Soothing rain pattering", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", isPlaying: false, volume: 0.4 },
    { id: "forest", name: "Forest Stream", desc: "Birds & trickling water", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", isPlaying: false, volume: 0.3 },
    { id: "cafe", name: "Coffee Shop", desc: "Subtle clatter & conversations", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", isPlaying: false, volume: 0.4 },
    { id: "piano", name: "Soft Piano", desc: "Relaxing piano melodies", url: "/music/piano.m4a", isPlaying: false, volume: 0.5 },
    { id: "interstellar", name: "Interstellar Space", desc: "Deep space cinematic ambiance", url: "/music/interstellar.m4a", isPlaying: false, volume: 0.5 },
    { id: "italian", name: "Classic Italian", desc: "Famous classic Italian melodies", url: "/music/italian-tempo.m4a", isPlaying: false, volume: 0.5 },
    { id: "french", name: "French Pop", desc: "Pop melodies by VIDEOCLUB", url: "/music/french-amour.m4a", isPlaying: false, volume: 0.5 },
  ]);

  // Audio Refs
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});
  const alarmAudioRef = useRef<HTMLAudioElement | null>(null);

  const setupPianoListeners = (audio: HTMLAudioElement) => {
    audio.ontimeupdate = () => {
      setPianoCurrentTime(audio.currentTime);
    };
    audio.ondurationchange = () => {
      setPianoDuration(audio.duration || 0);
    };
    audio.onloadedmetadata = () => {
      setPianoDuration(audio.duration || 0);
    };
  };

  const getOrCreatePianoAudio = (trackUrl?: string) => {
    if (typeof window === "undefined") return null;
    const url = trackUrl || selectedPianoTrack;
    let audio = audioRefs.current["piano"];

    if (!audio) {
      audio = new Audio(url);
      audio.loop = true;
      audioRefs.current["piano"] = audio;
      setupPianoListeners(audio);
    } else if (audio.src !== window.location.origin + url && !audio.src.endsWith(url)) {
      audio.pause();
      audio = new Audio(url);
      audio.loop = true;
      audioRefs.current["piano"] = audio;
      setupPianoListeners(audio);
    }
    return audio;
  };

  const setupItalianListeners = (audio: HTMLAudioElement) => {
    audio.ontimeupdate = () => {
      setItalianCurrentTime(audio.currentTime);
    };
    audio.ondurationchange = () => {
      setItalianDuration(audio.duration || 0);
    };
    audio.onloadedmetadata = () => {
      setItalianDuration(audio.duration || 0);
    };
  };

  const getOrCreateItalianAudio = (trackUrl?: string) => {
    if (typeof window === "undefined") return null;
    const url = trackUrl || selectedItalianTrack;
    let audio = audioRefs.current["italian"];

    if (!audio) {
      audio = new Audio(url);
      audio.loop = true;
      audioRefs.current["italian"] = audio;
      setupItalianListeners(audio);
    } else if (audio.src !== window.location.origin + url && !audio.src.endsWith(url)) {
      audio.pause();
      audio = new Audio(url);
      audio.loop = true;
      audioRefs.current["italian"] = audio;
      setupItalianListeners(audio);
    }
    return audio;
  };

  const setupFrenchListeners = (audio: HTMLAudioElement) => {
    audio.ontimeupdate = () => {
      setFrenchCurrentTime(audio.currentTime);
    };
    audio.ondurationchange = () => {
      setFrenchDuration(audio.duration || 0);
    };
    audio.onloadedmetadata = () => {
      setFrenchDuration(audio.duration || 0);
    };
  };

  const getOrCreateFrenchAudio = (trackUrl?: string) => {
    if (typeof window === "undefined") return null;
    const url = trackUrl || selectedFrenchTrack;
    let audio = audioRefs.current["french"];

    if (!audio) {
      audio = new Audio(url);
      audio.loop = true;
      audioRefs.current["french"] = audio;
      setupFrenchListeners(audio);
    } else if (audio.src !== window.location.origin + url && !audio.src.endsWith(url)) {
      audio.pause();
      audio = new Audio(url);
      audio.loop = true;
      audioRefs.current["french"] = audio;
      setupFrenchListeners(audio);
    }
    return audio;
  };

  // Client-side initialization of HTML5 Audio objects
  useEffect(() => {
    if (typeof window === "undefined") return;

    tracks.forEach((track) => {
      if (track.id === "piano") {
        // Explicitly create the default piano Audio element and set loop
        getOrCreatePianoAudio(selectedPianoTrack);
        return;
      }
      if (track.id === "italian") {
        // Explicitly create the default Italian Audio element and set loop
        getOrCreateItalianAudio(selectedItalianTrack);
        return;
      }
      if (track.id === "french") {
        // Explicitly create the default French Audio element and set loop
        getOrCreateFrenchAudio(selectedFrenchTrack);
        return;
      }

      if (!audioRefs.current[track.id]) {
        const audio = new Audio(track.url);
        audio.loop = true;
        audioRefs.current[track.id] = audio;
      }
    });

    if (!alarmAudioRef.current) {
      alarmAudioRef.current = new Audio("/music/alarm.mp3");
    }

    return () => {
      Object.values(audioRefs.current).forEach((audio) => {
        if (audio) {
          audio.pause();
        }
      });
      if (alarmAudioRef.current) {
        alarmAudioRef.current.pause();
      }
    };
  }, []);

  // Synchronize local ambient track play state with the global ambientProfile setting
  useEffect(() => {
    if (!ambientProfile) return;
    setTracks((prev) =>
      prev.map((track) => ({
        ...track,
        isPlaying: track.id === ambientProfile,
      }))
    );
  }, [ambientProfile]);

  // Sync audio with master timer state changes (play active tracks when timer runs, pause all when timer is paused)
  useEffect(() => {
    tracks.forEach((track) => {
      const audio = audioRefs.current[track.id];
      if (audio) {
        if (isActive && track.isPlaying) {
          audio.volume = track.volume * (ambientVolume ?? 0.5);
          audio.play().catch((err) => console.log("Audio play deferred or failed", err));
        } else if (!isActive) {
          audio.pause();
        }
      }
    });
  }, [isActive, ambientVolume]);

  useEffect(() => {
    // Reset timer when mode changes or settings durations update
    setTimeLeft(initialTimes[timerMode]);
    setIsActive(false);
    setSecondsElapsed(0);
  }, [timerMode, focusDuration, shortBreakDuration, longBreakDuration]);

  const playTickSound = () => {
    if (typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      console.log("AudioContext ticking sound play failed", e);
    }
  };

  // Pomodoro Interval Ticker
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        if (audibleTicking) {
          playTickSound();
        }
        setTimeLeft((prev) => prev - 1);
        setSecondsElapsed((prev) => {
          const next = prev + 1;
          if (next >= 60) {
            addFocusTime(1);
            return 0;
          }
          return next;
        });
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      // Play alarm chime
      if (alarmAudioRef.current) {
        alarmAudioRef.current.currentTime = 0;
        alarmAudioRef.current.play().catch((err) => console.log("Alarm play deferred or failed", err));
      }
      // If completed focus session
      if (timerMode === "focus") {
        setTimeout(() => alert(t.focusAlertSuccess), 100);
      } else {
        setTimeout(() => alert(t.focusAlertBreakOver), 100);
      }
      setTimeLeft(initialTimes[timerMode]);
      setSecondsElapsed(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, timerMode, audibleTicking]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(initialTimes[timerMode]);
    setSecondsElapsed(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Circular progress math
  const maxSeconds = initialTimes[timerMode];
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - ((maxSeconds - timeLeft) / maxSeconds) * circumference;

  // Audio Handlers
  const togglePianoPlay = (e?: React.MouseEvent) => {
    if (e) {
      const target = e.target as HTMLElement;
      if (
        target.closest(".piano-control-button") || 
        target.closest(".piano-progress-bar") || 
        target.closest(".piano-track-select")
      ) {
        return;
      }
    }

    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== "piano") return track;
        const newState = !track.isPlaying;
        const audio = getOrCreatePianoAudio();
        if (audio) {
          if (newState && isActive) {
            audio.volume = track.volume;
            // Play immediately on direct user click/touch to unlock audio in the browser
            audio.play().catch((err) => console.log("Piano audio play failed", err));
          } else {
            audio.pause();
          }
        }
        return { ...track, isPlaying: newState };
      })
    );
  };

  const toggleItalianPlay = (e?: React.MouseEvent) => {
    if (e) {
      const target = e.target as HTMLElement;
      if (
        target.closest(".italian-control-button") || 
        target.closest(".italian-progress-bar") || 
        target.closest(".italian-track-select")
      ) {
        return;
      }
    }

    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== "italian") return track;
        const newState = !track.isPlaying;
        const audio = getOrCreateItalianAudio();
        if (audio) {
          if (newState && isActive) {
            audio.volume = track.volume;
            // Play immediately on direct user click/touch to unlock audio in the browser
            audio.play().catch((err) => console.log("Italian audio play failed", err));
          } else {
            audio.pause();
          }
        }
        return { ...track, isPlaying: newState };
      })
    );
  };

  const handleToggleTrack = (id: string) => {
    if (id === "piano") {
      togglePianoPlay();
      return;
    }
    if (id === "italian") {
      toggleItalianPlay();
      return;
    }
    if (id === "french") {
      toggleFrenchPlay();
      return;
    }

    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== id) return track;

        const newState = !track.isPlaying;
        let audio = audioRefs.current[id];

        if (!audio && typeof window !== "undefined") {
          audio = new Audio(track.url);
          audio.loop = true;
          audioRefs.current[id] = audio;
        }

        if (audio) {
          if (newState && isActive) {
            audio.volume = track.volume;
            // Play immediately on direct user click/touch to unlock audio in the browser
            audio.play().catch((err) => console.log("Audio play deferred or failed", err));
          } else {
            audio.pause();
          }
        }
        return { ...track, isPlaying: newState };
      })
    );
  };

  const handleVolumeChange = (id: string, vol: number) => {
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== id) return track;
        let audio = audioRefs.current[id];

        if (!audio && typeof window !== "undefined") {
          if (id === "piano") {
            audio = getOrCreatePianoAudio();
          } else if (id === "italian") {
            audio = getOrCreateItalianAudio();
          } else if (id === "french") {
            audio = getOrCreateFrenchAudio();
          } else {
            audio = new Audio(track.url);
            audio.loop = true;
            audioRefs.current[id] = audio;
          }
        }

        if (audio) {
          audio.volume = vol;
        }
        return { ...track, volume: vol };
      })
    );
  };

  const formatProgressTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60).toString().padStart(2, "0");
    const secs = Math.floor(time % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleProgressSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setPianoCurrentTime(time);
    const audio = audioRefs.current["piano"];
    if (audio) {
      audio.currentTime = time;
    }
  };

  const handlePianoTrackChange = (newUrl: string) => {
    setSelectedPianoTrack(newUrl);
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== "piano") return track;
        
        // Update URL
        const updatedTrack = { ...track, url: newUrl };
        
        // Re-create the piano Audio element explicitly pointing to the new URL
        let audio = audioRefs.current["piano"];
        if (audio) {
          audio.pause();
        }
        
        audio = new Audio(newUrl);
        audio.loop = true;
        audioRefs.current["piano"] = audio;
        setupPianoListeners(audio);
        
        // If it was playing, play the new track immediately
        if (track.isPlaying) {
          audio.volume = track.volume;
          audio.play().catch((err) => console.log("Piano audio play failed", err));
        }
        
        return updatedTrack;
      })
    );
  };

  const handleItalianProgressSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setItalianCurrentTime(time);
    const audio = audioRefs.current["italian"];
    if (audio) {
      audio.currentTime = time;
    }
  };

  const handleItalianTrackChange = (newUrl: string) => {
    setSelectedItalianTrack(newUrl);
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== "italian") return track;
        
        // Update URL
        const updatedTrack = { ...track, url: newUrl };
        
        // Re-create the Italian Audio element explicitly pointing to the new URL
        let audio = audioRefs.current["italian"];
        if (audio) {
          audio.pause();
        }
        
        audio = new Audio(newUrl);
        audio.loop = true;
        audioRefs.current["italian"] = audio;
        setupItalianListeners(audio);
        
        // If it was playing, play the new track immediately
        if (track.isPlaying) {
          audio.volume = track.volume;
          audio.play().catch((err) => console.log("Italian audio play failed", err));
        }
        
        return updatedTrack;
      })
    );
  };

  const toggleFrenchPlay = (e?: React.MouseEvent) => {
    if (e) {
      const target = e.target as HTMLElement;
      if (
        target.closest(".french-control-button") || 
        target.closest(".french-progress-bar") || 
        target.closest(".french-track-select")
      ) {
        return;
      }
    }

    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== "french") return track;
        const newState = !track.isPlaying;
        const audio = getOrCreateFrenchAudio();
        if (audio) {
          if (newState && isActive) {
            audio.volume = track.volume;
            // Play immediately on direct user click/touch to unlock audio in the browser
            audio.play().catch((err) => console.log("French audio play failed", err));
          } else {
            audio.pause();
          }
        }
        return { ...track, isPlaying: newState };
      })
    );
  };

  const handleFrenchProgressSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setFrenchCurrentTime(time);
    const audio = audioRefs.current["french"];
    if (audio) {
      audio.currentTime = time;
    }
  };

  const handleFrenchTrackChange = (newUrl: string) => {
    setSelectedFrenchTrack(newUrl);
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id !== "french") return track;
        
        // Update URL
        const updatedTrack = { ...track, url: newUrl };
        
        // Re-create the French Audio element explicitly pointing to the new URL
        let audio = audioRefs.current["french"];
        if (audio) {
          audio.pause();
        }
        
        audio = new Audio(newUrl);
        audio.loop = true;
        audioRefs.current["french"] = audio;
        setupFrenchListeners(audio);
        
        // If it was playing, play the new track immediately
        if (track.isPlaying) {
          audio.volume = track.volume;
          audio.play().catch((err) => console.log("French audio play failed", err));
        }
        
        return updatedTrack;
      })
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <Clock className="text-rose-500" />
          {t.focusTitle}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {t.focusDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Pomodoro circular timer */}
        <div className="lg:col-span-4 border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 md:p-8 flex flex-col items-center justify-between min-h-[420px] lg:sticky lg:top-6 self-start">
          {/* Mode Switchers */}
          <div className="flex gap-1.5 p-1 rounded-xl bg-zinc-950/80 border border-border">
            {(["focus", "short", "long"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setTimerMode(mode)}
                className={`text-xs px-4 py-3 min-h-[48px] rounded-lg font-bold capitalize transition-all ${
                  timerMode === mode
                    ? "bg-rose-600/10 border border-rose-500/20 text-rose-400"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {mode === "focus" ? t.focusSession : mode === "short" ? t.shortBreak : t.longBreak}
              </button>
            ))}
          </div>

          {/* Visual Circular Timer */}
          <div className="relative flex items-center justify-center my-8 select-none">
            <svg className="w-52 h-52 transform -rotate-90">
              <circle
                cx="104"
                cy="104"
                r={radius}
                className="stroke-zinc-800/40"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="104"
                cy="104"
                r={radius}
                className="stroke-rose-500 transition-all duration-300 timer-pulse"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center h-44 w-44 rounded-full bg-zinc-950/20 dark:bg-zinc-950/40 border border-border/40 backdrop-blur-md shadow-inner shadow-black/20">
              <span className="text-4xl font-extrabold tracking-tight text-zinc-100 font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1.5 font-bold">
                {isActive ? t.ticking : t.paused}
              </span>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex gap-4 w-full">
            <button
              onClick={toggleTimer}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-5 py-3.5 font-bold text-sm text-white shadow-lg shadow-rose-500/20 transition-all active:scale-[0.98]"
            >
              {isActive ? (
                <>
                  <Pause size={16} /> {t.pauseTimer}
                </>
              ) : (
                <>
                  <Play size={16} fill="white" /> {t.startTimer}
                </>
              )}
            </button>
            <button
              onClick={resetTimer}
              className="px-5 py-3.5 rounded-xl border border-border bg-zinc-950/80 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Right Column: Audio Ambient Soundscape Mixer */}
        <div className="lg:col-span-8 border border-border bg-card/30 backdrop-blur-md rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex justify-between items-center border-b border-border pb-4">
            <h2 className="text-lg font-bold text-zinc-200 flex items-center gap-2">
              <img
                src="/logo.png"
                alt="KRDxAi Logo"
                className="h-6 w-6 object-cover rounded-full border border-border/40"
              />
              {t.mixerTitle}
            </h2>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{t.mixerChannels}</span>
          </div>

          {/* Channels Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tracks.map((track) => {
              // Get translated name and description dynamically
              const getTrackTranslation = (id: string) => {
                switch (id) {
                  case "lofi":
                    return { name: t.lofiBeats, desc: t.lofiBeatsDesc };
                  case "rain":
                    return { name: t.gentleRain, desc: t.gentleRainDesc };
                  case "forest":
                    return { name: t.forestStream, desc: t.forestStreamDesc };
                  case "cafe":
                    return { name: t.coffeeShop, desc: t.coffeeShopDesc };
                  case "piano":
                    return { name: t.softPiano, desc: t.softPianoDesc };
                  case "interstellar":
                    return { 
                      name: language === "ku" ? "بۆشایی نێوان ئەستێرەکان" : "Interstellar Space", 
                      desc: language === "ku" ? "کەشێکی سینەمایی بۆشایی قووڵ" : "Deep space cinematic ambiance" 
                    };
                  case "italian":
                    return {
                      name: language === "ku" ? "کلاسیک ئیتاڵی" : "Classic Italian",
                      desc: language === "ku" ? "ئاوازە کلاسیکە بەناوبانگەکانی ئیتاڵی" : "Famous classic Italian melodies"
                    };
                  case "french":
                    return {
                      name: language === "ku" ? "پۆپی فەڕەنسی" : "French Pop",
                      desc: language === "ku" ? "ئاوازە پۆپەکانی گرووپی VIDEOCLUB" : "Pop melodies by VIDEOCLUB"
                    };
                  default:
                    return { name: track.name, desc: track.desc };
                }
              };
              const { name, desc } = getTrackTranslation(track.id);

              if (track.id === "piano" || track.id === "italian" || track.id === "french") {
                const isPiano = track.id === "piano";
                const isItalian = track.id === "italian";
                const isFrench = track.id === "french";
                const selectedTrack = isPiano ? selectedPianoTrack : (isItalian ? selectedItalianTrack : selectedFrenchTrack);
                const currentTime = isPiano ? pianoCurrentTime : (isItalian ? italianCurrentTime : frenchCurrentTime);
                const duration = isPiano ? pianoDuration : (isItalian ? italianDuration : frenchDuration);
                const progressSeek = isPiano ? handleProgressSeek : (isItalian ? handleItalianProgressSeek : handleFrenchProgressSeek);
                const trackChange = isPiano ? handlePianoTrackChange : (isItalian ? handleItalianTrackChange : handleFrenchTrackChange);
                const togglePlay = isPiano ? togglePianoPlay : (isItalian ? toggleItalianPlay : toggleFrenchPlay);

                const pianoTabs = [
                  { name: language === "ku" ? "کلاسیک" : "Classic", url: "/music/piano.m4a" },
                  { name: language === "ku" ? "ئارام" : "Ambient", url: "/music/piano-ambient.m4a" },
                  { name: language === "ku" ? "ئارامکەرەوە" : "Calm", url: "/music/piano-calm.m4a" },
                  { name: language === "ku" ? "درەنگانی شەو" : "Late Night", url: "/music/piano-tired.m4a" },
                ];

                const italianTabs = [
                  { name: "Felicità", url: "/music/italian-felicita.m4a" },
                  { name: "L'italiano", url: "/music/italian-litaliano.m4a" },
                  { name: language === "ku" ? "کات دەڕوات" : "Il Tempo", url: "/music/italian-tempo.m4a" },
                  { name: "Serenata", url: "/music/italian-serenata.m4a" },
                  { name: "Ci será", url: "/music/italian-cisara.m4a" },
                  { name: "Solo noi", url: "/music/italian-solonoi.m4a" },
                ];

                const frenchTabs = [
                  { name: "Amour plastique", url: "/music/french-amour.m4a" },
                  { name: "Roi", url: "/music/french-roi.m4a" },
                  { name: "Mai", url: "/music/french-mai.m4a" },
                ];

                const tabs = isPiano ? pianoTabs : (isItalian ? italianTabs : frenchTabs);
                const controlClass = isPiano ? "piano-control-button" : (isItalian ? "italian-control-button" : "french-control-button");
                const progressClass = isPiano ? "piano-progress-bar" : (isItalian ? "italian-progress-bar" : "french-progress-bar");
                const selectClass = isPiano ? "piano-track-select" : (isItalian ? "italian-track-select" : "french-track-select");

                return (
                  <div
                    key={track.id}
                    onClick={(e) => togglePlay(e)}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer min-h-[250px] relative overflow-hidden group ${
                      track.isPlaying
                        ? "bg-rose-950/15 border-rose-500/30 text-rose-400"
                        : "bg-zinc-900/20 border-border/80 text-zinc-300 hover:border-zinc-800"
                    }`}
                  >
                    {/* Subtle Background Watermark Logo */}
                    <img
                      src="/logo.png"
                      alt="watermark"
                      className="absolute right-3 bottom-3 w-16 h-16 object-cover opacity-[0.03] pointer-events-none group-hover:scale-105 transition-all duration-300"
                    />
                    {/* Header Row */}
                    <div className="flex justify-between items-start w-full">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-zinc-200">{name}</h4>
                          {/* Play/Pause state indicator icon */}
                          {track.isPlaying ? (
                            <Play size={12} className="text-rose-500 animate-pulse fill-rose-500" />
                          ) : (
                            <Pause size={12} className="text-zinc-500" />
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{desc}</p>
                      </div>

                      {/* Equalizer animation */}
                      {track.isPlaying ? (
                        <div className="flex items-end gap-0.5 h-4 w-4">
                          <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-1" />
                          <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-2" />
                          <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-3" />
                          <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-4" />
                        </div>
                      ) : (
                        <div className="flex items-end gap-0.5 h-4 w-4 opacity-30">
                          <span className="w-0.5 h-[2px] bg-zinc-600" />
                          <span className="w-0.5 h-[2px] bg-zinc-600" />
                          <span className="w-0.5 h-[2px] bg-zinc-600" />
                          <span className="w-0.5 h-[2px] bg-zinc-600" />
                        </div>
                      )}
                    </div>

                    {/* Progress Slider (Interactive and Seekable) */}
                    <div className={`mt-3 space-y-1 w-full ${progressClass}`}>
                      <div className="flex justify-between text-[10px] text-zinc-500">
                        <span>{formatProgressTime(currentTime)}</span>
                        <span>{formatProgressTime(duration)}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={duration || 100}
                        step="0.1"
                        value={currentTime}
                        onChange={progressSeek}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                      />
                    </div>

                    {/* Track Selection Tab Switchers */}
                    <div className={`mt-3 grid ${isPiano ? 'grid-cols-4' : (isItalian ? 'grid-cols-3' : 'grid-cols-2')} gap-1.5 p-1 rounded-xl bg-zinc-950/80 border border-border/80 w-full ${selectClass}`} onClick={(e) => e.stopPropagation()}>
                      {tabs.map((item) => (
                        <button
                          key={item.url}
                          onClick={() => trackChange(item.url)}
                          className={`flex-1 text-[9px] py-1.5 min-h-[32px] rounded-lg font-semibold transition-all truncate px-1 text-center ${
                            selectedTrack === item.url
                              ? "bg-rose-600/10 border border-rose-500/20 text-rose-400"
                              : "text-zinc-500 hover:text-zinc-300"
                          }`}
                          title={item.name}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>

                    {/* Volume Slider & Toggle Row */}
                    <div className="flex items-center gap-3 mt-3 w-full" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => togglePlay()}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl border transition-colors flex-shrink-0 ${controlClass} ${
                          track.isPlaying
                            ? "bg-rose-600 border-rose-500 text-white"
                            : "bg-zinc-950/80 border-border text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        {track.isPlaying ? <Volume2 size={14} /> : <VolumeX size={14} />}
                      </button>

                      <div className="flex-1 space-y-1">
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.01"
                          value={track.volume}
                          onChange={(e) => handleVolumeChange(track.id, parseFloat(e.target.value))}
                          disabled={!track.isPlaying}
                          className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-500 disabled:opacity-30"
                        />
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={track.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between h-44 relative overflow-hidden group ${
                    track.isPlaying
                      ? "bg-rose-950/15 border-rose-500/30 text-rose-400"
                      : "bg-zinc-900/20 border-border/80 text-zinc-300 hover:border-zinc-800"
                  }`}
                >
                  {/* Subtle Background Watermark Logo */}
                  <img
                    src="/logo.png"
                    alt="watermark"
                    className="absolute right-3 bottom-3 w-16 h-16 object-cover opacity-[0.03] pointer-events-none group-hover:scale-105 transition-all duration-300"
                  />


                  {/* Header Row */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-200">{name}</h4>
                      <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{desc}</p>
                    </div>

                    {/* Equalizer animation wrapper */}
                    {track.isPlaying ? (
                      <div className="flex items-end gap-0.5 h-4 w-4">
                        <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-1" />
                        <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-2" />
                        <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-3" />
                        <span className="w-0.5 h-full bg-rose-400 origin-bottom scale-y-20 animate-bar-4" />
                      </div>
                    ) : (
                      <div className="flex items-end gap-0.5 h-4 w-4 opacity-30">
                        <span className="w-0.5 h-[2px] bg-zinc-600" />
                        <span className="w-0.5 h-[2px] bg-zinc-600" />
                        <span className="w-0.5 h-[2px] bg-zinc-600" />
                        <span className="w-0.5 h-[2px] bg-zinc-600" />
                      </div>
                    )}
                  </div>

                  {/* Volume Slider & Toggle Row */}
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => handleToggleTrack(track.id)}
                      className={`w-12 h-12 flex items-center justify-center rounded-xl border transition-colors flex-shrink-0 ${
                        track.isPlaying
                          ? "bg-rose-600 border-rose-500 text-white"
                          : "bg-zinc-950/80 border-border text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {track.isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    </button>

                    <div className="flex-1 space-y-1">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={track.volume}
                        onChange={(e) => handleVolumeChange(track.id, parseFloat(e.target.value))}
                        disabled={!track.isPlaying}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-500 disabled:opacity-30"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
