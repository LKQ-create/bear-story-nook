# -*- coding: utf-8 -*-
"""小熊故事屋 · 预生成朗读音频

用法：python tools/gen-audio.py [--voice zh-CN-XiaoxiaoNeural] [--rate=-10%] [--only star,moon]

产出：
  assets/audio/<storyId>/p<N>.mp3   每个故事页一段整页朗读
  js/audio-data.js                  每页每句的起止时间轴（window.STORY_AUDIO）

为什么整页合成而不是逐句合成：整页一次合成语气更连贯自然，
逐句高亮靠服务端返回的 SentenceBoundary 时间戳映射到前端分句上。
"""
import argparse
import asyncio
import json
import os
import re
import subprocess
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORIES_JS = os.path.join(ROOT, "js", "stories.js")
OUT_AUDIO = os.path.join(ROOT, "assets", "audio")
OUT_DATA = os.path.join(ROOT, "js", "audio-data.js")

# 与 js/app.js 中 reader 的分句规则保持完全一致
# 句末的闭合引号 / 括号要跟在前一句后面，否则会被单独切成一句
SENT_RE = re.compile(r"[^。！？]+[。！？]*[”’」』）]*")


def load_stories():
    """stories.js 是 JS 对象字面量（非严格 JSON），交给 node 求值后取 JSON"""
    script = (
        "const fs=require('fs');"
        "const src=fs.readFileSync(process.argv[1],'utf8');"
        "const s=src.indexOf('const STORIES = ')+16;"
        "const e=src.indexOf('\\n];',s)+2;"
        "process.stdout.write(JSON.stringify(eval('('+src.slice(s,e)+')')));"
    )
    out = subprocess.check_output(["node", "-e", script, STORIES_JS])
    return json.loads(out.decode("utf-8"))


def split_sentences(text):
    return [s.strip() for s in (SENT_RE.findall(text) or [text]) if s.strip()]


async def synth(text, voice, rate, path):
    """整页合成，返回 [(start, end, text)]（单位秒）

    用 WordBoundary 而非 SentenceBoundary：服务端分句规则与前端不同
    （例如引号内的问号前端会拆句、服务端不会），逐词时间戳才能精确
    映射到前端分句上。
    """
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    audio = bytearray()
    bounds = []
    async for ch in com.stream():
        if ch["type"] == "audio":
            audio.extend(ch["data"])
        elif ch["type"] == "WordBoundary":
            s = ch["offset"] / 1e7
            bounds.append((s, s + ch["duration"] / 1e7, ch["text"]))
    if not audio:
        raise RuntimeError("no audio returned")
    with open(path, "wb") as f:
        f.write(bytes(audio))
    return bounds


def map_bounds(text, sentences, bounds):
    """把逐词时间戳映射到前端分句，得到每句 [start, end]"""
    # 每个词在原文中的字符区间（按出现顺序定位）
    pos = 0
    b_ranges = []
    for s, e, t in bounds:
        t = t.strip()
        if not t:
            continue
        i = text.find(t, pos)
        if i < 0:
            continue
        b_ranges.append((i, i + len(t), s, e))
        pos = i + len(t)

    pos = 0
    marks = []
    for sent in sentences:
        i = text.find(sent, pos)
        if i < 0:
            i = pos
        a, b = i, i + len(sent)
        pos = b
        hit = [r for r in b_ranges if r[1] > a and r[0] < b]
        if hit:
            start = min(r[2] for r in hit)
            end = max(r[3] for r in hit)
        else:
            start = end = None
        marks.append({"t": sent, "s": start, "e": end})

    # 兜底：极个别句子（纯标点等）没有词时间戳，用上一句的结束时间补齐
    missing = [i for i, m in enumerate(marks) if m["s"] is None]
    if missing:
        last = 0.0
        for m in marks:
            if m["s"] is None:
                m["s"] = m["e"] = last
            else:
                last = m["e"]
    return marks, missing


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="zh-CN-XiaoxiaoNeural")
    ap.add_argument("--rate", default="-10%")
    ap.add_argument("--only", default="")
    args = ap.parse_args()

    stories = load_stories()
    only = [x for x in args.only.split(",") if x]
    if only:
        stories = [s for s in stories if s["id"] in only]

    data = {}
    if os.path.exists(OUT_DATA):
        try:
            txt = open(OUT_DATA, encoding="utf-8").read()
            txt = txt[txt.index("{"): txt.rindex("}") + 1]
            data = json.loads(txt)
        except Exception:
            data = {}

    for st in stories:
        sid = st["id"]
        d = os.path.join(OUT_AUDIO, sid)
        os.makedirs(d, exist_ok=True)
        pages = []
        for i, text in enumerate(st["pages"]):
            path = os.path.join(d, "p%d.mp3" % (i + 1))
            sents = split_sentences(text)
            bounds = await synth(text, args.voice, args.rate, path)
            marks, missing = map_bounds(text, sents, bounds)
            pages.append([{"s": round(m["s"], 3), "e": round(m["e"], 3)} for m in marks])
            size = os.path.getsize(path)
            print("%-9s p%d  %5.1fKB  %d句  词%d  %s" % (
                sid, i + 1, size / 1024, len(sents), len(bounds),
                "OK" if not missing else "缺失句 %s" % missing))
        data[sid] = {"voice": args.voice, "rate": args.rate, "pages": pages}

    with open(OUT_DATA, "w", encoding="utf-8") as f:
        f.write("/* 小熊故事屋 · 朗读音频时间轴（由 tools/gen-audio.py 生成，勿手改） */\n")
        f.write("window.STORY_AUDIO = ")
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    print("\n写入", os.path.relpath(OUT_DATA, ROOT))


if __name__ == "__main__":
    asyncio.run(main())
