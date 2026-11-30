'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

const NOEL_MUSIC_PREF_KEY = 'tqn_noel_music_v1';
const BPM = 132;
const BEAT_SEC = 60 / BPM;
const TOTAL_BEATS = 32 * 4; // 16-bar Chorus + 16-bar Verse

const NOTE_FREQ: Record<string, number> = {
 Bb2: 116.54,
 C3: 130.81,
 F3: 174.61,
 G3: 196.0,
 A3: 220.0,
 Bb3: 233.08,
 B3: 246.94,
 C4: 261.63,
 D4: 293.66,
 E4: 329.63,
 F4: 349.23,
 G4: 392.0,
 A4: 440.0,
 Bb4: 466.16,
 C5: 523.25,
 D5: 587.33,
};

type MelodyEvent = [bar: number, beatOffset: number, note: string, durationBeats: number];

/**
 * Public-domain 1857 "Jingle Bells" (James Lord Pierpont) in F Major:
 * Opens immediately with the iconic 16-bar Chorus, followed by the 16-bar Verse.
 */
const MELODY_SCORE: MelodyEvent[] = [
 // --- CHORUS (Bars 0–15): "Jingle bells, jingle bells, jingle all the way..." ---
 [0, 0, 'A4', 1], [0, 1, 'A4', 1], [0, 2, 'A4', 2],
 [1, 0, 'A4', 1], [1, 1, 'A4', 1], [1, 2, 'A4', 2],
 [2, 0, 'A4', 1], [2, 1, 'C5', 1], [2, 2, 'F4', 1.5], [2, 3.5, 'G4', 0.5],
 [3, 0, 'A4', 3.6],

 [4, 0, 'Bb4', 1], [4, 1, 'Bb4', 1], [4, 2, 'Bb4', 1.5], [4, 3.5, 'Bb4', 0.5],
 [5, 0, 'Bb4', 1], [5, 1, 'A4', 1], [5, 2, 'A4', 1], [5, 3, 'A4', 0.5], [5, 3.5, 'A4', 0.5],
 [6, 0, 'A4', 1], [6, 1, 'G4', 1], [6, 2, 'G4', 1], [6, 3, 'A4', 1],
 [7, 0, 'G4', 2], [7, 2, 'C5', 1.8],

 [8, 0, 'A4', 1], [8, 1, 'A4', 1], [8, 2, 'A4', 2],
 [9, 0, 'A4', 1], [9, 1, 'A4', 1], [9, 2, 'A4', 2],
 [10, 0, 'A4', 1], [10, 1, 'C5', 1], [10, 2, 'F4', 1.5], [10, 3.5, 'G4', 0.5],
 [11, 0, 'A4', 3.6],

 [12, 0, 'Bb4', 1], [12, 1, 'Bb4', 1], [12, 2, 'Bb4', 1.5], [12, 3.5, 'Bb4', 0.5],
 [13, 0, 'Bb4', 1], [13, 1, 'A4', 1], [13, 2, 'A4', 1], [13, 3, 'A4', 0.5], [13, 3.5, 'A4', 0.5],
 [14, 0, 'C5', 1], [14, 1, 'C5', 1], [14, 2, 'Bb4', 1], [14, 3, 'G4', 1],
 [15, 0, 'F4', 3.6],

 // --- VERSE (Bars 16–31): "Dashing through the snow..." ---
 [16, 0, 'C4', 1], [16, 1, 'A4', 1], [16, 2, 'G4', 1], [16, 3, 'F4', 1],
 [17, 0, 'C4', 3], [17, 3, 'C4', 0.5], [17, 3.5, 'C4', 0.5],
 [18, 0, 'C4', 1], [18, 1, 'A4', 1], [18, 2, 'G4', 1], [18, 3, 'F4', 1],
 [19, 0, 'D4', 3.6],

 [20, 0, 'D4', 1], [20, 1, 'Bb4', 1], [20, 2, 'A4', 1], [20, 3, 'G4', 1],
 [21, 0, 'E4', 3.6],
 [22, 0, 'C5', 1], [22, 1, 'C5', 1], [22, 2, 'Bb4', 1], [22, 3, 'G4', 1],
 [23, 0, 'A4', 3.6],

 [24, 0, 'C4', 1], [24, 1, 'A4', 1], [24, 2, 'G4', 1], [24, 3, 'F4', 1],
 [25, 0, 'C4', 3.6],
 [26, 0, 'C4', 1], [26, 1, 'A4', 1], [26, 2, 'G4', 1], [26, 3, 'F4', 1],
 [27, 0, 'D4', 3], [27, 3, 'D4', 1],

 [28, 0, 'D4', 1], [28, 1, 'Bb4', 1], [28, 2, 'A4', 1], [28, 3, 'G4', 1],
 [29, 0, 'C5', 1], [29, 1, 'C5', 1], [29, 2, 'C5', 1], [29, 3, 'C5', 1],
 [30, 0, 'D5', 1], [30, 1, 'C5', 1], [30, 2, 'Bb4', 1], [30, 3, 'G4', 1],
 [31, 0, 'F4', 2], [31, 2, 'C5', 1.6],
];

const BAR_CHORDS: string[][] = [
 ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'],
 ['Bb3', 'D4', 'F4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['C3', 'G3', 'Bb3'],
 ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'],
 ['Bb3', 'D4', 'F4'], ['F3', 'A3', 'C4'], ['C3', 'G3', 'Bb3'], ['F3', 'A3', 'C4'],

 ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['Bb2', 'F3', 'Bb3'],
 ['G3', 'Bb3', 'D4'], ['C3', 'G3', 'C4'], ['C3', 'G3', 'Bb3'], ['F3', 'A3', 'C4'],
 ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['Bb2', 'F3', 'Bb3'],
 ['G3', 'Bb3', 'D4'], ['C3', 'G3', 'Bb3'], ['C3', 'G3', 'Bb3'], ['F3', 'A3', 'C4'],
];

type FlatEvent = {
 beat: number;
 kind: 'melody' | 'chord' | 'bell';
 notes: string[];
 durSec: number;
 accent?: boolean;
};

const TIMELINE_EVENTS: FlatEvent[] = (() => {
 const list: FlatEvent[] = [];
 for (const [bar, offset, note, dur] of MELODY_SCORE) {
  list.push({
   beat: bar * 4 + offset,
   kind: 'melody',
   notes: [note],
   durSec: dur * BEAT_SEC,
  });
 }
 for (let bar = 0; bar < 32; bar++) {
  const chord = BAR_CHORDS[bar] || ['F3', 'A3', 'C4'];
  list.push({ beat: bar * 4, kind: 'chord', notes: chord, durSec: 1.9 * BEAT_SEC });
  list.push({ beat: bar * 4 + 2, kind: 'chord', notes: chord, durSec: 1.9 * BEAT_SEC });
  for (let b = 0; b < 4; b++) {
   list.push({
    beat: bar * 4 + b,
    kind: 'bell',
    notes: [],
    durSec: 0.09,
    accent: b === 0 || b === 2,
   });
  }
 }
 return list.sort((a, b) => a.beat - b.beat);
})();

class JingleBellsSynth {
 private ctx: AudioContext | null = null;
 private masterGain: GainNode | null = null;
 private dryBus: GainNode | null = null;
 private bellNoiseBuf: AudioBuffer | null = null;
 private timerId: number | null = null;
 private startCtxTime = 0;
 private scheduledUpToAbsBeat = -0.001;
 private running = false;

 private ensureGraph(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (this.ctx) return this.ctx;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.connect(ctx.destination);

  const warmthFilter = ctx.createBiquadFilter();
  warmthFilter.type = 'lowpass';
  warmthFilter.frequency.value = 3800;
  warmthFilter.Q.value = 0.5;
  warmthFilter.connect(master);

  // Soft warm Christmas room echo
  const delay = ctx.createDelay(0.5);
  delay.delayTime.value = 0.21;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.23;
  const echoFilter = ctx.createBiquadFilter();
  echoFilter.type = 'lowpass';
  echoFilter.frequency.value = 1900;
  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.24;

  delay.connect(echoFilter);
  echoFilter.connect(feedback);
  feedback.connect(delay);
  echoFilter.connect(wetGain);
  wetGain.connect(warmthFilter);

  const dry = ctx.createGain();
  dry.gain.value = 0.9;
  dry.connect(warmthFilter);
  dry.connect(delay);

  // Pre-build 90ms sleigh-bell velvet noise buffer
  const sampleCount = Math.floor(ctx.sampleRate * 0.09);
  const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
   const env = Math.exp(-i / (ctx.sampleRate * 0.022));
   data[i] = (Math.random() * 2 - 1) * env;
  }

  this.ctx = ctx;
  this.masterGain = master;
  this.dryBus = dry;
  this.bellNoiseBuf = buf;
  return ctx;
 }

 private playCelestaNote(freq: number, when: number, durSec: number) {
  if (!this.ctx || !this.dryBus) return;
  const ctx = this.ctx;
  const out = ctx.createGain();
  const releaseEnd = when + durSec + 0.32;

  out.gain.setValueAtTime(0.0001, when);
  out.gain.linearRampToValueAtTime(0.19, when + 0.012);
  out.gain.exponentialRampToValueAtTime(0.075, when + Math.min(0.18, durSec * 0.55));
  out.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);
  out.connect(this.dryBus);

  // Warm fundamental body
  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, when);
  osc1.connect(out);

  // Music-box octave shimmer (2x harmonic)
  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.26, when);
  harmGain.gain.exponentialRampToValueAtTime(0.04, when + 0.22);
  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, when);
  osc2.connect(harmGain);
  harmGain.connect(out);

  // Subtle silver tine pluck (3x harmonic, very brief)
  const chimeGain = ctx.createGain();
  chimeGain.gain.setValueAtTime(0.065, when);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, when + 0.09);
  const osc3 = ctx.createOscillator();
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 3, when);
  osc3.connect(chimeGain);
  chimeGain.connect(out);

  osc1.start(when);
  osc2.start(when);
  osc3.start(when);
  osc1.stop(releaseEnd + 0.02);
  osc2.stop(releaseEnd + 0.02);
  osc3.stop(when + 0.12);
 }

 private playHarpChord(notes: string[], when: number, durSec: number) {
  if (!this.ctx || !this.dryBus) return;
  const ctx = this.ctx;
  notes.forEach((n, idx) => {
   const freq = NOTE_FREQ[n];
   if (!freq) return;
   const t = when + idx * 0.024; // gentle harp roll
   const end = t + durSec + 0.2;
   const g = ctx.createGain();
   g.gain.setValueAtTime(0.0001, t);
   g.gain.linearRampToValueAtTime(0.042, t + 0.025);
   g.gain.exponentialRampToValueAtTime(0.0001, end);
   g.connect(this.dryBus!);

   const osc = ctx.createOscillator();
   osc.type = 'sine';
   osc.frequency.setValueAtTime(freq, t);
   osc.connect(g);
   osc.start(t);
   osc.stop(end + 0.02);
  });
 }

 private playSleighBell(when: number, accent: boolean) {
  if (!this.ctx || !this.dryBus || !this.bellNoiseBuf) return;
  const ctx = this.ctx;
  const src = ctx.createBufferSource();
  src.buffer = this.bellNoiseBuf;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(5400, when);
  bp.Q.setValueAtTime(3.2, when);

  const g = ctx.createGain();
  g.gain.setValueAtTime(accent ? 0.024 : 0.013, when);

  src.connect(bp);
  bp.connect(g);
  g.connect(this.dryBus);
  src.start(when);
 }

 private pumpSchedule = () => {
  if (!this.running || !this.ctx || this.ctx.state !== 'running') return;
  const now = this.ctx.currentTime;
  const elapsedSec = Math.max(0, now - this.startCtxTime);
  const currentAbsBeat = elapsedSec / BEAT_SEC;
  const horizonAbsBeat = (elapsedSec + 0.38) / BEAT_SEC;

  // If tab slept for a long time, jump forward cleanly without bursting queued notes
  if (currentAbsBeat - this.scheduledUpToAbsBeat > 4) {
   this.scheduledUpToAbsBeat = currentAbsBeat - 0.05;
  }

  const startCycle = Math.floor(Math.max(0, this.scheduledUpToAbsBeat) / TOTAL_BEATS);
  const endCycle = Math.floor(horizonAbsBeat / TOTAL_BEATS);

  for (let cycle = startCycle; cycle <= endCycle; cycle++) {
   const baseBeat = cycle * TOTAL_BEATS;
   for (const ev of TIMELINE_EVENTS) {
    const absBeat = baseBeat + ev.beat;
    if (absBeat <= this.scheduledUpToAbsBeat) continue;
    if (absBeat > horizonAbsBeat) break;

    const when = Math.max(now + 0.01, this.startCtxTime + absBeat * BEAT_SEC);
    if (ev.kind === 'melody') {
     const freq = NOTE_FREQ[ev.notes[0]];
     if (freq) this.playCelestaNote(freq, when, ev.durSec);
    } else if (ev.kind === 'chord') {
     this.playHarpChord(ev.notes, when, ev.durSec);
    } else if (ev.kind === 'bell') {
     this.playSleighBell(when, !!ev.accent);
    }
   }
  }

  this.scheduledUpToAbsBeat = horizonAbsBeat;
 };

 async tryStart(): Promise<boolean> {
  const ctx = this.ensureGraph();
  if (!ctx || !this.masterGain) return false;

  if (ctx.state === 'suspended') {
   try {
    await ctx.resume();
   } catch {
    return false;
   }
  }

  if ((ctx.state as string) !== 'running') {
   return false;
  }

  const now = ctx.currentTime;
  if (!this.running) {
   this.running = true;
   this.startCtxTime = now + 0.04;
   this.scheduledUpToAbsBeat = -0.001;
  }

  this.masterGain.gain.cancelScheduledValues(now);
  this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
  this.masterGain.gain.linearRampToValueAtTime(0.28, now + 0.35);

  if (this.timerId === null) {
   this.pumpSchedule();
   this.timerId = window.setInterval(this.pumpSchedule, 120);
  }
  return true;
 }

 pauseForBackground() {
  if (!this.ctx || !this.running) return;
  if (this.ctx.state === 'running') {
   this.ctx.suspend().catch(() => {});
  }
 }

 stop() {
  this.running = false;
  if (this.timerId !== null) {
   window.clearInterval(this.timerId);
   this.timerId = null;
  }
  if (this.ctx && this.masterGain && this.ctx.state === 'running') {
   const now = this.ctx.currentTime;
   this.masterGain.gain.cancelScheduledValues(now);
   this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
   this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
   const ctxRef = this.ctx;
   window.setTimeout(() => {
    if (!this.running && ctxRef.state === 'running') {
     ctxRef.suspend().catch(() => {});
    }
   }, 190);
  }
 }

 isAudible(): boolean {
  return Boolean(this.running && this.ctx && this.ctx.state === 'running');
 }
}

function loadMusicPref(): boolean {
 if (typeof window === 'undefined') return true;
 try {
  const saved = window.localStorage.getItem(NOEL_MUSIC_PREF_KEY);
  if (saved === 'off') return false;
  return true; // Default ON as requested
 } catch {
  return true;
 }
}

function saveMusicPref(enabled: boolean) {
 if (typeof window === 'undefined') return;
 try {
  window.localStorage.setItem(NOEL_MUSIC_PREF_KEY, enabled ? 'on' : 'off');
 } catch {}
}

export function NoelMusicToggle() {
 const [enabled, setEnabled] = useState<boolean>(true);
 const [audible, setAudible] = useState<boolean>(false);
 const synthRef = useRef<JingleBellsSynth | null>(null);

 useEffect(() => {
  setEnabled(loadMusicPref());
  synthRef.current = new JingleBellsSynth();
  return () => {
   synthRef.current?.stop();
  };
 }, []);

 useEffect(() => {
  const synth = synthRef.current;
  if (!synth) return;

  if (!enabled) {
   synth.stop();
   setAudible(false);
   return;
  }

  let cancelled = false;

  const attemptUnlock = async (ev?: Event) => {
   if (cancelled) return;
   const target = ev?.target as Element | null | undefined;
   if (target?.closest?.('.noel-music-btn')) return;
   const ok = await synth.tryStart();
   if (!cancelled && ok) {
    setAudible(true);
    detachUnlockListeners();
   }
  };

  const events: Array<keyof WindowEventMap> = [
   'pointerdown',
   'pointerup',
   'touchstart',
   'touchend',
   'click',
   'keydown',
  ];
  const detachUnlockListeners = () => {
   for (const ev of events) {
    window.removeEventListener(ev, attemptUnlock, true);
   }
  };

  for (const ev of events) {
   window.addEventListener(ev, attemptUnlock, { capture: true, passive: true });
  }

  // Also attempt immediate start (succeeds right away if user already interacted in this tab)
  attemptUnlock();

  const onVisibility = () => {
   if (document.hidden) {
    synth.pauseForBackground();
   } else if (enabled && synth.isAudible() === false) {
    synth.tryStart().then((ok) => {
     if (!cancelled && ok) setAudible(true);
    });
   }
  };
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
   cancelled = true;
   detachUnlockListeners();
   document.removeEventListener('visibilitychange', onVisibility);
  };
 }, [enabled]);

 const handleToggle = useCallback(async (e: React.MouseEvent<HTMLButtonElement>) => {
  e.stopPropagation();
  const synth = synthRef.current;
  if (!synth) return;

  // If music is enabled by default, but browser hasn't unlocked audio before this first click,
  // treat clicking the Music button as unlocking & playing rather than muting silently!
  if (enabled && !synth.isAudible()) {
   const ok = await synth.tryStart();
   if (ok) setAudible(true);
   saveMusicPref(true);
   return;
  }

  if (enabled) {
   setEnabled(false);
   setAudible(false);
   saveMusicPref(false);
   synth.stop();
  } else {
   setEnabled(true);
   saveMusicPref(true);
   const ok = await synth.tryStart();
   if (ok) setAudible(true);
  }
 }, [enabled]);

 return (
  <button
   type="button"
   className={`noel-music-btn${enabled ? ' is-on' : ' is-off'}${audible ? ' is-playing' : ''}`}
   onClick={handleToggle}
   aria-pressed={enabled}
   aria-label={enabled ? 'Tắt nhạc Giáng sinh Jingle Bells' : 'Bật nhạc Giáng sinh Jingle Bells'}
   title={
    enabled
     ? audible
       ? 'Đang phát nhạc Giáng sinh (Jingle Bells) — Bấm để tắt'
       : 'Nhạc Noel đã bật sẵn (chạm bất kỳ đâu để vang lên) — Bấm để nghe ngay'
     : 'Đang tắt nhạc Giáng sinh — Bấm để bật Jingle Bells'
   }
  >
   {enabled ? (
    <svg className="noel-music-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
     <path
      d="M9 18V6l11-2v12"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
     />
     <circle cx="6.5" cy="18" r="2.8" fill="currentColor" />
     <circle cx="17.5" cy="16" r="2.8" fill="currentColor" />
    </svg>
   ) : (
    <svg className="noel-music-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
     <path
      d="M9 18V6l11-2v7M3 3l18 18"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
     />
     <circle cx="6.5" cy="18" r="2.6" stroke="currentColor" strokeWidth="2" />
    </svg>
   )}
   {enabled && audible && (
    <span className="noel-eq-bars" aria-hidden="true">
     <i />
     <i />
     <i />
    </span>
   )}
   <span className="noel-music-label">Nhạc Noel</span>
  </button>
 );
}
