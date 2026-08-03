"""Upgraded combat sound effects.

The V26 sounds were a single noise burst plus a pitch drop, which read thin and
repetitive. These are built in three layers the way a real impact reads:

  transient - the sharp crack that sells the moment of contact
  body      - the weighty thud underneath it
  tail      - a short whoosh of air so the swing has follow-through

Each move also gets several variants. The game rotates them, so a punch combo
no longer fires the identical sample three times.

44.1kHz 16-bit mono, a few KB each, fixed seed so rebuilds are identical.

Run: python tools/build_sfx_v27.py
"""

from __future__ import annotations

import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "audio"
RATE = 44100

PUNCH_VARIANTS = 3
KICK_VARIANTS = 2
HIT_VARIANTS = 2


def env(n: int, attack: float, decay: float, curve: float = 1.0) -> np.ndarray:
    t = np.arange(n) / RATE
    out = np.exp(-t / decay) ** curve
    a = max(1, int(attack * RATE))
    out[:a] *= np.linspace(0.0, 1.0, a)
    return out


def lowpass(sig: np.ndarray, cutoff: float) -> np.ndarray:
    alpha = float(np.clip(2 * np.pi * cutoff / RATE, 0.0, 1.0))
    out = np.empty_like(sig)
    acc = 0.0
    for i, s in enumerate(sig):
        acc += alpha * (s - acc)
        out[i] = acc
    return out


def highpass(sig: np.ndarray, cutoff: float) -> np.ndarray:
    return sig - lowpass(sig, cutoff)


def sweep(n: int, start: float, end: float) -> np.ndarray:
    t = np.arange(n) / RATE
    span = t[-1] if t[-1] else 1.0
    freq = start * (end / start) ** (t / span)
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE)


def norm(sig: np.ndarray, peak: float) -> np.ndarray:
    high = float(np.max(np.abs(sig))) or 1.0
    return sig / high * peak


def soft_clip(sig: np.ndarray, drive: float = 1.5) -> np.ndarray:
    """Gentle saturation - adds the arcade crunch without harsh digital clipping."""
    return np.tanh(sig * drive) / np.tanh(drive)


def write(name: str, sig: np.ndarray) -> None:
    pcm = (np.clip(sig, -1.0, 1.0) * 32767).astype("<i2")
    path = OUT / f"{name}.wav"
    with wave.open(str(path), "wb") as h:
        h.setnchannels(1)
        h.setsampwidth(2)
        h.setframerate(RATE)
        h.writeframes(pcm.tobytes())
    print(f"  {path.name}: {len(pcm) / RATE * 1000:.0f}ms  {path.stat().st_size // 1024}KB")


def punch(rng: np.random.Generator, variant: int) -> np.ndarray:
    n = int(0.13 * RATE)
    pitch = 1.0 + (variant - 1) * 0.09          # each variant sits slightly apart
    transient = highpass(rng.uniform(-1, 1, n), 2400) * env(n, 0.0004, 0.011)
    body = lowpass(rng.uniform(-1, 1, n), 1500) * env(n, 0.001, 0.034)
    thump = sweep(n, 250 * pitch, 85 * pitch) * env(n, 0.001, 0.050)
    whoosh = lowpass(rng.uniform(-1, 1, n), 900) * env(n, 0.010, 0.070) * 0.35
    mix = transient * 0.85 + body * 0.6 + thump * 1.0 + whoosh
    return norm(soft_clip(mix, 1.7), 0.80)


def kick(rng: np.random.Generator, variant: int) -> np.ndarray:
    n = int(0.20 * RATE)
    pitch = 1.0 + (variant - 0.5) * 0.10
    transient = highpass(rng.uniform(-1, 1, n), 1800) * env(n, 0.0006, 0.016)
    body = lowpass(rng.uniform(-1, 1, n), 1000) * env(n, 0.002, 0.062)
    thump = sweep(n, 185 * pitch, 48 * pitch) * env(n, 0.001, 0.095)
    whoosh = lowpass(rng.uniform(-1, 1, n), 700) * env(n, 0.016, 0.100) * 0.5
    mix = transient * 0.7 + body * 0.55 + thump * 1.25 + whoosh
    return norm(soft_clip(mix, 1.9), 0.92)


def hit(rng: np.random.Generator, variant: int) -> np.ndarray:
    n = int(0.10 * RATE)
    pitch = 1.0 + variant * 0.12
    crack = highpass(rng.uniform(-1, 1, n), 3600) * env(n, 0.0003, 0.014)
    ring = sweep(n, 700 * pitch, 320 * pitch) * env(n, 0.0005, 0.030) * 0.55
    body = lowpass(rng.uniform(-1, 1, n), 2000) * env(n, 0.001, 0.022) * 0.5
    return norm(soft_clip(crack + ring + body, 1.4), 0.72)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(20260802)
    print("punch variants:")
    for i in range(PUNCH_VARIANTS):
        write(f"sfx-punch-{i + 1}", punch(rng, i))
    print("kick variants:")
    for i in range(KICK_VARIANTS):
        write(f"sfx-kick-{i + 1}", kick(rng, i))
    print("impact variants:")
    for i in range(HIT_VARIANTS):
        write(f"sfx-hit-{i + 1}", hit(rng, i))
    print("Built upgraded combat SFX.")
