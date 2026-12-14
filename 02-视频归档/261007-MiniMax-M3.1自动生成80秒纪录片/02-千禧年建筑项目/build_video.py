# -*- coding: utf-8 -*-
"""
千禧年建筑 · 60 秒升级版
=========================

素材来源三路:
  resources/图片素材/      原始实拍 7 张
  resources/生成素材/      本片生成的千禧年建筑图 10 张
  resources/视频素材/      MiniMax-H3-Max 生成的动态镜头 3 段
  resources/编辑卡/        photo-abstract-editorial skill 产出的编辑卡 3 张

七种镜头语言交替,避免整片退化成图片轮播:
  grid      程序化地平线网格(片头/片尾)
  video     生成视频片段,带轻微推拉
  photo     实拍/生成图 + Ken Burns
  card      编辑卡浮在压暗底图上(档案插页)
  strip     三联画横向滑动
  parallax  双层差速视差(真深度,不是单纯缩放)
  blueprint 照片逐渐退为线稿(解构)

运行:
    python build_video.py                 # 完整渲染
    python build_video.py --preview 6     # 只渲前 6 秒
    python build_video.py --bench 240     # 均衡采样 240 帧做耗时基准
    python build_video.py --legacy        # 关掉全部代码层优化(用于对比)
"""

from __future__ import annotations

import argparse
import glob
import io
import json
import math
import os
import shutil
import subprocess
import sys
import time
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

# ==========================================================================
# 常量
# ==========================================================================
W, H, FPS = 1920, 1080, 30
DURATION = 87.54

ROOT = os.path.dirname(os.path.abspath(__file__))
DIR_USER = os.path.join(ROOT, "resources", "图片素材")
DIR_GEN = os.path.join(ROOT, "resources", "生成素材")
DIR_VID = os.path.join(ROOT, "resources", "视频素材")
DIR_CARD = os.path.join(ROOT, "resources", "编辑卡")
CACHE = os.path.join(ROOT, "output", "_cache")
OUT_DIR = os.path.join(ROOT, "output")
FINAL_NAME = "千禧年建筑_Y2K_88s_终版.mp4"
TIMELINE = os.path.join(OUT_DIR, "timeline.json")
MIXED = os.path.join(OUT_DIR, "_mix", "final_mix.wav")

VID_W, VID_H = 1600, 900          # 视频帧缓存分辨率

P = {
    "night": (9, 16, 44), "deep": (20, 34, 78), "teal": (74, 214, 206),
    "amber": (255, 176, 92), "sunset": (233, 118, 82),
    "cream": (253, 243, 226), "ivory": (244, 240, 230), "ink": (8, 11, 24),
}

FONT_SONG = r"C:\Windows\Fonts\STZHONGS.TTF"
FONT_HEI_B = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_HEI = r"C:\Windows\Fonts\msyh.ttc"
FONT_KAI = r"C:\Windows\Fonts\simkai.ttf"
FONT_DISPLAY = r"C:\Windows\Fonts\bahnschrift.ttf"

F_EASE = lambda t: t * t * (3 - 2 * t)          # noqa: E731

# 全局开关,由 main() 设置;--legacy 会把它翻成 False
OPT = {"fast": True}

# ==========================================================================
# 字体与文字
# ==========================================================================
_font_cache: dict = {}


def font(path: str, size: int, variation: str | None = None):
    key = (path, size, variation)
    f = _font_cache.get(key)
    if f is None:
        f = ImageFont.truetype(path, size)
        if variation:
            try:
                f.set_variation_by_name(variation)
            except Exception:
                pass
        _font_cache[key] = f
    return f


_scratch = ImageDraw.Draw(Image.new("L", (8, 8)))


def is_cjk(ch: str) -> bool:
    o = ord(ch)
    return (0x2E80 <= o <= 0x9FFF) or (0xFF00 <= o <= 0xFFEF) or (0x3000 <= o <= 0x303F)


def split_runs(text: str):
    runs, cur, cur_cjk = [], "", None
    for ch in text:
        c = is_cjk(ch)
        if cur_cjk is None or c == cur_cjk:
            cur += ch
            cur_cjk = c
        else:
            runs.append((cur, cur_cjk))
            cur, cur_cjk = ch, c
    if cur:
        runs.append((cur, cur_cjk))
    return runs


def _measure_segments(segs, tracking: float):
    w = 0.0
    top, bot = 10 ** 6, 0
    for txt, fnt in segs:
        if tracking == 0:
            w += _scratch.textlength(txt, font=fnt)
        else:
            for ch in txt:
                w += _scratch.textlength(ch, font=fnt) + tracking
        box = _scratch.textbbox((0, 0), txt, font=fnt)
        top, bot = min(top, box[1]), max(bot, box[3])
    return max(0.0, w), bot - top, top


def _draw_segments(tile, segs, tracking, xy, fill) -> None:
    d = ImageDraw.Draw(tile)
    x, y = xy
    for txt, fnt in segs:
        if tracking == 0:
            d.text((x, y), txt, font=fnt, fill=fill)
            x += _scratch.textlength(txt, font=fnt)
            continue
        for ch in txt:
            d.text((x, y), ch, font=fnt, fill=fill)
            x += _scratch.textlength(ch, font=fnt) + tracking
        x -= tracking


def vgradient(size, stops) -> Image.Image:
    w, h = size
    ys = np.linspace(0.0, 1.0, h, dtype=np.float32)
    pos = np.array([s[0] for s in stops], np.float32)
    cols = np.array([s[1] for s in stops], np.float32)
    out = np.zeros((h, 3), np.float32)
    for c in range(3):
        out[:, c] = np.interp(ys, pos, cols[:, c])
    return Image.fromarray(np.repeat(out[:, None, :], w, axis=1).astype(np.uint8))


def _anchor_xy(anchor, pos, tile_size, canvas, offset=(0, 0)):
    x, y = pos
    tw, th = tile_size
    cw, ch = canvas
    px = x if "l" in anchor else (x - tw if "r" in anchor else x - tw / 2)
    py = y if "t" in anchor else (y - th if "b" in anchor else y - th / 2)
    return int(px + offset[0]), int(py + offset[1])


def add_text(layer, text, fnt, anchor="lt", pos=(0, 0), tracking=0.0,
             fill=(255, 255, 255, 255), chrome=None, outline=None, outline_w=3,
             shadow=(6, 3, 0, 120), glow=None, glow_radius=22, glow_alpha=150,
             opacity=1.0, latin_font=None) -> None:
    if not text:
        return
    segs = ([(r, fnt if cjk else latin_font) for r, cjk in split_runs(text)]
            if latin_font is not None else [(text, fnt)])
    tw, th, toff = _measure_segments(segs, tracking)
    pad = int(max(glow_radius, outline_w * 2, 6)) + max(0, shadow[1]) + 6
    size = (int(math.ceil(tw)) + pad * 2, th + pad * 2)
    tile = Image.new("RGBA", size, (0, 0, 0, 0))
    _draw_segments(tile, segs, tracking, (pad, pad - toff), (255, 255, 255, 255))
    alpha = tile.split()[3]

    if outline and outline_w > 0:
        k = outline_w * 2 + 1
        grown = alpha.filter(ImageFilter.MaxFilter(min(k, 9)))
        if k > 9:
            grown = grown.filter(ImageFilter.MaxFilter(9))
        ring = ImageChops.subtract(grown, alpha)
        ol = Image.new("RGBA", size, outline[:3] + (0,))
        ol.putalpha(ring.point(lambda v: int(v * outline[3] / 255)))
        layer.alpha_composite(ol, _anchor_xy(anchor, pos, size, (W, H)))

    if shadow and shadow[3] > 0:
        sl = Image.new("RGBA", size, shadow[:3] + (0,))
        sl.putalpha(alpha.point(lambda v: int(v * shadow[3] / 255)))
        layer.alpha_composite(sl, _anchor_xy(anchor, pos, size, (W, H), (shadow[0], shadow[1])))

    if glow and glow_alpha > 0:
        gl = Image.new("RGBA", size, glow[:3] + (0,))
        gl.putalpha(alpha.filter(ImageFilter.GaussianBlur(glow_radius))
                    .point(lambda v: int(v * glow_alpha / 255)))
        layer.alpha_composite(gl, _anchor_xy(anchor, pos, size, (W, H)))

    if chrome:
        body = vgradient(size, chrome).convert("RGBA")
        body.putalpha(alpha)
    else:
        body = Image.new("RGBA", size, fill[:3] + (0,))
        body.putalpha(alpha)
    if opacity < 1.0:
        body.putalpha(body.split()[3].point(lambda v: int(v * opacity)))
    layer.alpha_composite(body, _anchor_xy(anchor, pos, size, (W, H)))


# ==========================================================================
# 调色
# ==========================================================================
def _luma(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def warm_grade(a: np.ndarray) -> np.ndarray:
    over = a > 0.85
    a = np.where(over, a / (1.0 + (a - 0.85) * 0.92), a)
    t = np.clip(_luma(a), 0, 1)[..., None]
    a = a * (np.array([1.03, 0.985, 0.955], np.float32)
             + (np.array([1.055, 1.005, 0.918], np.float32)
                - np.array([1.03, 0.985, 0.955], np.float32)) * t)
    a = a * 0.965 + np.array([0.022, 0.011, 0.004], np.float32)
    a = np.clip((a - 0.5) * 1.13 + 0.5, 0, 1)
    lum = _luma(a)[..., None]
    return np.clip(lum + (a - lum) * 1.14, 0, 1)


def make_halation(graded: np.ndarray) -> Image.Image:
    hi = np.clip((_luma(graded) - 0.66) / 0.34, 0, 1) ** 1.6
    sm = Image.fromarray((hi * 255).astype(np.uint8))
    sw, sh = sm.size
    sm = sm.resize((max(8, sw // 4), max(8, sh // 4)), Image.BILINEAR)
    g = np.asarray(sm.filter(ImageFilter.GaussianBlur(4.2)).resize((sw, sh), Image.BILINEAR),
                   np.float32) / 255.0
    return Image.fromarray((np.clip(g[..., None] * np.array([1.0, 0.52, 0.26], np.float32)
                                    * 0.55, 0, 1) * 255).astype(np.uint8))


_LUT: dict = {}


def vignette_mask() -> np.ndarray:
    if "v" not in _LUT:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        cx, cy = W / 2, H / 2
        r = np.sqrt(((xx - cx) / cx) ** 2 + ((yy - cy) / cy) ** 2) / 1.414
        _LUT["v"] = (1.0 - 0.34 * np.clip((r - 0.34) / 0.66, 0, 1) ** 1.7).astype(np.float32)
    return _LUT["v"]


def scanline_pattern() -> np.ndarray:
    if "s" not in _LUT:
        sl = np.ones((H, 1), np.float32)
        sl[::3] = 0.955
        _LUT["s"] = sl
    return _LUT["s"]


# ==========================================================================
# 程序化镜头
# ==========================================================================
GW, GH = 640, 360


def render_grid_bg(t: float, warm: float = 1.0) -> Image.Image:
    hy = GH * 0.50
    yy, xx = np.mgrid[0:GH, 0:GW].astype(np.float32)
    vx = GW * 0.5
    pos = np.array([0.00, 0.24, 0.42, 0.49, 0.505, 0.53, 0.72, 1.00], np.float32)
    sky = np.array([[16, 22, 58], [34, 42, 104], [104, 72, 130], [215, 128, 88],
                    [252, 186, 120], [158, 84, 66], [74, 42, 66], [38, 22, 40]], np.float32)
    grad = np.stack([np.interp(yy, pos, sky[:, c]) for c in range(3)], axis=-1)

    below = yy > hy
    sr = GH * 0.145
    scy = hy - sr * 0.22
    d = np.sqrt((xx - vx) ** 2 + (yy - scy) ** 2)
    disc = np.clip((sr - d) / 3.0, 0, 1)
    sun = disc[..., None] * (np.array([1.0, 0.72, 0.42], np.float32)
                              + (np.array([1.0, 0.93, 0.72], np.float32)
                                 - np.array([1.0, 0.72, 0.42], np.float32))
                              * np.clip((scy + sr - yy) / (2 * sr), 0, 1)[..., None])
    gaps = 1.0
    for i in range(5):
        gy = scy + sr * (0.34 + i * 0.15)
        gaps *= 1.0 - 0.90 * np.clip(1 - np.abs(yy - gy) / (0.8 + i * 0.35), 0, 1)
    sun *= gaps[..., None]
    grad = grad * (1 - sun * 0.92) + sun * 255.0 * 0.98
    grad = grad + np.clip(1 - d / (sr * 3.2), 0, 1)[..., None] ** 2.6 \
        * np.array([58, 30, 10], np.float32)

    rng = np.random.default_rng(20000101)
    sx, sy = rng.random(190) * GW, rng.random(190) * hy * 0.86
    tw = 0.55 + 0.45 * np.sin(t * (1.1 + rng.random(190) * 2.4))
    stars = np.zeros((GH, GW), np.float32)
    for i in range(len(sx)):
        x0, y0 = int(sx[i]), int(sy[i])
        if 0 <= x0 < GW - 1 and 0 <= y0 < GH - 1:
            stars[y0, x0] = tw[i]
    stars = np.asarray(Image.fromarray((stars * 255).astype(np.uint8))
                        .filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255.0

    A = GH - hy
    dy = np.maximum(yy - hy, 1.0)
    sc = 1.0 / dy
    wx = (xx - vx) * sc * 0.42 - t * 0.10
    wvx = np.clip(1.15 / np.maximum(0.42 * sc, 1e-6), 0.026, 0.42)
    vlines = np.exp(-(np.abs(((wx + 0.5) % 1.0) - 0.5) / wvx) ** 2)
    zz = A / dy - t * 0.85
    wvz = np.clip(1.15 / np.maximum(A / np.maximum(zz * zz, 1e-6), 1e-6), 0.030, 0.42)
    hlines = np.exp(-(np.abs(((zz + 0.5) % 1.0) - 0.5) / wvz) ** 2)
    fade = F_EASE(np.clip((yy - hy) / (GH * 0.13), 0, 1)) * np.clip((GH - 1.5 - yy) / 5.0, 0, 1)
    depth = np.clip(1.0 - (yy - hy) / (GH * 2.4), 0.28, 1.0)
    grid = np.clip(hlines + vlines, 0, 1.5) * fade * below * depth

    gl = Image.fromarray((np.clip(grid, 0, 1) * 255).astype(np.uint8))
    gblur = np.asarray(gl.filter(ImageFilter.GaussianBlur(1.7)), np.float32) / 255.0
    gsharp = np.asarray(gl, np.float32) / 255.0
    out = grad
    hl = np.clip(1 - np.abs(yy - hy) / 1.3, 0, 1) * np.clip(1 - np.abs(xx - vx) / (GW * 0.85), 0, 1) ** 2
    out = out + hl[..., None] * np.array([44, 32, 17], np.float32)
    out = out + stars[..., None] * np.array([190, 200, 225], np.float32)
    out = out + (gblur * 0.14 + gsharp * 0.40)[..., None] * np.array([96, 198, 196], np.float32) * warm
    haze = np.clip(1 - np.abs(yy - hy) / (GH * 0.16), 0, 1) ** 1.8
    out = out * (1 - haze[..., None] * 0.55) + haze[..., None] * np.array([236, 158, 104], np.float32) * 0.55
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


_BLUEPRINT_CACHE: dict = {}


def blueprint_lines(g: Image.Image, key: str) -> Image.Image:
    """线稿层 = 压暗的原图 + 暖色边缘线。

    必须拿**未取景的整幅原图**来算,并与照片用同一个取景框裁剪。
    之前是拿「每帧已缩放好的全屏照片」算并按 shot id 缓存,于是线稿锁死在
    第一帧:镜头一推一摇,照片动了、线没动,画面就像抽搐,还会出现半透明
    的错位矩形。必须带一层暗底,否则整层近乎全黑,溶解过去就是一片死黑。
    缓存键用字符串:原图是每帧从 res() 拿的同一对象,但仍不依赖 id()。"""
    if key not in _BLUEPRINT_CACHE:
        s = g.convert("L").filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(0.6))
        a = np.asarray(s, np.float32)
        a = np.clip((a - 20) * 5.5, 0, 255) / 255.0
        a = np.clip((a - 12) * 3.2, 0, 1)
        # 1.55:线稿要真的"画"出来,1.15 时基本只读得到一张暗照片
        edges = np.clip(a[..., None] * np.array([255, 178, 104], np.float32) * 1.55, 0, 255)
        # 暗底 0.26/18:四档并排试过(_bp_tune.py -> output/_stills/_bp_variants.jpg),
        # 0.46 只剩暗照片、0.34 线稿刚冒头、0.18 尖塔整根沉进黑里。0.26 这档
        # 轮廓线清楚、天也还读得出,是几档里唯一平衡的。
        dim = np.asarray(g, np.float32) * 0.26 + 18.0
        _BLUEPRINT_CACHE[key] = Image.fromarray(
            np.clip(255.0 - (255.0 - dim) * (255.0 - edges) / 255.0, 0, 255).astype(np.uint8), "RGB")
    return _BLUEPRINT_CACHE[key]


# ==========================================================================
# 资产解析
# ==========================================================================
def _find(d, stem):
    hits = sorted(glob.glob(os.path.join(d, stem + ".*")))
    if not hits:
        raise FileNotFoundError(f"找不到素材 {stem} (目录 {d})")
    return hits[0]


def img_path(name):
    if name.startswith("g_"):
        return _find(DIR_GEN, name[2:])
    if name.startswith("u_"):
        return _find(DIR_USER, name[2:])
    return _find(DIR_GEN, name)


# ==========================================================================
# 镜头表
# --------------------------------------------------------------------------
# 三条规则:
#  1) 严格首尾相接。留空档会让 shot_at 落到别的镜头,负时间直接把网格
#     渲染成紫青噪块(旧版 51.0s 的故障)。改时间请只改 dur。
#  2) 转场一律 dissolve。原来 5 处 flash 闪白,读起来像换幻灯片,
#     而且段落之间没有衔接。段落交界处给更长的溶解。
#  3) 切点落在旁白的语义换气处,不是等分时间。
# ==========================================================================
SHOTS = [
    # ---------- 片头(无旁白,只有音乐) ----------
    dict(id="open", kind="grid", t=0.00, dur=1.60, trans=("cut", 0.0),
         text="open", grid_rate=1.00, grid_warm=1.00),

    # ---------- 壹 · 许下的承诺 ----------
    # 老楼:最"土"的那一面,先承认它当年不受待见
    dict(id="oldblock", kind="photo", img="u_035da7d108a16c9410888ca8954bc2d5",
         t=1.60, dur=4.43, trans=("dissolve", 0.90),
         focus=(0.46, 0.40), z=(1.03, 1.08), pan=(0.015, -0.015), rise=(-0.02, 0.015)),

    dict(id="v1", kind="video", vid="y2k_v1_saucer_crane", t=6.03, dur=5.17,
         trans=("dissolve", 0.70), z=(1.04, 1.10)),

    dict(id="spires", kind="photo", img="u_4b5ce1c3009844d13c550168d7dd488f",
         t=11.20, dur=4.75, trans=("dissolve", 0.70),
         focus=(0.50, 0.38), z=(1.02, 1.08), pan=(0.015, -0.02), rise=(0.03, -0.03),
         shake=0.5),

    # 屋顶:飞碟顶盖 + 收束天线
    dict(id="crown", kind="photo", img="u_60a4a593f01f982f13c033dd3d2ac3cc",
         t=15.95, dur=4.20, trans=("dissolve", 0.60),
         focus=(0.50, 0.26), z=(1.04, 1.11), pan=(0.0, 0.01), rise=(-0.03, 0.03)),

    # 曲线:圆角 / 退台 / 穹顶
    dict(id="v2", kind="video", vid="y2k_v2_dome_atrium", t=20.15, dur=3.16,
         trans=("dissolve", 0.60), z=(1.03, 1.08)),

    dict(id="strip1", kind="strip",
         imgs=["g_y2k_09_tile_curves", "g_y2k_03_saucer_crown", "g_y2k_02_steel_curve"],
         t=23.31, dur=3.46, trans=("dissolve", 0.55), cell_ar=3 / 4),

    dict(id="curve", kind="parallax", img="u_a4f6d5bcf0adcbf93474ed19a4e2f2cf",
         t=26.77, dur=2.94, trans=("dissolve", 0.75), focus=(0.52, 0.44)),

    # 夜里:招牌爬到楼顶
    dict(id="neon", kind="photo", img="g_y2k_07_neon_dusk", t=29.71, dur=3.72,
         trans=("dissolve", 0.60), focus=(0.50, 0.50), z=(1.02, 1.08),
         pan=(0.03, -0.03), rise=(0.02, -0.02)),

    dict(id="sign", kind="photo", img="u_d5174be29012c06750bda71a8c01184b",
         t=33.43, dur=2.36, trans=("dissolve", 0.85),
         focus=(0.50, 0.30), z=(1.02, 1.08), pan=(0.0, 0.01), rise=(-0.02, 0.02)),

    # ---------- 贰 · 零点(章节标题 @28.54,音乐切到 w2_hum) ----------
    # 一片空白的天空,先让情绪掉下去
    dict(id="sky", kind="photo", img="u_f9783e349fa61007390c9fe427ebd7b2",
         t=35.79, dur=3.95, trans=("dissolve", 1.00),
         focus=(0.46, 0.52), z=(1.02, 1.06), pan=(0.01, -0.01), rise=(0.03, -0.02)),

    # 屋顶天线阵列:那些"在等"的机器
    dict(id="dishes", kind="photo", img="g_y2k_06_rooftop_dishes", t=39.74, dur=5.18,
         trans=("dissolve", 0.70), focus=(0.50, 0.52), z=(1.03, 1.09),
         pan=(0.025, -0.025), rise=(0.015, -0.015)),

    # 零点:静止的编辑卡,像一张纪念照
    dict(id="cardSaucer", kind="card", card="card_saucer", t=44.92, dur=4.30,
         trans=("dissolve", 0.85), card_h=640, card_y=100),

    # 什么都没发生:同一张老楼,只是天亮了
    dict(id="oldblock2", kind="photo", img="u_035da7d108a16c9410888ca8954bc2d5",
         t=49.22, dur=4.30, trans=("dissolve", 1.10),
         focus=(0.46, 0.40), z=(1.06, 1.10), pan=(-0.015, 0.015), rise=(0.02, -0.02)),

    # ---------- 叁 · 没兑现(章节标题 @59.40,音乐切到 w3_guitar) ----------
    # 线稿:房子被还原成它自己的图纸,"昨天就能拿到的东西"
    dict(id="bp_spire", kind="blueprint", img="g_y2k_04_spire_upward", t=53.52, dur=5.87,
         trans=("dissolve", 0.70), focus=(0.50, 0.40), z=(1.02, 1.07)),

    dict(id="dome", kind="photo", img="g_y2k_01_dome_atrium", t=59.39, dur=3.22,
         trans=("dissolve", 0.70), focus=(0.50, 0.44), z=(1.02, 1.08),
         pan=(0.02, -0.025), rise=(0.02, -0.02)),

    # 忠实的:天桥,两栋楼用廊子连着
    dict(id="bridge", kind="parallax", img="g_y2k_08_skybridge", t=62.61, dur=5.18,
         trans=("dissolve", 0.75), focus=(0.50, 0.48)),

    # ---------- 肆 · 又回来了(章节标题 @71.09,音乐切到 w4_piano) ----------
    dict(id="steelblue", kind="blueprint", img="g_y2k_02_steel_curve", t=67.79, dur=4.32,
         trans=("dissolve", 0.70), focus=(0.50, 0.48), z=(1.03, 1.08)),

    dict(id="v3", kind="video", vid="y2k_v3_tower_rise", t=72.11, dur=4.52,
         trans=("dissolve", 0.65), z=(1.03, 1.09)),

    dict(id="gold", kind="photo", img="g_y2k_10_golden_complex", t=76.63, dur=2.91,
         trans=("dissolve", 0.60), focus=(0.50, 0.50), z=(1.02, 1.07),
         pan=(0.025, -0.025), rise=(0.015, -0.015)),

    dict(id="curve2", kind="photo", img="u_db0b02348723d249e56bf2c1d4d616cb",
         t=79.54, dur=2.60, trans=("dissolve", 0.60),
         focus=(0.50, 0.40), z=(1.03, 1.08), pan=(0.015, -0.015), rise=(0.025, -0.025)),

    dict(id="cardRound", kind="card", card="card_round", t=82.14, dur=3.00,
         trans=("dissolve", 0.80), card_h=640, card_y=100),

    # ---------- 片尾(无旁白,音乐收束) ----------
    dict(id="outro", kind="grid", t=85.14, dur=2.40, trans=("dissolve", 0.90),
         text="outro", grid_rate=0.30, grid_warm=1.18),
]


def _check_shots_contiguous():
    """镜头表必须严格首尾相接。

    留空档不是「多留 0.4 秒黑场」那么无害:shot_at 找不到容器就会返回
    最后一个镜头,于是片尾网格被反向外推、loc 变成负数,渲染出紫青色噪块
    (旧版成片 51.0s 的故障就是 50.80→51.20 这 0.40s 的空档造成的)。
    所以这里直接当成硬错误拦下来,而不是等到成片才发现。"""
    for i in range(1, len(SHOTS)):
        prev_end = SHOTS[i - 1]["t"] + SHOTS[i - 1]["dur"]
        d = SHOTS[i]["t"] - prev_end
        if abs(d) > 1e-6:
            raise AssertionError(
                f"镜头 #{i} {SHOTS[i]['id']} 与上一镜之间有 {d:+.3f}s 空档;"
                f"上一镜 {SHOTS[i-1]['id']} 结束于 {prev_end:.3f},本镜起于 {SHOTS[i]['t']:.3f}")
    end = SHOTS[-1]["t"] + SHOTS[-1]["dur"]
    if abs(end - DURATION) > 0.05:
        raise AssertionError(f"镜头表覆盖到 {end:.3f}s,与 DURATION={DURATION} 不符")


_check_shots_contiguous()


def shot_at(t: float):
    for i, s in enumerate(SHOTS):
        if s["t"] <= t < s["t"] + s["dur"]:
            return i, s
    return len(SHOTS) - 1, SHOTS[-1]


# ==========================================================================
# 字幕图层
# ==========================================================================
CHROME = [(0.00, (246, 251, 255)), (0.34, (196, 212, 232)),
          (0.47, (120, 138, 166)), (0.50, (232, 242, 252)),
          (0.68, (150, 168, 194)), (1.00, (240, 247, 255))]

_SCRIM: dict = {}


def scrim_layer(anchor="l") -> Image.Image:
    if anchor in _SCRIM:
        return _SCRIM[anchor]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u, v = xx / W, yy / H
    if anchor == "l":
        corner = np.clip(1.0 - u / 0.80, 0, 1) ** 1.45
    elif anchor == "r":
        corner = np.clip((u - 0.20) / 0.80, 0, 1) ** 1.45
    else:
        corner = np.clip(1.0 - np.abs(u - 0.5) / 0.46, 0, 1) ** 1.30
    low = np.clip((v - 0.40) / 0.60, 0, 1) ** 1.25
    a = np.clip(0.60 * corner * (0.30 + 0.70 * low) + 0.30 * low, 0, 0.80)
    col = np.array([15, 11, 20], np.float32)
    rgb = np.clip(a[..., None] * col * 3.2, 0, 255).astype(np.uint8)
    out = Image.merge("RGBA", (*[Image.fromarray(rgb[:, :, c], "L") for c in range(3)],
                               Image.fromarray((a * 255).astype(np.uint8), "L")))
    _SCRIM[anchor] = out
    return out


def build_text_layer(shot) -> Image.Image:
    """整屏标题卡(仅片头 / 片尾,这两处没有旁白,标题可以独占画面)。"""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    tag = shot.get("text")
    if tag not in ("open", "outro"):
        return layer
    layer.alpha_composite(scrim_layer("c"))
    if tag == "open":
        add_text(layer, "1999", font(FONT_DISPLAY, 236, "Bold Condensed"), anchor="c",
                 pos=(W / 2, 436), tracking=26.0, chrome=CHROME, outline=(10, 16, 40, 190),
                 outline_w=3, glow=(255, 190, 110), glow_radius=46, glow_alpha=165,
                 shadow=(6, 8, 0, 120))
        add_text(layer, "千禧年建筑", font(FONT_SONG, 112), anchor="c", pos=(W / 2, 742),
                 tracking=26.0, chrome=CHROME, outline=(10, 16, 40, 175), outline_w=3,
                 glow=(255, 176, 92), glow_radius=34, glow_alpha=140, shadow=(5, 6, 0, 130))
        add_text(layer, "MILLENNIUM ARCHITECTURE  ·  Y2K",
                 font(FONT_DISPLAY, 29, "SemiBold Condensed"), anchor="c",
                 pos=(W / 2, 892), tracking=13.0, fill=(214, 240, 240, 226),
                 glow=(70, 214, 206), glow_radius=18, glow_alpha=120)
    else:
        # 收尾把最后一句旁白变成定格标题,片子在同一个念头上落幕
        add_text(layer, "2026", font(FONT_DISPLAY, 156, "Bold Condensed"), anchor="c",
                 pos=(W / 2, 398), tracking=20.0, chrome=CHROME, outline=(10, 16, 40, 180),
                 outline_w=3, glow=(255, 190, 110), glow_radius=38, glow_alpha=150,
                 shadow=(5, 6, 0, 120))
        add_text(layer, "明天来了,却和现在一模一样", font(FONT_SONG, 82), anchor="c",
                 pos=(W / 2, 720), tracking=6.0, chrome=CHROME, outline=(10, 16, 40, 172),
                 outline_w=3, glow=(255, 176, 92), glow_radius=30, glow_alpha=140,
                 shadow=(4, 5, 0, 130))
        add_text(layer, "千禧年建筑  ·  一个时代对未来的想象", font(FONT_HEI, 35),
                 anchor="c", pos=(W / 2, 878), tracking=9.0, fill=(226, 242, 242, 230),
                 glow=(70, 214, 206), glow_radius=18, glow_alpha=110)
    return layer


# ==========================================================================
# 章节标题 + 跟随人声的解说字幕
# --------------------------------------------------------------------------
# 之前每镜头挂四层文字(kicker/标题/正文/点睛),和旁白互相打架。
# 现在拆成两条互不重叠的轨:章节铬金标题只在上部、只在结构拐点出现;
# 解说字幕在底部、逐句跟随人声。
# ==========================================================================
def _load_timeline():
    if not os.path.exists(TIMELINE):
        raise FileNotFoundError(
            f"缺少 {TIMELINE},先运行 build_timeline.py 生成时间轴")
    with open(TIMELINE, encoding="utf-8") as f:
        return json.load(f)


TL = _load_timeline()
SUB_LH = 70
SUB_SIZE = 50


def _subtitle_schedule():
    """把每段旁白按字数切成逐句的显示区间,铺满整段。"""
    sched = []
    for seg in TL["vo"]:
        lines = seg["subs"]
        w = np.array([max(1, len(s)) for s in lines], np.float64)
        t = w / w.sum() * seg["dur"]
        # 太短的句子兜个底,避免一闪而过
        t = np.maximum(t, 0.95)
        t = t / t.sum() * seg["dur"]
        t0, spans = seg["start"], []
        for i, d in enumerate(t):
            spans.append((round(t0, 3), round(t0 + d, 3), i))
            t0 += d
        sched.append((seg, spans))
    return sched


SUB_SCHED = _subtitle_schedule()

_SUB_BLOCK: dict = {}
_CHAP_BLOCK: dict = {}


def subtitle_block(key: str, line: str) -> Image.Image:
    """底部字幕块:整幅渐变压暗 + 居中一行字。整块缓存,逐帧只缩放 alpha。"""
    if key in _SUB_BLOCK:
        return _SUB_BLOCK[key]
    bh = SUB_LH + 150                      # 一行的高度 + 上下渐变余量
    layer = Image.new("RGBA", (W, bh), (0, 0, 0, 0))
    v = np.linspace(0, 1, bh, dtype=np.float32)
    # 压到 0.46 就够。之前 0.90 在画面下缘拉了一条实心黑带,把建筑挡掉了。
    a = np.clip((v - 0.10) / 0.46, 0, 1) ** 1.55 * 0.46      # 上缘渐入
    a = a * np.clip((1.0 - v) / 0.40, 0, 1) ** 1.10          # 下缘渐出,保住进度条
    # astype 是 C 风格截断,必须先 ×255;np.repeat 把 0-stride 广播视图物化成实数组
    a2 = np.repeat(a[:, None], W, axis=1) * 255.0
    rgb = np.clip(a2[..., None] / 255.0 * np.array([10, 7, 15], np.float32) * 3.0,
                  0, 255).astype(np.uint8)
    layer.alpha_composite(Image.merge(
        "RGBA", (*[Image.fromarray(rgb[:, :, c], "L") for c in range(3)],
                 Image.fromarray(a2.astype(np.uint8), "L"))))

    # 文字本身再压一层很淡的椭圆暗底:编辑卡是象牙白,光靠渐变压不住。
    # 淡到 86,只是把字的底子沉一点,不形成可见的块
    trk = 2.6
    segs = [(r, font(FONT_HEI, SUB_SIZE) if cjk
             else font(FONT_DISPLAY, SUB_SIZE, "SemiBold Condensed"))
            for r, cjk in split_runs(line)]
    tw, th, toff = _measure_segments(segs, trk)
    pw, ph = int(tw) + 150, SUB_LH + 44
    pill = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(pill).rounded_rectangle([8, 8, pw - 9, ph - 9], radius=ph // 2, fill=86)
    pill = pill.filter(ImageFilter.GaussianBlur(30))
    layer.paste(Image.new("RGBA", (pw, ph), (7, 6, 13, 255)),
                (int(W / 2 - pw / 2), int(108 - ph / 2)), pill)

    add_text(layer, line, font(FONT_HEI, SUB_SIZE), anchor="c",
             pos=(W / 2, 108), tracking=trk,
             latin_font=font(FONT_DISPLAY, SUB_SIZE, "SemiBold Condensed"),
             fill=P["cream"] + (255,), outline=(6, 5, 12, 225), outline_w=4,
             shadow=(2, 3, 0, 235),
             glow=(8, 6, 14), glow_radius=19, glow_alpha=225)
    _SUB_BLOCK[key] = layer
    return layer


def chapter_block(ch) -> Image.Image:
    """章节铬金标题:暗底横带 + 装饰线 + 中文 + 拉丁副题,居中偏上。"""
    key = ch["cn"]
    if key in _CHAP_BLOCK:
        return _CHAP_BLOCK[key]
    bh = 360
    layer = Image.new("RGBA", (W, bh), (0, 0, 0, 0))
    # 横向软带:中间最暗,上下渐隐。压到 0.40 —— 再重就成了压在画面上的黑条
    v = np.linspace(0, 1, bh, dtype=np.float32)
    a = np.clip(1.0 - np.abs(v - 0.50) / 0.50, 0, 1) ** 1.75 * 0.40
    a2 = np.repeat(a[:, None], W, axis=1) * 255.0
    rgb = np.clip(a2[..., None] / 255.0 * np.array([10, 8, 18], np.float32) * 3.2,
                  0, 255).astype(np.uint8)
    layer.alpha_composite(Image.merge(
        "RGBA", (*[Image.fromarray(rgb[:, :, c], "L") for c in range(3)],
                 Image.fromarray(a2.astype(np.uint8), "L"))))

    cy = bh // 2
    d = ImageDraw.Draw(layer)
    for yy, ln in ((cy - 100, 330), (cy + 108, 230)):
        for i in range(ln):
            f = 1.0 - abs(i - ln / 2) / (ln / 2)
            d.point((W // 2 - ln // 2 + i, yy), fill=(255, 176, 92, int(140 * f * f)))
    add_text(layer, ch["cn"], font(FONT_SONG, 82), anchor="c", pos=(W / 2, cy - 30),
             tracking=15.0, chrome=CHROME, outline=(8, 12, 28, 235), outline_w=4,
             shadow=(4, 5, 0, 200), glow=(255, 172, 88), glow_radius=34, glow_alpha=165)
    add_text(layer, ch["en"], font(FONT_DISPLAY, 28, "SemiBold Condensed"), anchor="c",
             pos=(W / 2, cy + 52), tracking=16.0, fill=(214, 244, 244, 240),
             shadow=(2, 3, 0, 215), glow=(8, 10, 20), glow_radius=16, glow_alpha=205)
    _CHAP_BLOCK[key] = layer
    return layer


def subtitle_at(t: float):
    """返回 (图层, 不透明度, 入场进度)。没人说话时返回 (None, 0, 0)。"""
    for seg, spans in SUB_SCHED:
        if not (seg["start"] <= t < seg["end"]):
            continue
        for a0, a1, i in spans:
            if a0 <= t < a1:
                fin = np.clip((t - a0) / 0.26, 0, 1)
                fout = np.clip((a1 - t) / 0.20, 0, 1)
                return (subtitle_block(f"{seg['id']}_{i}", seg["subs"][i]),
                        F_EASE(fin) * F_EASE(fout), fin)
    return None, 0.0, 0.0


def chapter_at(t: float):
    for ch in TL["chapters"]:
        loc = t - ch["at"]
        if 0 <= loc < ch["dur"]:
            fin = F_EASE(np.clip(loc / 0.55, 0, 1))
            fout = F_EASE(np.clip((ch["dur"] - loc) / 0.70, 0, 1))
            return chapter_block(ch), fin * fout, fin
    return None, 0.0, 0.0


def _paste_block(base: Image.Image, block, op: float, dy: int, y: int) -> Image.Image:
    """把整幅块按不透明度贴到画面指定高度(只缩放 alpha 通道,省 4 倍带宽)。
    base 是每帧新建的临时图,直接原地改写即可。"""
    if op <= 0.004 or block is None:
        return base
    a8 = block.split()[3]
    if dy:
        a8 = a8.transform(a8.size, Image.AFFINE, (1, 0, 0, 0, 1, -dy), resample=Image.BILINEAR)
    a8 = a8.point(lambda v: int(v * op))
    region = base.crop((0, y, W, y + block.height))
    region.paste(block.convert("RGB"), (0, 0), a8)
    base.paste(region, (0, y))
    return base



# ==========================================================================
# 页眉 / 进度条
# ==========================================================================
_FOOTER = None


def footer_base() -> Image.Image:
    global _FOOTER
    if _FOOTER is None:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        add_text(layer, "Y2K ARCHIVE", font(FONT_DISPLAY, 21, "SemiBold Condensed"),
                 anchor="lt", pos=(132, 96), tracking=8.0, fill=(255, 210, 158, 180),
                 shadow=(1, 2, 0, 190), glow=(10, 8, 16), glow_radius=12, glow_alpha=170)
        add_text(layer, "千禧年档案", font(FONT_HEI, 21), anchor="lt", pos=(132, 126),
                 tracking=5.0, fill=(230, 238, 248, 150), shadow=(1, 2, 0, 190),
                 glow=(10, 8, 16), glow_radius=11, glow_alpha=160)
        ImageDraw.Draw(layer).rectangle(
            [W - 132 - 196, H - 62, W - 132, H - 60], fill=(255, 255, 255, 46))
        _FOOTER = layer
    return _FOOTER


# ==========================================================================
# 视频帧缓存(优化:一次性预抽帧;legacy 逐帧调用 ffmpeg)
# ==========================================================================
def _ffmpeg_exe():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


_VID_CACHE: dict = {}


def vid_dir(name) -> str:
    d = os.path.join(CACHE, name)
    os.makedirs(d, exist_ok=True)
    return d


def ensure_video_cache(name: str) -> int:
    """把整段视频按 30fps 抽成 1600x900 的 JPEG 序列(只做一次)。"""
    if name in _VID_CACHE:
        return _VID_CACHE[name]
    src = _find(DIR_VID, name)
    d = vid_dir(name)
    frames = sorted(glob.glob(os.path.join(d, "f*.jpg")))
    if len(frames) < 30:
        for f in frames:
            os.remove(f)
        cmd = [_ffmpeg_exe(), "-y", "-v", "error", "-i", src, "-vf",
               f"fps={FPS},scale={VID_W}:{VID_H}:flags=bicubic",
               "-q:v", "3", os.path.join(d, "f%05d.jpg")]
        subprocess.run(cmd, check=True, capture_output=True)
        frames = sorted(glob.glob(os.path.join(d, "f*.jpg")))
    _VID_CACHE[name] = len(frames)
    return len(frames)


def get_video_frame(name: str, idx: int) -> Image.Image:
    n = ensure_video_cache(name)
    idx = min(max(idx, 0), n - 1)
    p = os.path.join(vid_dir(name), "f%05d.jpg" % (idx + 1))
    return Image.open(p).convert("RGB")


def get_video_frame_legacy(name: str, idx: int) -> Image.Image:
    """未优化路径:每帧单独起一个 ffmpeg 进程做精确 seek。"""
    src = _find(DIR_VID, name)
    ts = idx / FPS
    cmd = [_ffmpeg_exe(), "-v", "error", "-ss", "%.3f" % ts, "-i", src, "-frames:v", "1",
           "-vf", f"scale={VID_W}:{VID_H}:flags=bicubic", "-f", "image2pipe", "-vcodec", "mjpeg", "-"]
    out = subprocess.run(cmd, check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(out)).convert("RGB")


# ==========================================================================
# 素材缓存
# ==========================================================================
_RES: dict = {}


def res(kind: str, key: str):
    """把需要预处理的素材(调色底片 / 光晕 / 编辑卡)缓存起来。"""
    ck = (kind, key)
    if ck in _RES:
        return _RES[ck]
    if kind == "photo":
        src = Image.open(img_path(key)).convert("RGB")
        a = warm_grade(np.asarray(src, np.float32) / 255.0)
        g = Image.fromarray((a * 255).astype(np.uint8), "RGB")
        val = (g, make_halation(a))
    elif kind == "card":
        val = Image.open(_find(DIR_CARD, key)).convert("RGB")
    elif kind == "strip":
        items = []
        for k in key.split("|"):
            src = Image.open(img_path(k)).convert("RGB")
            a = warm_grade(np.asarray(src, np.float32) / 255.0)
            items.append(Image.fromarray((a * 255).astype(np.uint8), "RGB"))
        val = items
    _RES[ck] = val
    return val


def kb_box(sw, sh, focus, t01, z0, z1, pan0=0.0, pan1=0.0, rise0=0.0, rise1=0.0,
           target=None):
    """按 target 宽高比取景框。target 缺省是画面 16:9。
    传别的 target 时是「裁切」而不是「拉伸」——这正是三联画曾经变形的原因。"""
    target = target or (W / H)
    e = F_EASE(np.clip(t01, 0, 1))
    z = z0 + (z1 - z0) * e
    if sw / sh > target:
        vh, vw = sh, sh * target
    else:
        vw, vh = sw, sw / target
    vw, vh = vw / z, vh / z
    cx = (focus[0] + pan0 + (pan1 - pan0) * e) * sw
    cy = (focus[1] + rise0 + (rise1 - rise0) * e) * sh
    left = min(max(cx - vw / 2, 0), sw - vw)
    top = min(max(cy - vh / 2, 0), sh - vh)
    return (int(round(left)), int(round(top)),
            int(round(min(left + vw, sw))), int(round(min(top + vh, sh))))


def _shake(box, sw, sh, amp, tt):
    # 频率从 1.7/2.3 降到 0.9/1.2。之前那个速度在 3 秒的短镜里像在抖,
    # 不是手持感,是杂乱感。
    l, t, r, b = box
    dx = math.sin(tt * 0.9) * amp * 2.2
    dy = math.cos(tt * 1.2) * amp * 1.8
    l = int(min(max(l + dx, 0), sw - 1))
    t = int(min(max(t + dy, 0), sh - 1))
    return (l, t, int(min(max(r + dx, 0), sw)), int(min(max(b + dy, 0), sh)))


# ==========================================================================
# 各镜头的底片
# ==========================================================================
def base_grid(shot, t_abs):
    # 片头/片尾各用一套速度与暖度:片尾放慢、偏暖,像余温而不是重新开场
    rate = shot.get("grid_rate", 1.0)
    # 必须钳到 >=0:镜头表一旦有空档,shot_at 会落到别的镜头,
    # 负时间会让网格函数拿到垃圾值,渲染出紫青色噪块(成片 51.0s 的故障)
    loc = max(0.0, t_abs - shot["t"])
    return render_grid_bg(loc * rate, shot.get("grid_warm", 1.0)).resize((W, H), Image.LANCZOS)


def base_photo(shot, t_abs):
    g, hal = res("photo", shot["img"])
    loc = max(0.0, t_abs - shot["t"])
    t01 = np.clip(loc / shot["dur"], 0, 1)
    box = kb_box(g.width, g.height, shot["focus"], t01, shot["z"][0], shot["z"][1],
                 shot.get("pan", (0, 0))[0], shot.get("pan", (0, 0))[1],
                 shot.get("rise", (0, 0))[0], shot.get("rise", (0, 0))[1])
    if shot.get("shake"):
        box = _shake(box, g.width, g.height, shot["shake"], loc)
    return ImageChops.screen(g.crop(box).resize((W, H), Image.LANCZOS),
                             hal.crop(box).resize((W, H), Image.BILINEAR))


def base_video(shot, t_abs):
    loc = max(0.0, t_abs - shot["t"])
    n = ensure_video_cache(shot["vid"])
    idx = int(np.clip(loc * FPS, 0, n - 1))
    fr = (get_video_frame_legacy if not OPT["fast"] else get_video_frame)(shot["vid"], idx)
    a = warm_grade(np.asarray(fr, np.float32) / 255.0)
    # 生成的视频片段普遍偏青绿,再补一点暖调 + 提暗部,才接得住全片的复古暖调
    lum = _luma(a)[..., None]
    a = lum + (a - lum) * 0.92
    a = a * np.array([1.075, 1.005, 0.905], np.float32) + np.array([0.012, 0.004, 0.000], np.float32)
    a = np.clip(a, 0, 1)
    g = Image.fromarray((a * 255).astype(np.uint8), "RGB")
    hal = make_halation(a)
    t01 = np.clip(loc / shot["dur"], 0, 1)
    z = shot["z"][0] + (shot["z"][1] - shot["z"][0]) * F_EASE(t01)
    vw, vh = int(VID_W / z), int(VID_H / z)
    cx, cy = VID_W / 2, VID_H / 2
    box = (int(cx - vw / 2), int(cy - vh / 2), int(cx + vw / 2), int(cy + vh / 2))
    return ImageChops.screen(g.crop(box).resize((W, H), Image.LANCZOS),
                             hal.crop(box).resize((W, H), Image.BILINEAR))


def base_parallax(shot, t_abs):
    """双层差速:底层整幅压暗退后,上层取景窗更小、位移更快,产生真深度。"""
    g, _ = res("photo", shot["img"])
    loc = max(0.0, t_abs - shot["t"])
    e = F_EASE(np.clip(loc / shot["dur"], 0, 1))

    # 底层:只轻微放大,仍然是可辨认的建筑;压暗 + 降饱和,让上层跳出来
    vb = kb_box(g.width, g.height, shot["focus"], e, 1.10, 1.04)
    bg = g.crop(vb).resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(22))
    ba = np.asarray(bg, np.float32)
    bl = (ba[..., 0] * 0.299 + ba[..., 1] * 0.587 + ba[..., 2] * 0.114)[..., None]
    ba = bl + (ba - bl) * 0.55          # 降饱和
    ba *= 0.62                          # 压暗(留住场景信息,别糊成褐色空场)
    bg = Image.fromarray(np.clip(ba, 0, 255).astype(np.uint8), "RGB")

    # 上层:取景窗占 78% 画面。原来 66% 太小,读起来像一张贴在暗底的浮窗,
    # 和全片其它整幅摄影接不上。位移仍然明显快于底层,深度还在。
    zf = 1.26 - 0.14 * e
    vf = kb_box(g.width, g.height, shot["focus"], e, zf, zf, 0.035, -0.055, 0.02, -0.03)
    fw = int(W * 0.78), int(H * 0.78)
    fv = kb_box(g.width, g.height, shot["focus"], e, zf, zf, 0.035, -0.055, 0.02, -0.03)
    # 上层只取窗口大小的区域,再贴到画面中央偏移处
    sw, sh = int(g.width * 0.52), int(g.height * 0.52)
    sx = int(np.clip(fv[0] + (vf[2] - vf[0] - sw) / 2, 0, g.width - sw))
    sy = int(np.clip(fv[1] + (vf[3] - vf[1] - sh) / 2, 0, g.height - sh))
    fg_full = g.crop((sx, sy, sx + sw, sy + sh)).resize(fw, Image.LANCZOS)

    # 两层之间加一点暖色空气感
    fg_full = ImageChops.screen(fg_full, Image.new("RGB", fw, (14, 7, 0)))

    # 羽化遮罩,避免硬拼缝
    mask = Image.new("L", (W, H), 0)
    dx = int((e - 0.5) * 90)
    ImageDraw.Draw(mask).rectangle(
        [(W - fw[0]) // 2 + dx, (H - fw[1]) // 2 - 18 + int((1 - e) * 16),
         (W + fw[0]) // 2 + dx, (H + fw[1]) // 2 - 18 + int((1 - e) * 16)], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(130))

    out = Image.new("RGB", (W, H), (16, 12, 20))
    out.paste(bg, (0, 0))
    layer = Image.new("RGB", (W, H), (0, 0, 0))
    layer.paste(fg_full, ((W - fw[0]) // 2 + dx, (H - fw[1]) // 2 - 18 + int((1 - e) * 16)))
    return Image.composite(layer, out, mask)


def base_blueprint(shot, t_abs):
    """照片的填充逐渐退去,只剩线稿。

    线稿和照片必须用同一个取景框裁剪,否则镜头一动线稿就错位。
    扫过的高亮条去掉了 —— 那条横线在成片里像故障,不像设计。"""
    g, _ = res("photo", shot["img"])
    loc = max(0.0, t_abs - shot["t"])
    t01 = np.clip(loc / shot["dur"], 0, 1)
    box = kb_box(g.width, g.height, shot["focus"], t01, shot["z"][0], shot["z"][1],
                 shot.get("pan", (0, 0))[0], shot.get("pan", (0, 0))[1],
                 shot.get("rise", (0, 0))[0], shot.get("rise", (0, 0))[1])
    photo = g.crop(box).resize((W, H), Image.LANCZOS)
    line = blueprint_lines(g, shot["img"]).crop(box).resize((W, H), Image.LANCZOS)
    a = F_EASE(np.clip((t01 - 0.26) / 0.46, 0, 1))
    base = np.asarray(photo, np.float32) * (1 - a) + np.asarray(line, np.float32) * a
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")


def base_card(shot, t_abs):
    """编辑卡浮在压暗底图上。卡片本身保持 skill 要求的平整象牙面,不加颗粒。"""
    card = res("card", shot["card"])
    loc = max(0.0, t_abs - shot["t"])
    t01 = np.clip(loc / shot["dur"], 0, 1)
    # 背景:同一张卡的顶端照片放大 + 压暗 + 模糊
    cw, ch = card.size
    head = card.crop((0, 0, cw, int(ch * 0.58)))
    bg = head.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(34))
    bg = ImageChops.screen(bg, Image.new("RGB", (W, H), (10, 8, 16)))
    a = np.asarray(bg, np.float32)
    a *= (0.30 - 0.06 * math.sin(t01 * math.pi))
    bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB")

    # 卡片高度 ~88% 画面,居中,轻微上浮;card_y/card_h 可把它整体上移,
    # 把画面下三分之一让给解说字幕(有旁白时字幕不能被卡片压住)
    chh = int(shot.get("card_h", H * 0.88))
    cwid = int(chh * cw / ch)
    if cwid > int(W * 0.60):
        cwid = int(W * 0.60)
        chh = int(cwid * ch / cw)
    e = F_EASE(np.clip(t01 / 0.20, 0, 1))
    x = int((W - cwid) / 2)
    y = int(shot.get("card_y", (H - chh) / 2 - 10 * e))
    # 入场:轻微下压 + 淡入
    y += int((1 - e) * 34)
    card_r = card.resize((cwid, chh), Image.LANCZOS)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = Image.new("RGBA", (cwid, chh), (0, 0, 0, 150)).filter(ImageFilter.GaussianBlur(34))
    shadow.paste(sh, (x, y + 10), sh)
    bg = Image.alpha_composite(bg.convert("RGBA"), shadow)
    bg.paste(card_r, (x, y))
    out = bg.convert("RGB")
    if e < 1.0:
        out = Image.blend(Image.new("RGB", (W, H), (18, 14, 22)), out, 0.35 + 0.65 * e)
    return out


def base_strip(shot, t_abs):
    """三联画横向滑动,每格独立慢速漂移。

    每格按自己的目标比例**裁切**取景,再放进同比例的格子里 ——
    之前是把 16:9 的源图直接 resize 成 3:4,横向压扁了三分之一。"""
    imgs = res("strip", "|".join(shot["imgs"]))
    loc = max(0.0, t_abs - shot["t"])
    t01 = np.clip(loc / shot["dur"], 0, 1)
    ph = int(H * 0.80)
    ar = float(shot.get("cell_ar", 3 / 4))       # 单格宽高比
    pw = int(ph * ar)
    gap = int(ph * 0.055)
    y0 = (H - ph) // 2
    out = Image.new("RGB", (W, H), (14, 11, 20))
    total_w = pw * 3 + gap * 4
    if total_w > W - 80:                          # 放不下就整体缩,绝不裁内容
        k = (W - 80) / total_w
        pw, ph, gap = int(pw * k), int(ph * k), int(gap * k)
        ar = pw / ph
        total_w = pw * 3 + gap * 4
        y0 = (H - ph) // 2
    x_off = (W - total_w) // 2 + gap
    for i, im in enumerate(imgs):
        e = F_EASE(t01)
        z = 1.06 + 0.04 * math.sin((i * 0.7 + t01) * math.pi)
        box = kb_box(im.width, im.height, (0.5, 0.5), e, z, z,
                     0.02 * (i - 1), 0.02 * (i - 1), 0.01 * i, -0.01 * i, target=ar)
        cell = im.crop(box).resize((pw, ph), Image.LANCZOS)
        x = x_off + int(total_w * 0.12 * (1 - e)) + i * (pw + gap)
        out.paste(cell, (x, y0))
    d = ImageDraw.Draw(out)
    for i in range(3):
        cx = x_off + int(total_w * 0.12 * (1 - F_EASE(t01))) + i * (pw + gap)
        d.rectangle([cx - 2, y0 - 2, cx + pw + 2, y0 + ph + 2],
                    outline=(226, 220, 206), width=2)
    return out


BASE_FN = {
    "grid": base_grid, "photo": base_photo, "video": base_video,
    "parallax": base_parallax, "blueprint": base_blueprint,
    "card": base_card, "strip": base_strip,
}


# ==========================================================================
# 收尾:漏光 / 暗角 / 颗粒
# ==========================================================================
def light_leak(size, cx, cy, r, strength):
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - cx * w) / (r * w)) ** 2 + ((yy - cy * h) / (r * w)) ** 2)
    a = np.clip(1.0 - d, 0, 1) ** 2.4 * strength
    return Image.fromarray(np.clip(np.stack([a * 255, a * 150, a * 78], -1), 0, 255).astype(np.uint8))


def finish(img, t, frame_idx, rng, ca=0, scanline=False, grain=True):
    arr = np.asarray(img, np.int16)
    lx = 0.5 + 0.46 * math.sin(t * 0.19 + 0.7)
    ly = 0.42 + 0.30 * math.sin(t * 0.27 + 2.1)
    leak = light_leak((240, 135), lx, ly, 0.62, 0.22 + 0.08 * math.sin(t * 0.5))
    leak = leak.resize((W, H), Image.BILINEAR)
    arr = np.clip(arr + (np.asarray(leak, np.int16) - 26), 0, 255)

    if ca:
        out = arr.copy()
        out[:, :-ca, 0] = arr[:, ca:, 0]
        out[:, ca:, 2] = arr[:, :-ca, 2]
        arr = out

    arr = (arr * vignette_mask()[..., None]).astype(np.int16)
    if scanline:
        arr = (arr * scanline_pattern()[:, :, None]).astype(np.int16)

    if grain:
        lum = arr[..., 0] * 0.299 + arr[..., 1] * 0.587 + arr[..., 2] * 0.114
        k = (1.3 + 3.6 * (1.0 - lum / 255.0)).astype(np.int16)[..., None]
        if OPT["fast"]:
            gh, gw = H // 2, W // 2
            n = rng.integers(-127, 128, (gh, gw), dtype=np.int16)
            n = np.asarray(Image.fromarray((n + 128).astype(np.uint8), "L")
                           .resize((W, H), Image.BILINEAR), np.int16) - 128
        else:
            n = rng.integers(-127, 128, (H, W), dtype=np.int16)
        arr = arr + (n[..., None] * k) // 100

    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")


# ==========================================================================
# 单帧
# ==========================================================================
def render_frame(frame_idx: int) -> bytes:
    t = frame_idx / FPS
    i, shot = shot_at(t)
    base = BASE_FN[shot["kind"]](shot, t).convert("RGB")

    ttype, tdur = shot.get("trans", ("cut", 0.0))
    if tdur > 0 and t < shot["t"] + tdur and i > 0:
        prev = SHOTS[i - 1]
        a = F_EASE((t - shot["t"]) / tdur)
        pb = BASE_FN[prev["kind"]](prev, t).convert("RGB")
        if ttype in ("dissolve", "flash"):
            base = Image.blend(pb, base, min(1.0, a * 1.6) if ttype == "flash" else a)
        if ttype == "flash":
            p = (t - shot["t"]) / tdur
            f = math.sin(np.clip(p, 0, 1) * math.pi) ** 6 * 0.80
            if f > 0.004:
                base = Image.blend(base, Image.new("RGB", (W, H), (255, 250, 238)), f)

    # --- 整屏标题卡(仅片头 / 片尾)
    if shot.get("text") in ("open", "outro"):
        ck = "tl_" + shot["id"]
        if ck not in _RES:
            _RES[ck] = build_text_layer(shot)
        layer = _RES[ck]
        ttype, tdur = shot.get("trans", ("cut", 0.0))
        loc = t - shot["t"]
        fin = np.clip(loc / 0.42, 0, 1)
        fout = np.clip((shot["t"] + shot["dur"] - t) / 0.55, 0, 1)
        op = F_EASE(fin) * fout
        if op > 0.004:
            dy = int((1 - F_EASE(fin)) * 30)
            a8 = layer.split()[3]
            if dy:
                a8 = a8.transform(a8.size, Image.AFFINE, (1, 0, 0, 0, 1, -dy),
                                  resample=Image.BILINEAR)
            base = Image.composite(layer.convert("RGB"), base, a8.point(lambda v: int(v * op)))

    # --- 章节标题(画面上部,只在结构拐点出现)
    blk, op, fin = chapter_at(t)
    if blk is not None and op > 0.004:
        base = _paste_block(base, blk, op, int((1 - fin) * 22), 214)

    # --- 解说字幕(画面底部,逐句跟随人声)
    blk, op, fin = subtitle_at(t)
    if blk is not None and op > 0.004:
        base = _paste_block(base, blk, op, int((1 - fin) * 16), H - blk.height - 46)

    # --- 页眉 + 进度
    fl = footer_base().copy()
    prog = np.clip(t / DURATION, 0, 1)
    ImageDraw.Draw(fl).rectangle(
        [W - 132 - 196, H - 62, W - 132 - 196 + 196 * prog, H - 60],
        fill=P["amber"] + (215,))
    base = Image.alpha_composite(base.convert("RGBA"), fl).convert("RGB")

    rng = np.random.default_rng(20261004 + frame_idx * 7919)
    is_grid = shot["kind"] == "grid"
    # 编辑卡自身保持 skill 要求的平整象牙面,不加颗粒
    base = finish(base, t, frame_idx, rng, ca=1 if is_grid else 0,
                  scanline=is_grid, grain=(shot["kind"] != "card"))

    buf = io.BytesIO()
    base.save(buf, "JPEG", quality=93 if OPT["fast"] else 95, subsampling=0)
    return buf.getvalue()


# ==========================================================================
# 渲染 / 编码
# ==========================================================================
def mux_audio(src: str):
    """画面不变、只换音轨。改了混音后不必重跑 2600 帧渲染。"""
    if not os.path.isabs(src) and os.sep not in src:
        src = os.path.join(OUT_DIR, src)
    if not os.path.exists(src):
        raise FileNotFoundError(src)
    sp = os.path.join(OUT_DIR, "_mux_tmp.mp4")
    cmd = [
        _ffmpeg_exe(), "-y", "-loglevel", "error",
        "-i", src, "-i", MIXED,
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-color_range", "tv", "-colorspace", "bt709",
        "-movflags", "+faststart", sp,
    ]
    subprocess.run(cmd, check=True)
    final = os.path.join(OUT_DIR, FINAL_NAME)
    shutil.move(sp, final)
    print(f"已重混音轨:{final}\n大小:{os.path.getsize(final) / 1048576:.1f} MB")
    return final


def render(duration=DURATION, workers=None, audio=True):
    os.makedirs(OUT_DIR, exist_ok=True)
    shutil.rmtree(CACHE, ignore_errors=True)
    for v in ("y2k_v1_saucer_crane", "y2k_v2_dome_atrium", "y2k_v3_tower_rise"):
        t0 = time.time()
        ensure_video_cache(v)
        print(f"  预抽帧 {v}: {time.time() - t0:.1f}s")

    total = int(round(duration * FPS))
    tmp = os.path.join(OUT_DIR, "_render_tmp.mp4")
    cmd = [
        _ffmpeg_exe(), "-y", "-loglevel", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(FPS), "-i", "-",
    ]
    if audio:
        if not os.path.exists(MIXED):
            raise FileNotFoundError(f"缺少混音 {MIXED},先运行 mix_audio.py")
        cmd += ["-i", MIXED, "-map", "0:v:0", "-map", "1:a:0",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-shortest"]
    else:
        cmd += ["-an"]
    cmd += [
        "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "film",
        "-vf", "hqdn3d=1.6:1.2:4:3,scale=in_range=full:out_range=tv",
        "-pix_fmt", "yuv420p", "-color_range", "tv",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart", tmp,
    ]
    workers = workers or max(1, (os.cpu_count() or 4) - 2)
    mode = "优化后" if OPT["fast"] else "未优化(legacy)"
    print(f"{mode} | {workers} 进程 | 帧数 {total} | 时长 {duration:.1f}s | "
          f"音轨 {'开' if audio else '关'}")

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, bufsize=10 ** 7)
    t0 = time.time()
    done = 0
    with Pool(workers) as pool:
        for buf in pool.imap(render_frame, range(total), chunksize=6):
            proc.stdin.write(buf)
            done += 1
            if done % 150 == 0 or done == total:
                el = time.time() - t0
                print(f"  {done}/{total}  {el:6.1f}s  ETA {el / done * (total - done):5.1f}s", flush=True)
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg 退出码 {rc}")

    final = os.path.join(OUT_DIR, FINAL_NAME)
    if os.path.exists(final):
        os.remove(final)
    shutil.move(tmp, final)
    el = time.time() - t0
    print(f"\n完成:{final}\n大小:{os.path.getsize(final) / 1048576:.1f} MB | 渲染+编码 {el:.1f}s "
          f"({total / el:.1f} fps)")
    return final, el


# ==========================================================================
# 基准测试
# ==========================================================================
def bench(n=240, workers=None, label=""):
    total = int(round(DURATION * FPS))
    idxs = [int(round(i * (total - 1) / (n - 1))) for i in range(n)]
    workers = workers or max(1, (os.cpu_count() or 4) - 2)
    for v in ("y2k_v1_saucer_crane", "y2k_v2_dome_atrium", "y2k_v3_tower_rise"):
        ensure_video_cache(v)
    t0 = time.time()
    if workers == 1:
        for _ in idxs:
            render_frame(0)
    else:
        with Pool(workers) as pool:
            for _ in pool.imap(render_frame, idxs, chunksize=4):
                pass
    el = time.time() - t0
    # warm-up 帧不计入已包含在上面
    full = el / n * total
    print(f"{label:<34} {n} 帧 / {el:7.2f}s = {n / el:6.2f} fps | "
          f"全片({total} 帧)推算 {full:7.1f}s")
    return el, full


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", type=float, default=None)
    ap.add_argument("--workers", type=int, default=None)
    ap.add_argument("--legacy", action="store_true", help="关闭全部代码层优化")
    ap.add_argument("--bench", type=int, default=None, metavar="N")
    ap.add_argument("--no-audio", action="store_true", help="只出画面,不带音轨")
    ap.add_argument("--mux-only", nargs="?", const=FINAL_NAME, default=None,
                    metavar="SRC", help="画面不动,只把新混音换进已有成片")
    a = ap.parse_args()
    OPT["fast"] = not a.legacy

    if a.mux_only:
        mux_audio(a.mux_only)
        return

    if a.bench:
        print(f"=== 渲染耗时基准(均衡采样 {a.bench} 帧,{os.cpu_count()} 核)===\n")
        bench(a.bench, 1, "A 优化前 · 串行")
        print()
        bench(a.bench, max(1, (os.cpu_count() or 4) - 2), "B 仅多进程 · 未优化代码")
        OPT["fast"] = True
        print()
        bench(a.bench, max(1, (os.cpu_count() or 4) - 2), "C 多进程 + 代码优化")
        return

    dur = a.preview or DURATION
    print(f"分辨率 {W}x{H} @{FPS}fps | 时长 {dur:.1f}s | 镜头 {len(SHOTS)} 个")
    render(dur, a.workers, audio=not a.no_audio)


if __name__ == "__main__":
    main()
