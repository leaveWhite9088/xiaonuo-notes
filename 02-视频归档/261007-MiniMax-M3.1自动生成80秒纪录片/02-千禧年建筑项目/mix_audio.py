# -*- coding: utf-8 -*-
"""混音:三条配乐按叙事节点交叉淡化铺底,人声按分段放到时间轴上并做闪避。

流程全部在 numpy 里做,输出 48k 立体声 wav,再由 build_video.py 封装进 mp4。

用法: python mix_audio.py
"""
import json
import math
import subprocess
import wave
from pathlib import Path

import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "output" / "_mix"
FF = imageio_ffmpeg.get_ffmpeg_exe()

SR = 48000          # 输出采样率(最终 aac 编码用 48k,和 44.1k 源比更省事)
OUT_NAME = OUT_DIR / "final_mix.wav"

# 每条配乐的目标音量与淡入淡出。最后一条会一路铺到片尾。
# 上一版的问题是「太恢宏」:四首素材都是 cinematic swell / lush strings 的路子。
# 这一版换成音乐盒、毡音钢琴、尼龙吉他这种小编制,提示词里明确排除了
# orchestra / swell / big build,整体音量也压得比人声低一档。
MUSIC_PLAN = {
    "w1_box":    dict(gain=0.26, fade_in=1.4, fade_out=3.2),   # 音乐盒,开头
    "w2_hum":    dict(gain=0.27, fade_in=3.0, fade_out=2.6),   # 零点,极简
    "w3_guitar": dict(gain=0.28, fade_in=3.2, fade_out=3.2),   # 没兑现,吉他
    "w4_piano":  dict(gain=0.29, fade_in=3.4, fade_out=2.4),   # 收尾,电钢
}
VO_GAIN = 1.0
VO_PEAK = 0.84         # 人声单独归一到的峰值,决定「说清楚」与「听得清」的关系
MUSIC_PEAK = 0.95      # 每条配乐归一到的峰值
DUCK_DEPTH = 0.62      # 人声出现时,配乐压到 38%
DUCK_FADE = 0.34       # 闪避的进出时间
MASTER_CEIL = 0.95


def decode(path: Path, sr=SR) -> np.ndarray:
    raw = subprocess.run(
        [FF, "-v", "quiet", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def peak_norm(x: np.ndarray, target: float) -> np.ndarray:
    p = float(np.abs(x).max())
    return x if p < 1e-9 else x * (target / p)


def voiced_bounds(x: np.ndarray, thresh_db=-42.0, win_ms=20, pad_ms=90):
    win = int(SR * win_ms / 1000)
    n = len(x) // win
    fr = x[: n * win].reshape(n, win)
    rms = np.sqrt((fr.astype(np.float64) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms / (rms.max() + 1e-12))
    v = np.where(db > thresh_db)[0]
    if len(v) == 0:
        return 0.0, len(x) / SR
    pad = int(pad_ms / win_ms)
    return max(0, (v[0] - pad) * win) / SR, min(len(x), (v[-1] + 1 + pad) * win) / SR


def place(buf: np.ndarray, src: np.ndarray, at: float, src_start: float = 0.0):
    """把 src 叠到 buf 的 at 秒处,越界自动截断。"""
    i0 = int(round(at * SR))
    j0 = int(round(src_start * SR))
    n = min(len(src) - j0, len(buf) - i0)
    if n > 0:
        buf[i0:i0 + n] += src[j0:j0 + n]


def loop_to(src: np.ndarray, need: int, xfade: int = int(1.8 * SR)) -> np.ndarray:
    """把短素材接成 need 秒,接缝处做等功率交叉淡化,听不出断点。

    配乐生成的长度不受控(21s / 38s / 57s 都出现过),最后一条必须铺到片尾,
    所以这里不能假设素材够长。
    """
    need = max(need, 1)
    if len(src) >= need:
        return src[:need].copy()
    if len(src) <= xfade:
        return np.resize(src, need).copy()
    head = src.copy()
    while len(head) < need + xfade:
        head = np.concatenate([head, src])
    # 每接一次就把接缝附近 xfade 个样本做一次等功率交叉
    tail = head.copy()
    pos = len(src)
    while pos < len(head):
        a = pos - xfade // 2
        b = pos + xfade // 2
        if 0 <= a and b <= len(tail):
            t = np.linspace(0, np.pi / 2, xfade, dtype=np.float32)
            ramp_in = np.sin(t) ** 2
            tail[a:a + xfade] = (tail[a:a + xfade] * ramp_in
                                 + src[:xfade] * (1 - ramp_in))
        pos += len(src)
    return tail[:need].copy()


def fade_env(n: int, fade_in: float, fade_out: float) -> np.ndarray:
    """长度为 n 的 [0,1] 包络,首尾各做一次余弦淡化。"""
    e = np.ones(max(n, 0), np.float32)
    if fade_in > 0:
        k = min(int(fade_in * SR), len(e))
        if k > 0:
            e[:k] *= np.sin(np.linspace(0, np.pi / 2, k, dtype=np.float32)) ** 2
    if fade_out > 0:
        k = min(int(fade_out * SR), len(e))
        if k > 0:
            e[-k:] *= np.sin(np.linspace(np.pi / 2, 0, k, dtype=np.float32)) ** 2
    return e


def soft_limit(x: np.ndarray, ceil=MASTER_CEIL) -> np.ndarray:
    """柔性限幅:超过阈值的部分走 tanh,避免旁白+配乐叠加时削顶。"""
    over = np.abs(x) > ceil
    y = x.copy()
    if over.any():
        y[over] = np.sign(x[over]) * (ceil + np.tanh((np.abs(x[over]) - ceil) * 1.4) * (1 - ceil))
    return y


def compress(x: np.ndarray, thresh_db=-20.0, ratio=2.6, atk=0.008, rel=0.18,
             makeup_db=0.0) -> np.ndarray:
    """总线压缩:峰值跟随 + 软拐点增益衰减,把 RMS 推到 -20dBFS 附近。"""
    hop = 128
    n = len(x) // hop * hop
    fr = x[:n].reshape(-1, hop)
    lev = np.sqrt((fr.astype(np.float64) ** 2).mean(axis=1) + 1e-12)
    a = np.exp(-hop / (atk * SR))
    r = np.exp(-hop / (rel * SR))
    env = np.empty(len(lev))
    prev = lev[0]
    for i, v in enumerate(lev):
        prev = v if v > prev else a * prev + (1 - a) * v
        env[i] = prev
    g = np.ones(len(lev))
    over_db = 20 * np.log10(env / 10 ** (thresh_db / 20) + 1e-9)
    act = np.clip(over_db, 0, None)
    g_db = -act * (1 - 1 / ratio)
    gain = 10 ** (g_db / 20) * 10 ** (makeup_db / 20)
    # 平滑增益曲线,避免逐块跳变产生台阶声
    k = np.hanning(int(0.05 / (hop / SR)) | 1)
    k /= k.sum()
    gain = np.convolve(np.pad(gain, (len(k), len(k)), mode="edge"), k, mode="same")[len(k):len(k) + len(gain)]
    y = fr * gain[:, None]
    y = y.reshape(-1)
    return np.concatenate([y, x[n:]]) if n < len(x) else y


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tl = json.loads((ROOT / "output" / "timeline.json").read_text(encoding="utf-8"))
    dur = float(tl["duration"])
    N = int(round(dur * SR))

    # ---------------- 配乐床 ----------------
    music = np.zeros(N, np.float32)
    cues = tl["music"]
    cur = {m["key"]: float(m["start"]) for m in cues}
    for idx, m in enumerate(cues):
        key = m["key"]
        plan = MUSIC_PLAN[key]
        src = peak_norm(decode(ROOT / m["file"]), MUSIC_PEAK)
        t0 = cur[key]
        # 每条铺到下一条接手(留交叉余量)之后;最后一条一路到片尾
        if idx + 1 < len(cues):
            t1 = min(dur, cur[cues[idx + 1]["key"]] + plan["fade_out"])
        else:
            t1 = dur
        need = int((t1 - t0) * SR)
        if need > len(src):
            src = loop_to(src, need)
            print(f"    {key} 素材偏短,已无缝续接到 {need / SR:.1f}s")
        seg = src[:need]
        e = fade_env(len(seg), plan["fade_in"], plan["fade_out"] + 0.2)
        place(music, seg * e * plan["gain"], t0)
        print(f"  配乐 {key:<12} {t0:6.2f} -> {t1:6.2f}  gain {plan['gain']}  "
              f"素材 {len(src) / SR:5.1f}s")

    # ---------------- 人声 ----------------
    voice = np.zeros(N, np.float32)
    for seg in tl["vo"]:
        src = decode(ROOT / seg["file"])
        s, e = voiced_bounds(src)
        # timeline 里已经留过头尾余音,这里按同样的余音再取一次
        s_keep = max(0.0, s - 0.09)
        e_keep = min(len(src) / SR, e + 0.11)
        piece = src[int(s_keep * SR): int(e_keep * SR)]
        piece = soft_limit(piece, 0.94)
        place(voice, piece, seg["start"])

    voice = peak_norm(voice, VO_PEAK) * VO_GAIN

    # ---------------- 自动闪避 ----------------
    # 用人声包络(20ms 帧)的最大/最小值做平滑,得到 duck 增益曲线
    hop = int(SR * 0.01)
    nf = N // hop
    fr = voice[: nf * hop].reshape(nf, hop)
    rms = np.sqrt((fr.astype(np.float32) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms / (rms.max() + 1e-12) + 1e-9)
    gate = np.clip((db + 46.0) / 16.0, 0, 1)       # -46dB 以下完全放行,-30dB 以上全压
    k = int(DUCK_FADE / 0.01)
    kern = np.hanning(max(k, 3)).astype(np.float32)
    kern /= kern.sum()
    gate = np.convolve(np.pad(gate, (k, k), mode="edge"), kern, mode="same")[k:k + nf]
    duck = 1.0 - (1.0 - (1.0 - DUCK_DEPTH)) * gate
    duck = np.repeat(duck, hop)
    duck = np.pad(duck, (0, N - len(duck)), mode="edge")[:N]
    music *= duck

    # ---------------- 合成 ----------------
    mix = music + voice
    # 片头 / 片尾的整段淡入淡出,别让音乐硬切
    fi = min(int(1.2 * SR), N)
    fo = min(int(2.6 * SR), N)
    mix[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi, dtype=np.float32)) ** 2
    mix[-fo:] *= np.sin(np.linspace(np.pi / 2, 0, fo, dtype=np.float32)) ** 2
    mix = compress(mix, thresh_db=-24.0, ratio=2.4, makeup_db=4.0)
    mix = soft_limit(mix)
    mix = peak_norm(mix, MASTER_CEIL)

    st = np.stack([mix, mix], axis=1)               # 单声道声场 -> 立体声
    pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
    with wave.open(str(OUT_NAME), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    # 分轨也落一份,方便核对闪避到底压了多少
    for name, sig in (("voice", voice), ("music", music), ("mix", mix)):
        with wave.open(str(OUT_DIR / f"stem_{name}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((np.clip(sig, -1, 1) * 32767).astype("<i2").tobytes())

    def dbfs(x):
        r = float(np.sqrt((x.astype(np.float64) ** 2).mean())) + 1e-12
        return 20 * math.log10(r)

    print(f"\n输出 {OUT_NAME}")
    print(f"  时长 {len(mix) / SR:.2f}s | 峰值 {np.abs(mix).max():.3f}")
    print(f"  人声 RMS {dbfs(voice):.1f} dBFS | 配乐 RMS {dbfs(music):.1f} dBFS"
          f" | 总 RMS {dbfs(mix):.1f} dBFS")


if __name__ == "__main__":
    main()
