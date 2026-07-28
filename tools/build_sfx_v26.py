"""Synthesize the arcade combat sound effects.

The game had no SFX assets, so rather than source samples we generate short
retro-style hits directly: a snappy punch, a heavier kick, a bright impact for
when a blow connects, and a soft blip for pausing.

Everything is 44.1kHz 16-bit mono and only a few KB each.

Run: python tools/build_sfx_v26.py
"""

from __future__ import annotations

import struct
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "audio"
RATE = 44100

rng = np.random.default_rng(7)  # fixed seed: rebuilds are byte-identical


def envelope(n: int, attack: float, decay: float) -> np.ndarray:
    """Fast attack, exponential decay."""
    t = np.arange(n) / RATE
    attack_samples = max(1, int(attack * RATE))
    env = np.exp(-t / decay)
    env[:attack_samples] *= np.linspace(0.0, 1.0, attack_samples)
    return env


def lowpass(signal: np.ndarray, cutoff: float) -> np.ndarray:
    """One-pole lowpass; keeps the noise from sounding like static."""
    alpha = np.clip(2 * np.pi * cutoff / RATE, 0.0, 1.0)
    out = np.empty_like(signal)
    acc = 0.0
    for i, sample in enumerate(signal):
        acc += alpha * (sample - acc)
        out[i] = acc
    return out


def sweep(n: int, start_hz: float, end_hz: float) -> np.ndarray:
    """Sine with an exponential pitch drop - the 'thump' of an impact."""
    t = np.arange(n) / RATE
    freq = start_hz * (end_hz / start_hz) ** (t / (t[-1] or 1))
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE)


def normalize(signal: np.ndarray, peak: float) -> np.ndarray:
    high = np.max(np.abs(signal)) or 1.0
    return signal / high * peak


def write_wav(name: str, signal: np.ndarray) -> None:
    clipped = np.clip(signal, -1.0, 1.0)
    pcm = (clipped * 32767).astype("<i2")
    path = OUT / f"{name}.wav"
    with wave.open(str(path), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(RATE)
        handle.writeframes(pcm.tobytes())
    print(f"{path.name}: {len(pcm) / RATE * 1000:.0f}ms, {path.stat().st_size // 1024}KB")


def punch() -> np.ndarray:
    n = int(0.11 * RATE)
    body = lowpass(rng.uniform(-1, 1, n), 1900) * envelope(n, 0.001, 0.030)
    thump = sweep(n, 230, 90) * envelope(n, 0.001, 0.045) * 0.9
    return normalize(body * 0.8 + thump, 0.75)


def kick() -> np.ndarray:
    n = int(0.17 * RATE)
    body = lowpass(rng.uniform(-1, 1, n), 1200) * envelope(n, 0.002, 0.055)
    thump = sweep(n, 170, 55) * envelope(n, 0.001, 0.085)
    return normalize(body * 0.6 + thump * 1.1, 0.85)


def hit() -> np.ndarray:
    n = int(0.09 * RATE)
    crack = lowpass(rng.uniform(-1, 1, n), 5200) * envelope(n, 0.0005, 0.018)
    ring = sweep(n, 620, 300) * envelope(n, 0.0005, 0.030) * 0.6
    return normalize(crack + ring, 0.7)


def pause_blip() -> np.ndarray:
    n = int(0.10 * RATE)
    tone = sweep(n, 880, 620) * envelope(n, 0.004, 0.045)
    return normalize(tone, 0.45)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    write_wav("sfx-punch", punch())
    write_wav("sfx-kick", kick())
    write_wav("sfx-hit", hit())
    write_wav("sfx-pause", pause_blip())
    print("Built combat SFX.")
