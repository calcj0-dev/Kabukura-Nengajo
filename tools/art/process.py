"""タイプごとのひつじの絵の仕上げ：白い背景を透明にし、余白をそろえて public/img/<ID>.webp にする。
Portfolio-Pals の tools/art/process.py を元にした（切り抜きの方法は同じ。入出力と絵ごとの設定を変えた）

使い方（プロジェクトのフォルダで）：
    python tools/art/process.py gachiho panic
    python tools/art/process.py            # art/raw/ にある全部

やること：
1. 画像のふちから「明るいところ」（背景と足元の影）を塗りつぶしでたどる。
   線の小さなすき間から体の中に入らないよう、線を少し太らせた画像でたどってから元の大きさに戻す
2. たどったところは「白を透明に」する（背景は透明、影は半透明の影として残る）
3. 絵のあるところで切り抜き、余白（OUT_MARGIN）を付けた正方形にして OUT_SIZE に縮める（足元は下にそろえる）

絵の元：art/raw/<ID>.jpg（オーナーが画像生成で作った絵。lost は Portfolio-Pals の art/raw/sheep.png）
"""

import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "art" / "raw"
OUT = ROOT / "public" / "img"

OUT_SIZE = 1024
OUT_MARGIN = 16 / 240
# これより明るいところを「背景または影」とみなす
LIGHT_MIN = 175
# 絵ごとの上書き（2026-12-12 に絵を見て決めた）
#   light：全体の基準。gachiho は枕の下の影が「絵の一部」として残るため下げる
#   band：(y, 基準)。y より下（足元の影の帯）だけ基準を下げる。汗や線路など、上の明るい色は消さずに影だけをやわらかくする
SETTINGS: dict[str, dict] = {
    "gachiho": {"light": 130},
    "panic": {"band": (850, 130)},
    "wolf": {"band": (880, 130)},
    "early": {"band": (860, 130)},
}
# 線のすき間をふさぐために太らせる量（ピクセル。奇数）
CLOSE = 7
# これより薄い透明度は 0 にする（背景のざらつきを消す）
ALPHA_FLOOR = 10
WEBP_QUALITY = 86


def light_region(rgb: Image.Image, light_min: int) -> Image.Image:
    """ふちからたどれる明るいところ（L モード、255＝背景または影）"""
    w, h = rgb.size
    # 3色のうち一番暗い値（色の付いたところは暗く出る）
    px = rgb.load()
    dark = Image.new("L", (w, h))
    pd = dark.load()
    for y in range(h):
        for x in range(w):
            pd[x, y] = min(px[x, y])
    # 線を太らせる（暗いところを広げる）
    closed = dark.filter(ImageFilter.MinFilter(CLOSE))
    pc = closed.load()
    seen = Image.new("L", (w, h), 0)
    ps = seen.load()
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if ps[x, y] or pc[x, y] < light_min:
            continue
        ps[x, y] = 255
        if x > 0:
            q.append((x - 1, y))
        if x < w - 1:
            q.append((x + 1, y))
        if y > 0:
            q.append((x, y - 1))
        if y < h - 1:
            q.append((x, y + 1))
    # 太らせた分だけ戻す（明るいところを広げる）。ただし元の画像で暗いところは含めない
    grown = seen.filter(ImageFilter.MaxFilter(CLOSE))
    pg = grown.load()
    for y in range(h):
        for x in range(w):
            if pg[x, y] and pd[x, y] < light_min:
                pg[x, y] = 0
    return grown


def white_to_alpha(rgb: Image.Image, region: Image.Image) -> Image.Image:
    """region の中だけ、白を透明にする（色は白との混ざりを戻す）"""
    w, h = rgb.size
    out = rgb.convert("RGBA")
    po, pr = out.load(), region.load()
    for y in range(h):
        for x in range(w):
            if not pr[x, y]:
                continue
            r, g, b, _ = po[x, y]
            a = max(255 - r, 255 - g, 255 - b)
            if a <= ALPHA_FLOOR:
                po[x, y] = (0, 0, 0, 0)
                continue
            k = 255 / a
            po[x, y] = (
                max(0, min(255, round(255 - (255 - r) * k))),
                max(0, min(255, round(255 - (255 - g) * k))),
                max(0, min(255, round(255 - (255 - b) * k))),
                a,
            )
    return out


def fit_square(img: Image.Image) -> Image.Image:
    bbox = img.getchannel("A").point(lambda v: 255 if v > ALPHA_FLOOR else 0).getbbox()
    if bbox:
        img = img.crop(bbox)
    side = max(img.size)
    inner = round(OUT_SIZE * (1 - 2 * OUT_MARGIN))
    scale = inner / side
    small = img.resize((max(1, round(img.width * scale)), max(1, round(img.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (OUT_SIZE, OUT_SIZE), (0, 0, 0, 0))
    # 足元をそろえるため、縦は下寄せ（下の余白は OUT_MARGIN）
    x = (OUT_SIZE - small.width) // 2
    y = OUT_SIZE - round(OUT_SIZE * OUT_MARGIN) - small.height
    canvas.alpha_composite(small, (x, y))
    return canvas


def region_for(type_id: str, rgb: Image.Image) -> Image.Image:
    s = SETTINGS.get(type_id, {})
    region = light_region(rgb, s.get("light", LIGHT_MIN))
    if "band" in s:
        y0, low = s["band"]
        # 元の画像の大きさに合わせて帯の位置を直す（1024px を基準に決めた値）
        y0 = round(y0 * rgb.height / 1024)
        band = Image.new("L", rgb.size, 0)
        band.paste(255, (0, y0, rgb.width, rgb.height))
        region = ImageChops.lighter(region, ImageChops.multiply(light_region(rgb, low), band))
    return region


def process(type_id: str) -> None:
    src = next((p for p in RAW.glob(f"{type_id}.*") if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}), None)
    if not src:
        print(f"{type_id}: art/raw/ に画像がありません")
        return
    rgb = Image.open(src).convert("RGB")
    out = fit_square(white_to_alpha(rgb, region_for(type_id, rgb)))
    OUT.mkdir(parents=True, exist_ok=True)
    dst = OUT / f"{type_id}.webp"
    out.save(dst, quality=WEBP_QUALITY, method=6)
    print(f"{type_id}: {src.name} -> {dst.relative_to(ROOT)} {dst.stat().st_size // 1024}KB")


if __name__ == "__main__":
    ids = sys.argv[1:] or sorted({p.stem for p in RAW.iterdir() if p.is_file()})
    for i in ids:
        process(i)
