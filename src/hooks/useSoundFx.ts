"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLocalStorage } from "./useLocalStorage";

export type Sfx = "exorcise" | "sever" | "summon" | "conjure" | "heartbeat" | "on";

/** Own key: the ledger schema is untouched. Absent or invalid means muted. */
const KEY = "haunted-ledger:sound:v1";
const parseSound = (raw: unknown): boolean => raw === true;

interface Engine {
  ctx: AudioContext;
  out: GainNode;
}

type Wave = "sine" | "triangle" | "sawtooth";

function tone(e: Engine, o: { type: Wave; freq: number; endFreq?: number; at: number; dur: number; gain: number; vibrato?: boolean }) {
  const { ctx, out } = e;
  const t = ctx.currentTime + o.at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.type;
  osc.frequency.setValueAtTime(o.freq, t);
  if (o.endFreq) osc.frequency.exponentialRampToValueAtTime(o.endFreq, t + o.dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  osc.connect(g).connect(out);
  if (o.vibrato) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 5.2;
    depth.gain.value = o.freq * 0.012;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + o.dur + 0.05);
  }
  osc.start(t);
  osc.stop(t + o.dur + 0.05);
}

function whoosh(e: Engine, o: { from: number; to: number; at: number; dur: number; gain: number }) {
  const { ctx, out } = e;
  const t = ctx.currentTime + o.at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * o.dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.3;
  band.frequency.setValueAtTime(o.from, t);
  band.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + o.dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(band).connect(g).connect(out);
  src.start(t);
}

/** A ghostly cry: two detuned voices gliding through `pts`, with wide vibrato. */
function wail(e: Engine, o: { at: number; dur: number; gain: number; pts: number[] }) {
  const { ctx, out } = e;
  const t = ctx.currentTime + o.at;
  const soften = ctx.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 2200;
  soften.Q.value = 2;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + o.dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  soften.connect(g).connect(out);

  const voices: ReadonlyArray<readonly [Wave, number, number]> = [
    ["sine", 0, 1],
    ["triangle", 9, 0.5],
  ];
  for (const [type, detune, mix] of voices) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.detune.value = detune;
    const level = ctx.createGain();
    level.gain.value = mix;
    o.pts.forEach((f, i) => {
      const at = t + (o.dur * i) / (o.pts.length - 1);
      if (i === 0) osc.frequency.setValueAtTime(f, at);
      else osc.frequency.linearRampToValueAtTime(f, at);
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 6.2;
    const depth = ctx.createGain();
    depth.gain.value = 14;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + o.dur + 0.05);
    osc.connect(level).connect(soften);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  }
}

/** A rusty hinge: a sawtooth through a sweeping resonant filter, chopped by a fast square LFO. */
function creak(e: Engine, o: { at: number; dur: number; gain: number }) {
  const { ctx, out } = e;
  const t = ctx.currentTime + o.at;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(78, t);
  osc.frequency.linearRampToValueAtTime(122, t + o.dur * 0.55);
  osc.frequency.linearRampToValueAtTime(64, t + o.dur);
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 7;
  band.frequency.setValueAtTime(650, t);
  band.frequency.linearRampToValueAtTime(1150, t + o.dur * 0.6);
  band.frequency.linearRampToValueAtTime(520, t + o.dur);
  const chop = ctx.createGain();
  chop.gain.value = 0.55;
  const lfo = ctx.createOscillator();
  lfo.type = "square";
  lfo.frequency.value = 23;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.45;
  lfo.connect(lfoDepth).connect(chop.gain);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  // The narrow filter removes most of the energy, so make it back up before the envelope.
  const makeup = ctx.createGain();
  makeup.gain.value = 4;
  osc.connect(band).connect(makeup).connect(chop).connect(g).connect(out);
  lfo.start(t);
  osc.start(t);
  lfo.stop(t + o.dur + 0.05);
  osc.stop(t + o.dur + 0.05);
}

/** One "lub-dub": a deep sine drop plus a short higher knock so small speakers can hear it. */
function beat(e: Engine, at: number, strength: number) {
  tone(e, { type: "sine", freq: 95, endFreq: 46, at, dur: 0.17, gain: 0.32 * strength });
  tone(e, { type: "triangle", freq: 190, endFreq: 90, at, dur: 0.09, gain: 0.1 * strength });
}

/**
 * `calm` (reduced motion) keeps only the soft chime of each effect.
 * The whooshes, wails, creak, thumps, and heartbeat are skipped.
 */
function play(e: Engine, sfx: Sfx, calm: boolean) {
  switch (sfx) {
    case "exorcise":
      if (!calm) {
        whoosh(e, { from: 250, to: 2600, at: 0, dur: 0.55, gain: 0.1 });
        tone(e, { type: "sine", freq: 110, endFreq: 52, at: 0.02, dur: 0.3, gain: 0.16 });
        wail(e, { at: 0.04, dur: 1.05, gain: 0.13, pts: [520, 900, 1180, 640, 300] });
      }
      tone(e, { type: "sine", freq: 659.25, at: 0.12, dur: 1.3, gain: 0.09, vibrato: true });
      tone(e, { type: "sine", freq: 987.77, at: 0.17, dur: 1.0, gain: 0.045, vibrato: true });
      tone(e, { type: "sine", freq: 1318.5, at: 0.22, dur: 0.8, gain: 0.025 });
      break;
    case "sever":
      if (!calm) {
        whoosh(e, { from: 2200, to: 180, at: 0, dur: 0.4, gain: 0.08 });
        creak(e, { at: 0.02, dur: 0.9, gain: 0.5 });
        tone(e, { type: "sine", freq: 900, endFreq: 1300, at: 0.2, dur: 0.22, gain: 0.04 });
      }
      tone(e, { type: "sine", freq: 415.3, at: 0.1, dur: 0.7, gain: 0.05, vibrato: true });
      break;
    case "summon":
      if (!calm) whoosh(e, { from: 200, to: 3000, at: 0, dur: 0.8, gain: 0.07 });
      [220, 261.63, 329.63, 392].forEach((f, i) => tone(e, { type: "triangle", freq: f, at: 0.08 + i * 0.12, dur: 0.6, gain: 0.07, vibrato: true }));
      tone(e, { type: "sine", freq: 880, at: 0.6, dur: 1.1, gain: 0.06, vibrato: true });
      break;
    case "conjure":
      // A short, quiet call to the dead: a rising breath, a low bell, and a high answer.
      if (!calm) {
        whoosh(e, { from: 300, to: 1800, at: 0, dur: 0.35, gain: 0.06 });
        tone(e, { type: "sine", freq: 196, at: 0.04, dur: 0.9, gain: 0.09, vibrato: true });
      }
      tone(e, { type: "sine", freq: 587.33, at: 0.18, dur: 0.55, gain: 0.05, vibrato: true });
      break;
    case "heartbeat":
      if (calm) break;
      // Three beats, quickening and getting stronger.
      [[0, 0.7], [0.88, 0.85], [1.68, 1]].forEach(([at, k]) => {
        beat(e, at, k);
        beat(e, at + 0.22, k * 0.7);
      });
      break;
    case "on":
      tone(e, { type: "sine", freq: 783.99, at: 0, dur: 0.5, gain: 0.07, vibrato: true });
      break;
  }
}

/**
 * Synthesized sound effects with the Web Audio API. No audio files.
 * Muted by default. The preference persists in LocalStorage.
 * With `prefers-reduced-motion`, only the soft chime plays. Every other layer is skipped.
 */
export function useSoundFx() {
  const [stored, setStored] = useLocalStorage<boolean>(KEY, false, parseSound);
  const enabled = stored === true;
  const engine = useRef<Engine | null>(null);

  const getEngine = useCallback((): Engine | null => {
    if (engine.current) return engine.current;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      const out = ctx.createGain();
      out.gain.value = 0.6;
      // A short feedback echo gives the chimes their hollow, eerie tail.
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.19;
      const fb = ctx.createGain();
      fb.gain.value = 0.34;
      const wet = ctx.createGain();
      wet.gain.value = 0.45;
      out.connect(ctx.destination);
      out.connect(delay);
      delay.connect(fb).connect(delay);
      delay.connect(wet).connect(ctx.destination);
      engine.current = { ctx, out };
    } catch {
      return null;
    }
    return engine.current;
  }, []);

  const trigger = useCallback(
    (sfx: Sfx, force = false) => {
      if (!enabled && !force) return;
      try {
        const e = getEngine();
        if (!e) return;
        if (e.ctx.state === "suspended") void e.ctx.resume();
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        play(e, sfx, calm);
      } catch {
        /* sound is a bonus, never an error */
      }
    },
    [enabled, getEngine],
  );

  /** Flip the preference. Returns the new state. Turning on plays a confirming chime. */
  const toggle = useCallback((): boolean => {
    const next = !enabled;
    setStored(next);
    if (next) trigger("on", true);
    return next;
  }, [enabled, setStored, trigger]);

  useEffect(
    () => () => {
      engine.current?.ctx.close().catch(() => {});
      engine.current = null;
    },
    [],
  );

  return { enabled, toggle, play: trigger };
}
