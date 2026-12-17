#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""페이지 경량화(2026-12-17): 자료를 처음 화면에 필요한 몫과 화면을 열 때 받는 몫으로 나눈다.

  data/e-core.json   처음 화면(지구본·세계 정세·정세 브리핑)에 필요한 몫. eurasia.json의 가벼운 부분
  data/e-deep.json   '전략과 전개' 사안의 무거운 부분(이론·선례·결정권자·출처·의회 …)
  data/e-tabs.json   특집(features)과 전망 검토(fc_reviews)
  data/e-ideas.json  세계 질서(grand)·역사와 사상(thinkers·history·philosophy)·출구(exits)
  data/c/{ISO}.json  나라별 상세(정세·최근 동향·출처·대전략 …): 나라 화면을 열 때만 받는다

  같은 모양으로 en/data 아래에도 만든다. 각 파일에는 그 판의 빌드 표시(meta clisa-build)를 _b로 넣고,
  app.js는 화면의 빌드 표시와 다르면 나뉜 파일을 쓰지 않고 eurasia.json 한 파일로 돌아간다.
  (자료를 고친 뒤 이 스크립트를 돌리지 않으면 화면은 느려질 뿐 틀리지 않는다.)

  덧붙여 만드는 것:
    data/door.json         첫 화면 '정문'(door.js)이 쓰는 app/app.json의 작은 부분
    data/world-globe.json  지구본용 지도(같은 모양, 점을 줄이고 좌표 정밀도를 낮춤)

  쓰기: python3 tools/split_data.py
"""
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 처음 화면에서 쓰지 않는 몫(화면을 열 때 받는다)
PART_DEEP = "deep"      # 전략과 전개 사안의 무거운 부분
PART_TABS = "tabs"      # 특집·전망 검토
PART_IDEAS = "ideas"    # 세계 질서·역사와 사상·출구
PARTS = {
    PART_TABS: ["features", "fc_reviews"],
    PART_IDEAS: ["thinkers", "grand", "exits", "philosophy", "history"],
}
# 코어에 남기는 사안(strategies) 항목: 지구본 색, 브리핑 띠·국민의 삶, 사안 단추에 쓰는 것
SLIM_STRAT = ["id", "title", "subject", "recipient", "fp", "map", "asof", "status",
              "hs7", "brief", "wellbeing", "predictions", "verdict", "actors", "rank2"]
# 나라 화면에서만 쓰는 나라 항목
COUNTRY_DETAIL = ["recent", "sources", "situation", "hist", "gs", "intent", "uncertain",
                  "watch", "drivers", "links", "capital", "alliances_note"]


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def dump(p, obj, compact=True):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        if compact:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
        else:
            json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write("\n")


def build_tag(html_path):
    """index.html의 <meta name="clisa-build" content="..."> 값"""
    try:
        with open(html_path, encoding="utf-8") as f:
            h = f.read()
    except OSError:
        return ""
    m = re.search(r'<meta\s+name="clisa-build"\s+content="([^"]+)"', h)
    return m.group(1) if m else ""


def split_tree(data_dir, build):
    src = os.path.join(data_dir, "eurasia.json")
    d = load(src)
    if not build:
        print("  ! %s: 빌드 표시를 찾지 못했습니다. 나뉜 파일을 만들지 않습니다." % src)
        return

    picked = set(sum(PARTS.values(), []))
    core = {k: v for k, v in d.items() if k not in picked and k != "strategies"}
    parts = {name: {k: d[k] for k in keys if k in d} for name, keys in PARTS.items()}

    # 사안: 단추·브리핑·지구본에 쓰는 항목은 코어에, 나머지는 deep에
    strat = d.get("strategies") or []
    core["strategies"] = [{k: v for k, v in c.items() if k in SLIM_STRAT} for c in strat]
    parts[PART_DEEP] = {"strategies": [dict({"id": c.get("id")}, **{k: v for k, v in c.items() if k not in SLIM_STRAT}) for c in strat]}
    # 홈 브리핑의 '그래프 변경' 단추: 사안별 확률 조정 날짜만 따로 (사안 전문을 받기 전에도 보이게)
    core["_hs7d"] = {c["id"]: sorted({x.get("d") for x in ((c.get("hs7") or {}).get("changes") or []) if x.get("d")})
                     for c in strat if c.get("id")}

    # 나라: 화면에 바로 쓰는 항목만 코어에, 나머지는 나라별 파일로
    countries = {}
    cdir = os.path.join(data_dir, "c")
    for iso, c in (d.get("countries") or {}).items():
        light = {k: v for k, v in c.items() if k not in COUNTRY_DETAIL}
        det = {k: v for k, v in c.items() if k in COUNTRY_DETAIL}
        if "situation" in c:
            light["pg"] = 1                       # 나라 쪽(/country/{ISO}/)이 있는 나라
            light["sx"] = str(c["situation"])[:140]   # 검색에 쓰는 첫머리
        countries[iso] = light
        if det:
            dump(os.path.join(cdir, iso + ".json"), {"_b": build, "x": det})
    core["countries"] = countries

    core["_b"] = build
    core["_part"] = "core"
    dump(os.path.join(data_dir, "e-core.json"), core)
    for name, obj in parts.items():
        obj["_b"] = build
        obj["_part"] = name
        dump(os.path.join(data_dir, "e-%s.json" % name), obj)

    print("  core %7d B  deep %7d B  tabs %7d B  ideas %7d B  나라 %d개"
          % (os.path.getsize(os.path.join(data_dir, "e-core.json")),
             os.path.getsize(os.path.join(data_dir, "e-deep.json")),
             os.path.getsize(os.path.join(data_dir, "e-tabs.json")),
             os.path.getsize(os.path.join(data_dir, "e-ideas.json")), len(os.listdir(cdir))))


def split_door(app_json, out, build):
    """door.js가 쓰는 몫만: 사안 목록, 사안별 한 줄, 전망→사안 표"""
    if not os.path.exists(app_json):
        print("  ! %s 없음" % app_json)
        return
    a = load(app_json)
    boards = {}
    for k, v in (a.get("boards") or {}).items():
        cur = (v or {}).get("cur") or {}
        boards[k] = {"cur": {"short": cur.get("short", ""), "ok": cur.get("ok", False),
                             "asof": cur.get("asof", "")}}
    out_obj = {"_b": build, "apps": a.get("apps") or [], "boards": boards,
               "rule": {"fcases": ((a.get("rule") or {}).get("fcases") or {})}}
    dump(out, out_obj)
    print("  door %s → %d B" % (out, os.path.getsize(out)))


def dp(pts, tol):
    """Douglas–Peucker: 점을 줄이되 모양에서 tol(도) 이상 벗어나지 않게"""
    n = len(pts)
    if n < 3:
        return pts
    keep = [False] * n
    keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        ax, ay = pts[i]
        bx, by = pts[j]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy)
        best, bi = -1.0, -1
        for k in range(i + 1, j):
            px, py = pts[k]
            if norm == 0:
                dist = math.hypot(px - ax, py - ay)
            else:
                dist = abs(dy * px - dx * py + dx * ay - dy * ax) / norm
            if dist > best:
                best, bi = dist, k
        if best > tol:
            keep[bi] = True
            stack.append((i, bi))
            stack.append((bi, j))
    return [p for p, k in zip(pts, keep) if k]


def globe_map(src, out, tol=0.02, step=0.009):
    """지구본용 지도: 같은 구성(국가·육지), 점 수를 줄이고 좌표를 0.009°(약 1km) 눈금으로"""
    j = load(src)
    sc, tr = j["transform"]["scale"], j["transform"]["translate"]
    sy = step * 0.4821
    arcs = []
    for arc in j["arcs"]:
        x = y = 0
        pts = []
        for px, py in arc:
            x += px
            y += py
            pts.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        pts = dp(pts, tol)
        ex = ey = 0
        enc = []
        for lon, lat in pts:
            X = int(round((lon - tr[0]) / step))
            Y = int(round((lat - tr[1]) / sy))
            enc.append([X - ex, Y - ey])
            ex, ey = X, Y
        arcs.append(enc)
    out_j = {k: v for k, v in j.items() if k != "arcs"}
    out_j["transform"] = {"scale": [step, sy], "translate": tr}
    out_j["arcs"] = arcs
    dump(out, out_j)
    print("  지도 %s → %d B (점 %d)" % (out, os.path.getsize(out), sum(len(a) for a in arcs)))


def main():
    print("clisa-geo 자료 나누기")
    for data_dir, html in (("data", "index.html"), ("en/data", "en/index.html")):
        data_dir = os.path.join(ROOT, data_dir)
        build = build_tag(os.path.join(ROOT, html))
        print(" %s (빌드 %s)" % (data_dir, build or "-"))
        split_tree(data_dir, build)
    split_door(os.path.join(ROOT, "app/app.json"), os.path.join(ROOT, "data/door.json"), build_tag(os.path.join(ROOT, "index.html")))
    split_door(os.path.join(ROOT, "en/app/app.json"), os.path.join(ROOT, "en/data/door.json"), build_tag(os.path.join(ROOT, "en/index.html")))
    globe_map(os.path.join(ROOT, "data/world-50m.json"), os.path.join(ROOT, "data/world-globe.json"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
