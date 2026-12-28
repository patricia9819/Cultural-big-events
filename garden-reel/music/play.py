"""把〈紙花圓舞曲〉的總譜（score.py）演奏出來，寫成 public/music.m4a。

  python3 music/play.py 樂器錄音的資料夾 [輸出檔]        （需要 numpy、scipy、soundfile 和 ffmpeg）

每一個音都是真的樂器錄下來的，兩套錄音都是 CC0（放棄著作權、任何用途都不用標示）：
  鋼琴    Versilian Community Sample Library 的 Steinway B     git clone https://github.com/sgossner/VCSL        → 資料夾/vcsl
  弦樂    VSCO 2 Community Edition 的小提琴、中提琴、大提琴    git clone https://github.com/sgossner/VSCO-2-CE  → 資料夾/vsco-2-ce

聽起來要像人在同一個房間裡一起演奏，靠的是這幾件事：
  * 每個錄音先量出真正的音高、起音時間和響度，再修到同一個標準（A = 440）；撥奏只用幾位樂手音準最齊的錄音
  * 圓舞曲的第二拍稍早一點、樂句有起伏和呼吸、旋律比伴奏早一點點；重複的音輪流用不同的錄音
  * 所有樂器放進同一個小廳：各有各的座位和牆面反射，共用一條殘響
"""
import functools
import pathlib
import re
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import map_coordinates, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from score import BARS, LAST, TITLE, midi, notes  # noqa: E402

SR, END = 48000, 29.9
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "samples").expanduser()
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path(__file__).parent / "../public/music.m4a"

STRINGS, PIANO = "vsco-2-ce/Strings/", "vcsl/Chordophones/Zithers/Grand Piano, Steinway B/"
# 樂器：資料夾、檔名的音高要加幾個半音才是真正的音高
SETS = {
    "piano": (PIANO + "Sus", 0), "piano dry": (PIANO + "NoSus", 0),
    "solo pizz": (STRINGS + "Solo Violin/Pizz", 0), "violins pizz": (STRINGS + "Violin Section/Pizz", 12), "violas pizz": (STRINGS + "Viola Section/pizz", 12), "cellos pizz": (STRINGS + "Cello Section/pizzT", 12),
    "violins short": (STRINGS + "Violin Section/Spic", 12), "violas short": (STRINGS + "Viola Section/spic", 12),
    "violins long": (STRINGS + "Violin Section/susVib", 12), "violas long": (STRINGS + "Viola Section/susvib", 12), "cellos long": (STRINGS + "Cello Section/susvib", 12),
}
NAME = re.compile(r"(?:^|_)([A-G]#?-?\d)_(?:vl?(\d)|[fp])")
db = lambda x: 10 ** (x / 20)
rng = np.random.default_rng(20)


# ------------------------------------------------------------ 錄音 ------------------------------------------------------------
@functools.lru_cache(None)
def files(kind):
    folder, up = SETS[kind]
    out = {}
    for p in sorted((SRC / folder).glob("*.wav")):
        m = NAME.search(p.stem)
        out.setdefault(midi(m[1]) + up, {}).setdefault(int(m[2] or 1), []).append(p)
    assert out, f"找不到錄音：{SRC / folder}"
    return out


def weight(f):
    """響度的頻率加權（ITU-R BS.1770 的 K 加權，電視和串流平台量音量用的那一種）"""
    f = np.maximum(f, 1.0) ** 2
    return (f / (f + 38.0**2)) ** 2 * (1 + 0.585 * f / (f + 1500.0**2)) ** 2


def rms(m, sr, sec):
    return np.sqrt(np.maximum(uniform_filter1d(m * m, max(1, int(sec * sr))), 0))


def read(path):
    """只讀前面用得到的七秒"""
    x, sr = sf.read(path, dtype="float64", always_2d=True, frames=7 * 48000)
    return x, sr


def loudness(m, sr):
    s = np.abs(np.fft.rfft(m)) ** 2
    return 10 * np.log10((s * weight(np.fft.rfftfreq(len(m), 1 / sr))).sum() * 2 / len(m) ** 2 + 1e-15)


def pitch(m, sr, near):
    """真正的音高：在前六個泛音附近找峰值，依強弱平均（單位：半音）"""
    n = 1 << int(np.ceil(np.log2(len(m) * 4)))
    s, f0, got = np.abs(np.fft.rfft(m * np.hanning(len(m)), n)), 440 * 2 ** ((near - 69) / 12), []
    for h in range(1, 7):
        a, b = int(f0 * h * 2 ** (-0.7 / 12) * n / sr), int(f0 * h * 2 ** (0.7 / 12) * n / sr) + 2
        if b >= len(s):
            break
        k = a + int(np.argmax(s[a:b]))
        if a < k < b - 1:
            y = np.log(s[k - 1:k + 2] + 1e-12)
            got.append((s[k], (k + 0.5 * (y[0] - y[2]) / (y[0] - 2 * y[1] + y[2])) * sr / n / h))
    g = np.array(got)
    g = g[g[:, 0] > g[:, 0].max() * 0.06]
    return 69 + 12 * np.log2((g[:, 0] * g[:, 1]).sum() / g[:, 0].sum() / 440)


@functools.lru_cache(None)
def sample(path, near, kind):
    """讀一個錄音，量好起音、音高、響度。回傳：聲音、取樣率、起音的位置、音高、響度"""
    x, sr = read(path)
    m = x.mean(1)
    env = rms(m, sr, 0.002 if "piano" in kind else 0.008 if "short" in kind else 0.005)
    if "long" in kind:
        # 長弓：錄音的漸強太慢，先把音量拉平，再從弓已經吃住弦的地方開始用
        slow = rms(m, sr, 0.16)
        ref = np.median(slow[int(sr * 0.8):int(sr * 5)])
        on = int(np.argmax(slow > ref * 0.5)) + int(0.12 * sr)  # 跳過起弓那一下的雜音
        x = x * np.clip(ref / np.maximum(slow, 1e-9), db(-9), db(6))[:, None]
        body = m[on + int(0.1 * sr):on + int(1.3 * sr)]
    else:
        top = env[: int(sr * 0.4)].max()
        on = int(np.argmax(env > top * (0.03 if "piano" in kind else 0.45)))
        body = m[on + int(0.03 * sr):on + int((0.9 if "piano" in kind else 0.4) * sr)]
    return x, sr, on, pitch(body, sr, near), loudness((x.mean(1))[on:on + int(0.3 * sr)], sr)


def stretch(p):
    """鋼琴的高音本來就會調高一點點才好聽（音分）；弦樂跟著標準音"""
    return 0 if p < 84 else min(9, (p - 84) * 0.7)


used = {}


@functools.lru_cache(None)
def tight(path):
    """撥奏的整齊程度：從剛出聲到最大聲花了多少秒（好幾個人一起撥，有的錄音比較散）"""
    x, sr = read(path)
    e = rms(x.mean(1)[: int(0.4 * sr)], sr, 0.006)
    return (np.argmax(e > 0.8 * e.max()) - np.argmax(e > 0.15 * e.max())) / sr


@functools.lru_cache(None)
def together(path, q, kind):
    """撥奏的音準有多齊：從撥下去的那一刻算起，前三個泛音附近的能量有幾成落在正確音高的 ±50 音分裡
    （有的錄音幾個人有高有低，有的是琴身自己的共鳴搶過本來的音，聽起來就不準）"""
    x, sr, on, real, _ = sample(path, q, kind)
    m = x.mean(1)[on:on + int(0.5 * sr)]
    s, f = np.abs(np.fft.rfft(m * np.hanning(2 * len(m))[len(m):], 1 << 18)) ** 2, np.fft.rfftfreq(1 << 18, 1 / sr)
    good = every = 0.0
    for h in (1, 2, 3):
        c = np.abs(1200 * np.log2(np.maximum(f, 1) / (440 * 2 ** ((real - 69) / 12) * h)))
        good, every = good + s[c < 50].sum(), every + s[c < 250].sum()
    return good / every


@functools.lru_cache(None)
def plucked(kind, p):
    """撥奏：上下四個半音裡，挑音準最齊、起音最整齊的兩三份錄音。中提琴的音域其他人也彈得到，一起挑"""
    pool = []
    for k in (kind, "solo pizz", "violins pizz", "cellos pizz") if kind == "violas pizz" else (kind,):
        for q in files(k):
            if abs(q - p) <= 4:
                pool += [(together(path, q, k) - 0.03 * abs(q - p) - 0.3 * (tight(path) > 0.045), q, path) for paths in files(k)[q].values() for path in paths]
    pool.sort(key=lambda c: -c[0])
    return [c[1:] for i, c in enumerate(pool[:3]) if i < 2 or c[0] > pool[0][0] - 0.08]


def pick(kind, p, layer):
    """挑最接近的錄音；同一個音連續出現時輪流換，不會每次都一模一樣"""
    if kind.endswith("pizz"):
        pool = plucked(kind, p)
    else:
        f = files(kind)
        near = sorted(f, key=lambda q: abs(q - p))
        near = [q for q in near if abs(q - p) <= abs(near[0] - p) + (0 if near[0] == p else 0.5)]
        pool = [(q, path) for q in near for path in f[q].get(layer) or f[q][max(f[q])]]
    n = used[(kind, p)] = used.get((kind, p), -1) + 1
    return pool[n % len(pool)]


def tone(kind, p, layer, length, extra=0.0):
    """把錄音調到要的音高，回傳 48 kHz 的雙聲道聲音；起音在第 0.1 秒，響度調到 -20"""
    q, path = pick(kind, p, layer)
    x, sr, on, real, loud = sample(path, q, kind)
    up = 2 ** ((p + (stretch(p) if "piano" in kind else 0) / 100 - real) / 12)
    a = max(0, on - int(0.1 * sr * up))
    part = resample_poly(x[a:on + int((length + 0.05) * sr * up)], 2, 1, axis=0)
    at = 2 * ((np.arange(int((length + 0.1) * SR)) / SR - 0.1) * sr * up + (on - a))
    y = np.stack([map_coordinates(part[:, c], [at], order=3, mode="constant") for c in (0, 1)], 1)
    return y * db(-20 - loud + extra)


# ------------------------------------------------------------ 樂器 ------------------------------------------------------------
def shelf(x, gain, cut=3200):
    """彈得輕，聲音就暗一點"""
    low = sosfilt(butter(1, cut, output="sos", fs=SR), x, axis=0)
    return low + (x - low) * db(gain)


def stage(x, side, pan):
    """收窄左右、放到座位上（pan：-1 左、+1 右）；每個音左右一樣大聲，不會跳來跳去"""
    e = np.sqrt((x[: int(0.6 * SR)] ** 2).sum(0) + 1e-12)
    x = x * (e.mean() / e)
    mid, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * side
    return np.stack([mid * np.cos((pan + 1) * np.pi / 4) + s, mid * np.sin((pan + 1) * np.pi / 4) - s], 1) * 2**0.5


def piano(p, vel, hold, pedal=True):
    n = int((0.1 + hold + 0.9) * SR)
    y = tone("piano" if pedal else "piano dry", p, 2 if vel < 0.46 else 3 if vel < 0.74 else 4, hold + 0.9, -max(0, p - 84) * 0.3)[:n]
    t = np.arange(len(y)) / SR - 0.1 - hold
    if p < 90:  # 最高的一個多八度沒有制音器，放開還會繼續響
        y = y * np.exp(-np.clip(t, 0, None) / (0.05 + 0.0032 * max(0, 81 - p)))[:, None]
    y[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]
    y = sosfilt(butter(2, min(180, 0.4 * 440 * 2 ** ((p - 69) / 12)), "highpass", output="sos", fs=SR), y, axis=0)  # 高音琴鍵的悶響不要堆在低頻
    return stage(shelf(y, min(0, (vel - 0.62) * 14)), 0.45, np.clip((p - 66) / 90, -0.25, 0.25)) * db(38 * np.log10(vel / 0.6))


def clean(y, p):
    """濾掉比這個音還低的雜音（撥弦、運弓時琴身的悶響）"""
    return sosfilt(butter(2, 0.6 * 440 * 2 ** ((p - 69) / 12), "highpass", output="sos", fs=SR), y, axis=0)


def pluck(kind, p, vel, short):
    y = clean(tone(kind, p, 1 if vel < 0.4 else 2, 1.6), p)
    t = np.arange(len(y)) / SR - 0.1
    y *= np.exp(-np.clip(t - 0.35, 0, None) / 0.35)[:, None] * np.clip((t + 0.012) / 0.008, 0, 1)[:, None]
    return stage(shelf(y, min(0, (vel - 0.6) * 12)), 0.6, SEAT[kind.split()[0]]) * db(36 * np.log10(vel / 0.6))


def bounce(kind, p, vel, short):
    y = clean(tone(kind, p, 1 if vel < 0.45 else 2, 0.8), p)
    t = np.arange(len(y)) / SR - 0.1
    y *= np.clip((t + 0.09) / 0.03, 0, 1)[:, None] * np.exp(-np.clip(t - 0.16, 0, None) / 0.09)[:, None]
    return stage(shelf(y, min(0, (vel - 0.7) * 10)), 0.6, SEAT[kind.split()[0]]) * db(36 * np.log10(vel / 0.6))


def bow(kind, p, vel, hold, swell):
    """長弓：swell 是 [(這個音的第幾成, 音量), …]"""
    y = clean(tone(kind, p, max(next(iter(files(kind).values()))), hold + 0.35), p)
    t = np.arange(len(y)) / SR - 0.1
    a, r = 0.10, 0.17
    env = np.sin(np.clip((t + 0.06) / a, 0, 1) * np.pi / 2) ** 2 * np.cos(np.clip((t - hold + 0.02) / r, 0, 1) * np.pi / 2) ** 2
    env *= np.interp(t / hold, *zip(*swell))
    return stage(shelf(y * env[:, None], -5 + 9 * (vel - 0.5), 2600), 0.7, SEAT[kind.split()[0]]) * db(52 * np.log10(vel / 0.65))


SEAT = {"solo": -0.3, "violins": -0.42, "violas": 0.14, "cellos": 0.4}


# ------------------------------------------------------------ 演奏 ------------------------------------------------------------
def when(bar, at):
    """小節裡的第幾個八分音符 → 影片秒數。圓舞曲的第二拍早一點點，樂句才會往前轉"""
    a, b = BARS[bar], BARS[bar + 1]
    lilt = 0.0 if 11 <= bar <= 16 or bar >= 19 else 0.012
    return a + (b - a) * np.interp(at, [0, 1, 2, 3, 4, 5, 6], [0, 1.03 / 6, 2 / 6 - lilt, 3.02 / 6 - lilt / 2, 4 / 6 - lilt / 3, 5.02 / 6, 1])


# 整首的強弱：輕輕開場，長大時明亮起來，玫瑰那裡收住，滑進花房時漲到最滿，夜晚安靜下來
DYN = [(0, 0.60), (4.4, 0.66), (5.7, 0.66), (10.8, 0.78), (12.6, 0.80), (13.4, 0.58), (16.0, 0.66), (17.3, 0.78), (18.9, 0.84), (20.4, 0.64), (21.3, 0.55), (25.0, 0.52), (26.5, 0.56), (30, 0.5)]
FADER = {"melody": 0.0, "left": -9.0, "sparkle": -5.0, "solo pizz": -5.0, "violins pizz": -4.0, "violas pizz": -6.0, "cellos pizz": -6.5, "violins short": -7.0, "violas short": -8.5, "violins long": -4.5, "violas long": -9.0, "cellos long": -10.5}
BRIGHT = {"piano": 5.0, "solo": 2.0, "violins": 3.0, "violas": 2.0, "cellos": 1.0}  # 三千赫以上提亮幾分貝
WET = {"piano": -15.0, "solo": -12.0, "violins": -12.5, "violas": -12.5, "cellos": -14.0}


def play():
    """每個聲部一軌：名稱 → 雙聲道聲音；另外回傳彈了哪些音（檢查用）"""
    track, log = {}, []

    def put(part, t, y, info):
        z = track.setdefault(part, np.zeros((int((END + 3) * SR), 2)))
        a = int(round((t - 0.1) * SR))
        y = y[max(0, -a):]
        a = max(0, a)
        y = y[: len(z) - a]
        z[a:a + len(y)] += y * db(FADER[part])
        log.append(dict(part=part, t=t, **info))

    for part in FADER:
        ns = notes(part)
        for i, n in enumerate(ns):
            bar, at = n["bar"], n["at"]
            t, end = when(bar, at), when(bar, min(6, at + n["dur"]))
            v = np.interp(t, *zip(*DYN)) + {">": 0.09, "<": -0.07}.get(n["mark"], 0) + rng.normal(0, 0.012)
            soft = 0.05 if at % 2 else 0.0
            if part in ("melody", "sparkle", "left"):
                top = n["pitch"][-1]
                if part == "melody":
                    v += 0.010 * (top - 82) / 2 - soft + (0.03 if at == 0 else 0)
                    t += -0.010 + rng.normal(0, 0.004)
                elif part == "sparkle":
                    v += -0.10 + 0.05 * np.sin(np.pi * min(1, at / 6)) - (0.02 if bar >= 17 else 0)
                    t += (0.012 if bar >= 17 else 0) + rng.normal(0, 0.004)
                else:
                    v += -0.08 + (0.05 if at == 0 else -0.03 * (at >= 4)) - soft * 0.6
                    t += rng.normal(0, 0.004)
                # 踏板：每小節換一次。中段（發芽到魔法花）踩得淺，聲音乾淨俐落
                up = when(bar, 3.7) if 5 <= bar <= 10 else BARS[bar + 1] - 0.03 if bar else end
                if bar == 20 and at < 4:  # 這一小節的和弦在第三拍換，踏板跟著換
                    up = when(bar, 4) - 0.03
                pedal = not (n["short"] and 5 <= bar <= 10)
                hold = max(end - t, up - t) if pedal else 0.13
                # 旋律走級進（相鄰的音）時，前一個音要放掉，不讓兩個音黏在一起變糊；跳進才讓踏板留住
                nxt = ns[i + 1] if part != "left" and i + 1 < len(ns) else None
                if nxt and abs(nxt["pitch"][-1] - top) <= 2:
                    hold = min(hold, when(nxt["bar"], nxt["at"]) - t + 0.02)
                for k, p in enumerate(n["pitch"]):
                    put(part, t + 0.006 * k, piano(p, float(np.clip(v, 0.25, 0.95)), hold, pedal), dict(p=p, d=hold, v=v))
            elif part.endswith("long"):
                h = end - t
                nxt = ns[i + 1] if i + 1 < len(ns) else None
                # 弓的呼吸：長音先漸強、再收；第三拍的短音輕輕帶過；滑進花房那兩小節一路推上去
                if bar == 14:
                    swell = [(0, 0.62), (1, 1.08)]
                elif h > 0.6:
                    swell = [(0, 0.5), (0.38, 1.0), (1, 0.56)]
                else:
                    swell, v = [(0, 0.9), (0.4, 1.0), (1, 0.8)], v - 0.03
                for p in n["pitch"]:
                    put(part, t - 0.012 + rng.normal(0, 0.004), bow(part, p, float(np.clip(v, 0.3, 0.9)), h + (-0.01 if nxt else 0.1), swell), dict(p=p, d=h, v=v))
            else:
                v += -0.02 * (at >= 4) + (0.05 if part == "cellos pizz" else 0)
                for k, p in enumerate(n["pitch"]):
                    f = pluck if part.endswith("pizz") else bounce
                    # 小提琴群撥奏的時候，首席一起撥同一個音，音準才有中心
                    for who, gain in (("violins pizz", -3.0), ("solo pizz", -2.0)) if part == "violins pizz" else ((part, 0.0),):
                        put(part, t + 0.002 + rng.normal(0, 0.005), f(who, p, float(np.clip(v + rng.normal(0, 0.02), 0.25, 0.9)), n["short"]) * db(gain), dict(p=p, d=0.3, v=v))

    # 片名：五個字，四個上行的音加一個和弦；弦樂用長弓墊著，慢慢收掉
    for k, (t, name) in enumerate(TITLE):
        put("melody", t - 0.008, piano(midi(name), 0.52 + 0.025 * k, END - t), dict(p=midi(name), d=1, v=0.5))
    for k, name in enumerate(("A2", "E3")):
        put("left", TITLE[0][0] + 0.004 * k, piano(midi(name), 0.5, END - 26.53), dict(p=midi(name), d=3, v=0.5))
    for k, name in enumerate(("A3", "C#4", "E4", "A4", "E6", "A6")):
        put("melody" if k > 3 else "left", LAST + 0.016 * (k - 5), piano(midi(name), 0.60 if k > 3 else 0.52, END - LAST), dict(p=midi(name), d=2.5, v=0.55))
    for part, name in (("cellos pizz", "A2"), ("solo pizz", "E5"), ("violas pizz", "E4")):
        put(part, LAST, pluck(part, midi(name), 0.5, True), dict(p=midi(name), d=0.3, v=0.5))
    for part, name in (("cellos long", "A2"), ("violas long", "C#4"), ("violins long", "E4"), ("violins long", "A4")):
        put(part, 26.53, bow(part, midi(name), 0.5, 2.7, [(0, 0.7), (0.35, 1), (0.6, 0.8), (1, 0.12)]), dict(p=midi(name), d=2.7, v=0.45))
    return track, log


# ------------------------------------------------------------ 房間 ------------------------------------------------------------
ROOM, EAR = np.array([15.0, 11.0, 6.5]), np.array([7.5, 8.6, 1.8])
CHAIR = {"piano": (7.3, 3.4, 1.2), "solo": (6.0, 4.8, 1.3), "violins": (5.2, 4.2, 1.3), "violas": (8.6, 4.6, 1.2), "cellos": (10.2, 4.0, 0.9)}


def walls(who):
    """牆、地板、天花板的反射（鏡像聲源法，到第三次反射），兩支麥克風各聽到一份"""
    out, src = np.zeros((int(0.12 * SR), 2)), np.array(CHAIR[who])
    bands = [np.zeros_like(out) for _ in range(4)]
    straight = np.linalg.norm(src - EAR)
    for i in range(-3, 4):
        for j in range(-3, 4):
            for k in range(-2, 3):
                hits = abs(i) + abs(j) + abs(k)
                if not 1 <= hits <= 3:
                    continue
                n = np.array([i, j, k])
                at = np.where(n % 2 == 0, src, ROOM - src) + n * ROOM
                for ear, s in ((0, -1), (1, 1)):
                    d = at - (EAR + np.array([0.13 * s, 0, 0]))
                    r = np.linalg.norm(d)
                    face = np.array([0.6 * s, -0.8, 0.0])
                    g = 0.72**hits * straight / r * (0.5 + 0.5 * d @ face / r)
                    x = (r - straight) / 343 * SR
                    if x < len(out) - 2:
                        bands[hits][int(x), ear] += g * (1 - x % 1)
                        bands[hits][int(x) + 1, ear] += g * (x % 1)
    for hits in (1, 2, 3):
        out += sosfilt(butter(1, 9000 / hits, output="sos", fs=SR), bands[hits], axis=0)
    return out


def hall():
    """小廳的殘響：低音留得久一點、高音很快就散掉，左右各自獨立所以聽起來有空間"""
    r, n = np.random.default_rng(5), int(2.2 * SR)
    t, out = np.arange(n) / SR, np.zeros((n, 2))
    for lo, hi, rt in ((60, 180, 0.95), (180, 400, 1.05), (400, 900, 1.1), (900, 2000, 1.05), (2000, 4500, 0.95), (4500, 9500, 0.7)):
        b = sosfilt(butter(2, (lo, hi), "bandpass", output="sos", fs=SR), r.normal(size=(n, 2)), axis=0)
        out += b * (10 ** (-3 * t / rt))[:, None] * (0.75 if lo < 180 else 1.0)
    out *= (np.clip((t - 0.018) / 0.05, 0, 1) ** 1.5)[:, None]
    return out / np.sqrt((out**2).sum() / 2)


def mix(track):
    dry, send, n = np.zeros((int((END + 3) * SR), 2)), np.zeros((int((END + 3) * SR), 2)), int((END + 3) * SR)
    for who in CHAIR:
        s = sum((track[p] for p in track if (p.split()[0] if p.split()[0] in CHAIR else "piano") == who), np.zeros((n, 2)))
        s = shelf(sosfilt(butter(2, 70, "highpass", output="sos", fs=SR), s, axis=0), BRIGHT[who], 2200)
        er, m = walls(who), s.mean(1)
        dry += s + 0.4 * np.stack([fftconvolve(m, er[:, c])[:n] for c in (0, 1)], 1)
        send += s * db(WET[who])
    h = hall()
    cross = np.stack([send[:, 0] * 0.8 + send[:, 1] * 0.45, send[:, 1] * 0.8 + send[:, 0] * 0.45], 1)
    return dry + 1.15 * np.stack([fftconvolve(cross[:, c], h[:, c])[:n] for c in (0, 1)], 1)


def main():
    track, _ = play()
    y = mix(track)[: int(END * SR)]
    t = np.arange(len(y)) / SR
    y *= (np.sin(np.clip((END - 0.05 - t) / 1.1, 0, 1) * np.pi / 2) ** 2)[:, None]
    y *= 0.5 / np.abs(y).max()
    raw = y.astype(np.float32).tobytes()
    feed = ["ffmpeg", "-hide_banner", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-"]
    said = subprocess.run([*feed, "-af", "ebur128", "-f", "null", "-"], input=raw, capture_output=True).stderr.decode()
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", said)[-1])
    # 音量調到 -15 LUFS（短影音平台的標準附近），最大的瞬間留 1 dB 以上
    chain = f"volume={-15 - lufs:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=70:level=false,aresample={SR}"
    codec = ["-c:a", "aac", "-b:a", "256k"] if OUT.suffix == ".m4a" else []
    OUT.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([*feed, "-v", "error", "-y", "-af", chain, *codec, str(OUT)], input=raw, check=True)
    print(f"寫好 {OUT}（調整前 {lufs} LUFS）")


if __name__ == "__main__":
    main()
