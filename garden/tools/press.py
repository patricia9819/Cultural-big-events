# 押花圖存成小一點的 webp（由 tools/thumbs.cjs 呼叫，需要 Pillow）：瀏覽器存的檔案不能壓縮透明度，會大一倍
import os, sys
from PIL import Image
t = 0
for f in sys.argv[1:]:
    o = os.path.join(os.path.dirname(__file__), '..', 'img', 'p', os.path.basename(f).replace('.press.png', '.webp'))
    Image.open(f).save(o, 'WEBP', quality=66, alpha_quality=60, method=6); t += os.path.getsize(o); os.remove(f)
print(len(sys.argv) - 1, '張', t // 1024, 'KB')
