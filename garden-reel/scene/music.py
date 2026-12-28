# 短片配樂：把遊戲裡的韋瓦第〈春〉第一樂章剪成 29.5 秒。三段都在樂句的休止處接起來，只調整音量，不改變任何音符。
#   python3 scene/music.py            （需要 numpy 和 ffmpeg；做好的檔案是 public/music.m4a）
# 錄音：小提琴 John Harrison、Wichita State University Chamber Players、指揮 Robert Turizziani，CC BY-SA 4.0（來源見 garden/README.md）
import subprocess, sys, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent; SRC = HERE / '../../garden/music/viv11.mp3'; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / '../public/music.m4a'
SR, END, F = 48000, 29.5, 0.03  # 取樣率、全長、接縫處交疊多久（秒）
PIECES = [(0.0, 7.88, 0.0, 0.0), (15.46, 24.45, 7.88, 0.0), (199.76, 199.76 + END - 16.87, 16.87, 2.5)]  # 原曲第幾秒到第幾秒、放在片中第幾秒、加幾分貝

x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], check=True, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
out = np.zeros((int(END * SR) + 1, 2)); n = int(2 * F * SR); ramp = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
for i, (a, b, at, db) in enumerate(PIECES):
    first, last = i == 0, i == len(PIECES) - 1; a2, b2 = a - (0 if first else F), min(b + (0 if last else F), len(x) / SR); s = x[int(a2 * SR):int(b2 * SR)].copy()
    if not first: s[:n] *= ramp
    if not last: s[-n:] *= ramp[::-1]
    o = int((at - (0 if first else F)) * SR); s = s[:max(0, len(out) - o)]; out[o:o + len(s)] += s * 10 ** (db / 20)
t = np.arange(len(out)) / SR; out *= (np.sin(np.clip((END - 0.05 - t) / 1.3, 0, 1) * np.pi / 2) ** 2 * np.clip(t / 0.012, 0, 1))[:, None]  # 開頭不爆音、結尾 1.3 秒淡出
OUT.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'volume=1.6dB,alimiter=limit=0.86:attack=4:release=80:level=false', '-c:a', 'aac', '-b:a', '256k', str(OUT)], input=out.astype(np.float32).tobytes(), check=True)
print('完成', OUT.resolve(), f'{len(out) / SR:.2f} 秒')
