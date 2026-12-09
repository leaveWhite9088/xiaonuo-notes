# -*- coding: utf-8 -*-
"""构建最终版时间轴:裁掉各段首尾余音、决定段间呼吸、输出 timeline.json。

渲染脚本与混音脚本共用这一份时间轴,避免手算漂移。
"""
import json
import subprocess
from pathlib import Path

import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
VO = ROOT / "resources" / "音频素材" / "人声"
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100

PAD_HEAD = 0.07        # 保留的字头余音
PAD_TAIL = 0.10        # 保留的字尾收声

HEAD = 1.60            # 片头留白,只有音乐和画面
TAIL = 2.40            # 片尾收束

# 段与段之间的呼吸。几处特意留长气,是叙事的换气点:
#   m05→m06 句子转折   0.44
#   m09→m10 同一口气   0.14
#   m10→m11 落空之后的空白 0.58
#   m14→m15 收尾前沉一下 0.38
GAPS = [0.20, 0.20, 0.18, 0.24, 0.44, 0.22, 0.22, 0.30, 0.14, 0.58, 0.26, 0.24, 0.26, 0.38]

# 解说词 15 段。写法上刻意避开了阿拉伯数字 —— TTS 会把「1999」念成
# 一千九百九十九年,必须写成「一九九九年」才读得对。
VO_TEXT = {
    "m01": "一九九九年的中国，有一批楼，许下了关于明天的承诺。",
    "m02": "可那时没人知道两千年长什么样，只有马上买得到的东西。",
    "m03": "于是想象被盖到了屋顶：飞碟顶盖，收束成一根针的天线。",
    "m04": "直线太像临时方案，于是整栋楼都在拐弯：圆角、退台、穹顶，还有不锈钢的圆弧。",
    "m05": "夜里灯一亮，招牌爬到楼顶，比楼还高，替整座城市相信明天。",
    "m06": "可一九九九年的最后一天，所有人等的其实是另一件事。",
    "m07": "很多电脑只存年份后两位，九九年会变成零零，机器以为时间倒回一百年。",
    "m08": "所以卡刷不出来，病历会乱，电也可能停。世界会在午夜停住。",
    "m09": "那一年的最后一分钟，全世界都盯着屏幕上那个数字。",
    "m10": "两千年一月一日，零点。什么也没有发生。",
    "m11": "机器撑住了。世界没有停，只是和前一天接着走。",
    "m12": "那些楼兑现了吗？没有。许诺明天，用的却是昨天买得到的东西。",
    "m13": "可也正因为这样，它们最诚实：别的建筑从不许诺，只有它们认真相信过。",
    "m14": "所以圆角和不锈钢又回来了。不是怀旧成瘾，是我们又需要一个关于未来的形状。",
    "m15": "一九九九年，全世界都怕明天不来。今天我们怕的是，明天来了，却和现在一模一样。",
}
VO_SUBS = {
    "m01": ["一九九九年的中国，有一批楼，", "许下了关于明天的承诺。"],
    "m02": ["可那时没人知道两千年长什么样，", "只有马上买得到的东西。"],
    "m03": ["于是想象被盖到了屋顶：", "飞碟顶盖，收束成一根针的天线。"],
    "m04": ["直线太像临时方案，于是整栋楼都在拐弯：", "圆角、退台、穹顶，还有不锈钢的圆弧。"],
    "m05": ["夜里灯一亮，招牌爬到楼顶，比楼还高，", "替整座城市相信明天。"],
    "m06": ["可一九九九年的最后一天，", "所有人等的其实是另一件事。"],
    "m07": ["很多电脑只存年份后两位，", "九九年会变成零零，", "机器以为时间倒回一百年。"],
    "m08": ["所以卡刷不出来，病历会乱，电也可能停。", "世界会在午夜停住。"],
    "m09": ["那一年的最后一分钟，", "全世界都盯着屏幕上那个数字。"],
    "m10": ["两千年一月一日，零点。", "什么也没有发生。"],
    "m11": ["机器撑住了。", "世界没有停，只是和前一天接着走。"],
    "m12": ["那些楼兑现了吗？没有。", "许诺明天，用的却是昨天买得到的东西。"],
    "m13": ["可也正因为这样，它们最诚实：", "别的建筑从不许诺，只有它们认真相信过。"],
    "m14": ["所以圆角和不锈钢又回来了。", "不是怀旧成瘾，", "是我们又需要一个关于未来的形状。"],
    "m15": ["一九九九年，全世界都怕明天不来。", "今天我们怕的是，", "明天来了，却和现在一模一样。"],
}

# 章节标题落在故事的拐点上,不与旁白抢信息
CHAPTER_DEF = [
    dict(dur=3.2, cn="壹 · 许下的承诺", en="A PROMISE MADE"),
    dict(dur=3.2, cn="贰 · 零点", en="MIDNIGHT"),
    dict(dur=3.2, cn="叁 · 没兑现", en="NEVER DELIVERED"),
    dict(dur=3.2, cn="肆 · 又回来了", en="BACK AGAIN"),
]
# 各自锚定的旁白段
CH_ANCHOR = ["m01", "m06", "m12", "m14"]
CH_LEAD = [0.0, -0.30, -0.25, -0.25]


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        [FF, "-v", "quiet", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def voiced_bounds(x: np.ndarray, thresh_db=-42.0, win_ms=20, pad_ms=70):
    win = int(SR * win_ms / 1000)
    n = len(x) // win
    fr = x[: n * win].reshape(n, win)
    rms = np.sqrt((fr.astype(np.float64) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms / (rms.max() + 1e-12))
    voiced = np.where(db > thresh_db)[0]
    if len(voiced) == 0:
        return 0.0, len(x) / SR
    pad = int(pad_ms / win_ms)
    s = max(0, (voiced[0] - pad) * win)
    e = min(len(x), (voiced[-1] + 1 + pad) * win)
    return s / SR, e / SR


def main():
    keys = [f"m{i:02d}" for i in range(1, 16)]
    assert len(GAPS) == len(keys) - 1

    rows, t = [], HEAD
    for i, k in enumerate(keys):
        p = VO / f"{k}.mp3"
        x = decode(p)
        s, e = voiced_bounds(x)
        s_keep = max(0.0, s - PAD_HEAD)
        e_keep = min(len(x) / SR, e + PAD_TAIL)
        dur = e_keep - s_keep
        rows.append(dict(id=k, file=str(p.relative_to(ROOT)).replace("\\", "/"),
                         start=round(t, 3), dur=round(dur, 3), end=round(t + dur, 3),
                         text=VO_TEXT[k], subs=VO_SUBS[k],
                         raw_total=round(len(x) / SR, 3)))
        print(f"{k}  {t:6.2f} -> {t+dur:6.2f}  ({dur:5.2f}s / 原始 {len(x)/SR:5.2f}s)  {VO_SUBS[k][0][:18]}")
        t += dur
        if i < len(GAPS):
            t += GAPS[i]
    total = round(t + TAIL, 3)

    by_id = {r["id"]: r for r in rows}
    chapters = []
    for d, key, lead in zip(CHAPTER_DEF, CH_ANCHOR, CH_LEAD):
        c = dict(dur=d["dur"], cn=d["cn"], en=d["en"],
                 at=round(by_id[key]["start"] + lead, 3))
        chapters.append(c)
        print(f"章节 {c['cn']:<14} @{c['at']:6.2f}")

    tl = dict(
        duration=total, head=HEAD, tail=TAIL, sr=SR, fps=30,
        vo=rows, chapters=chapters,
        music=[
            # 整片只用一条。原来是四条接力（0 / 27.8 / 54.0 / 70.5s），
            # 每换一次都是一个调子的起点，87 秒里换四次，铺底听上去一直在
            # "起"、没有一段是稳的。收尾那条 w4_piano 单独铺满全片。
            #
            # w4_piano 素材只有 25.8s，mix_audio.loop_to 会无缝续接，
            # 所以这里是 0 → 片尾一条到底，中途没有任何换曲点。
            #
            # 注意：目录里还有一套 m1~m5（「终版配乐」文件夹），其中
            # m4_wide 有 413s、不要循环就能铺满。**但那是上一版被否掉的素材**——
            # README 记着「四首全是 cinematic swell / lush warm strings，
            # 太恢宏」，这一版才换成音乐盒/毡音钢琴/尼龙吉他。
            # 用 m4_wide 等于把那个否决决定推翻，所以没有采用。
            dict(key="w4_piano", file="resources/音频素材/配乐/w4_piano.mp3",
                 start=0.0, gain=1.0),
        ],
    )
    out = ROOT / "output" / "timeline.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(tl, ensure_ascii=False, indent=2), encoding="utf-8")

    core = sum(r["dur"] for r in rows)
    print(f"\n核心语音 {core:.2f}s | 换气 {sum(GAPS):.2f}s | 头 {HEAD} + 尾 {TAIL}")
    print(f"成片总时长 {total:.2f}s  ({int(total * 30)} 帧 @30fps)")
    if not (60.0 <= total <= 90.0):
        print(f"!! 超出 60-90 区间,超出 {total - 90:.2f}s —— 需要提速或删词")
        raise SystemExit(1)


if __name__ == "__main__":
    main()
