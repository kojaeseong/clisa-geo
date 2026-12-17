#!/usr/bin/env python3
"""clisa.ai 사이트맵 생성기 (2026-12-17).

왜 이 파일이 있나
----------------
2026-12-17 실측: 사이트맵 두 개(`/sitemap.xml` 301 + `/en/sitemap.xml` 300 = 601)를
제출했지만 3주째 색인은 7개, 미색인 641개였고 크롤링 예산이 바닥났다(3개월 크롤 1,972회 중
HTML 13%). 주소가 너무 많고 그 절반이 `/en/` 1:1 미러라서, 사이트맵을 '인덱스 + 하위 2개'로
나누고 제출 주소를 601 -> 약 320으로 줄인다.

원칙
----
* 페이지를 지우지 않는다. noindex도 걸지 않는다. **사이트맵에서 빼기만 한다.**
  (뺀 주소도 사이트 안 링크로는 그대로 살아 있고, hreflang 상호 참조도 건드리지 않는다.)
* 추측으로 목록을 손으로 적지 않는다. 저장소에 커밋된 `index.html`을 훑어 기계적으로 고른다.
  그래서 브리프가 하루 늘면 이 스크립트를 다시 돌리기만 하면 된다.

거르는 기준 (코드가 그대로 판단 근거)
------------------------------------
1. 색인 대상이 아닌 페이지는 뺀다.
   - canonical이 자기 주소가 아닌 페이지(다른 주소로 정리된 옛 경로·리다이렉트 안내)
   - `<meta name="robots" content="noindex...">`가 붙은 페이지
2. 한국어(정본) 트리는 고유 콘텐츠를 모두 남긴다. 단 날짜별 브리프는 **최근 30편만**
   남긴다(그 이전 편은 `/brief/` 허브에서 계속 링크된다). 매일 한 편씩 늘어나는 주소가
   사이트맵을 계속 부풀리는 것을 막는 것이 목적이다.
3. 영문 트리는 **영어 독자에게 따로 값이 있는 페이지만** 남긴다(아래 EN_KEEP 참고).
   한국어와 1:1로 찍어내는 미러(브리프·예측·아카데미·파워·다이제스트)와 유틸리티는 뺀다.
4. `/case/chips/`처럼 콘텐츠를 내리고 안내 문구만 남은 주소는 뺀다(RETIRED).

lastmod
-------
* 주소에 날짜가 박힌 글(브리프·다이제스트·피처)은 그 날짜.
* 그 밖의 페이지는 `tools/sitemap_lastmod.json`에 적힌 날짜를 이어받고, 그 페이지를 실제로
  고친 커밋(같은 커밋에서 바뀐 파일이 30개 이하)이 더 최근이면 그 날짜로 올린다.
  400개 파일을 한꺼번에 고치는 템플릿·경량화 커밋은 페이지 내용 변경이 아니므로 lastmod를
  건드리지 않는다(전 페이지 lastmod가 늘 '오늘'이 되면 구글이 lastmod를 무시한다).
* 인덱스 파일(`sitemap.xml`)의 lastmod는 각 하위 사이트맵의 최댓값이다.

쓰는 법
-------
    python3 tools/build_sitemap.py          # 생성만
    python3 tools/build_sitemap.py --check  # 현재 파일과 다른지만 확인(다르면 종료코드 1)

생성 파일: sitemap.xml(인덱스) / sitemap-ko.xml / en/sitemap.xml
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://clisa.ai/"
SNAPSHOT = os.path.join(ROOT, "tools", "sitemap_lastmod.json")

# 영문 트리에서 남길 주소. (접두사, 이유)
EN_KEEP = [
    ("en/index.html", "영문 홈"),
    ("en/method/", "계산·검증 방법 안내"),
    ("en/ideas/", "아이디어·쟁점 정리"),
    ("en/outlook/", "전망 요약"),
    ("en/grand/", "대전략 지도"),
    ("en/life/", "생활 영향"),
    ("en/heatmap/", "열지도"),
    ("en/feature/", "장문 피처(브라우저 없이도 읽히는 본문이 중앙 14,000자)"),
    ("en/case/", "사안 분석(허브 + 한국·대만·우크라이나·이란·폴란드)"),
    ("en/country/", "국가별 분석 34개(읽히는 본문이 중앙 3,078자)"),
    ("en/region/", "권역 분석 4개"),
]
# 영문 트리에서 빼는 주소와 이유 — 한국어 정본이 있고, 영문은 같은 틀을 언어만 바꿔 찍은 미러다.
EN_DROP = [
    ("en/brief/", "브리프 1:1 미러(70): 날짜별 중복이라 크롤 예산만 나눠 먹는다"),
    ("en/forecast/", "예측 1:1 미러(83): 시나리오 템플릿 84개"),
    ("en/academy/", "아카데미 1:1 미러(44): JS로만 그려져 크롤러가 읽는 본문이 없다"),
    ("en/power/", "인물·군사 1:1 미러(23): JS 전용 화면"),
    ("en/digest/", "주간 다이제스트 1:1 미러(11)"),
    ("en/play/", "체험형 화면(3)"),
    ("en/game/", "게임 트리: game/sitemap.xml에서 따로 관리"),
    ("en/start/", "유틸리티(사이트 안 링크로 충분)"),
    ("en/subscribe/", "유틸리티"),
    ("en/privacy/", "유틸리티"),
    ("en/links/", "유틸리티"),
]
# 콘텐츠를 내리고 안내만 남은 주소(2026-11-16 AI·반도체 사안 내림). 색인 대상 아님.
RETIRED = {"/case/chips/", "/en/case/chips/"}

BRIEF_KEEP = 30  # 날짜별 브리프를 몇 편까지 사이트맵에 남길지
BULK_COMMIT_FILES = 30  # 이보다 많은 파일을 한 커밋에서 건드리면 템플릿·일괄 수정으로 본다

DATED = re.compile(r"^(?:en/)?(brief|digest|feature)/(\d{4}-\d{2}-\d{2})")

# 사이트맵 안에서의 묶음 순서(홈 → 날짜별 글 → 분석 → 안내)
GROUP_ORDER = [
    "", "brief", "digest", "forecast", "case", "country", "region", "power",
    "academy", "feature", "play", "outlook", "method", "ideas", "grand", "guide",
    "life", "heatmap", "about", "start", "subscribe", "links", "privacy",
]


def rel(path):
    return os.path.relpath(path, ROOT).replace(os.sep, "/")


def url_of(page):
    """저장소 경로 -> 공개 주소. index.html은 디렉터리 주소로 접는다."""
    p = rel(page)
    if p == "index.html":
        return BASE
    if p.endswith("/index.html"):
        return BASE + p[: -len("index.html")]
    return None


def attr(html, pattern):
    m = re.search(pattern, html, re.S | re.I)
    return m.group(1).strip() if m else None


def scan_pages():
    """커밋된 index.html을 훑어 색인 대상 페이지 목록을 만든다."""
    pages = []
    for root, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in (".git", "node_modules")]
        if "index.html" not in files:
            continue
        path = os.path.join(root, "index.html")
        url = url_of(path)
        if not url:
            continue
        with open(path, encoding="utf-8", errors="ignore") as f:
            html = f.read()
        canonical = attr(html, r'<link rel="canonical" href="([^"]+)"')
        robots = attr(html, r'<meta name="robots" content="([^"]+)"')
        # 1) 색인 대상이 아니면 뺀다
        if canonical and canonical.rstrip("/") != url.rstrip("/"):
            continue
        if robots and "noindex" in robots.lower():
            continue
        pages.append({"path": rel(path), "url": url, "canonical": canonical})
    return pages


def is_dated(p):
    return bool(DATED.match(p))


def git_dates():
    """파일별 '실제 내용 수정' 날짜. 같은 커밋에서 30개 넘게 바뀐 일괄 수정은 무시한다."""
    try:
        out = subprocess.run(
            ["git", "-C", ROOT, "log", "--format=@@%H %cs", "--name-only", "--no-renames"],
            capture_output=True, text=True, check=True, timeout=120,
        ).stdout
    except (subprocess.SubprocessError, OSError) as e:  # git이 없거나 얕은 클론
        print("git 기록을 읽지 못했습니다: %s" % e, file=sys.stderr)
        return {}
    commits = []  # (sha, date, [files])
    for line in out.splitlines():
        if line.startswith("@@"):
            sha, date = line[2:].split()
            commits.append((sha, date, []))
        elif line.strip() and commits:
            commits[-1][2].append(line.strip())
    best = {}
    for sha, date, files in commits:  # git log는 최신순
        if len(files) > BULK_COMMIT_FILES:
            continue
        for f in files:
            if f not in best or date > best[f]:
                best[f] = date
    return best


def load_snapshot():
    try:
        with open(SNAPSHOT, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def build(snapshot, gitdate):
    pages = scan_pages()
    today = subprocess.run(["git", "-C", ROOT, "log", "-1", "--format=%cs"],
                           capture_output=True, text=True).stdout.strip() or "2026-12-17"

    def lastmod(p):
        page = p["path"]
        m = DATED.match(page)
        if m:  # 주소에 날짜가 있는 글은 그 날짜가 곧 발행일
            return m.group(2)
        dates = [d for d in (snapshot.get(p["url"]), gitdate.get(page)) if d]
        return max(dates) if dates else today

    kept, dropped = [], []
    briefs = sorted(
        (p for p in pages if re.match(r"^(?:en/)?brief/\d{4}-\d{2}-\d{2}/", p["path"])),
        key=lambda p: p["url"], reverse=True,
    )
    recent_briefs = {p["url"] for p in briefs if not p["url"].startswith(BASE + "en/")}
    recent_briefs = set(sorted(recent_briefs, reverse=True)[:BRIEF_KEEP])
    recent_briefs_en = {p["url"] for p in briefs if p["url"].startswith(BASE + "en/")}
    recent_briefs_en = set(sorted(recent_briefs_en, reverse=True)[:BRIEF_KEEP])

    for p in pages:
        path = p["path"]
        url = p["url"]
        tail = "/" + url[len(BASE):] if url != BASE else "/"
        if tail in RETIRED:
            dropped.append((url, "콘텐츠 내리고 안내만 남은 주소"))
            continue
        en = path.startswith("en/")
        if en:
            reason = next((r for pre, r in EN_DROP if path.startswith(pre)), None)
            if reason:
                dropped.append((url, reason))
                continue
            if not any(path == pre or path.startswith(pre) for pre, _ in EN_KEEP):
                dropped.append((url, "영문 트리 유지 목록에 없는 주소(유틸리티)"))
                continue
        # 날짜별 브리프는 최근 것만
        if re.match(r"^brief/\d{4}-\d{2}-\d{2}/", path) and url not in recent_briefs:
            dropped.append((url, "오래된 일일 브리프(최근 %d편만 유지)" % BRIEF_KEEP))
            continue
        if re.match(r"^en/brief/\d{4}-\d{2}-\d{2}/", path) and url not in recent_briefs_en:
            dropped.append((url, "오래된 일일 브리프(최근 %d편만 유지)" % BRIEF_KEEP))
            continue
        kept.append({"url": url, "lastmod": lastmod(p), "path": path})

    ko = [k for k in kept if not k["path"].startswith("en/")]
    en = [k for k in kept if k["path"].startswith("en/")]
    return order(ko), order(en), dropped, today


def order(items):
    """홈 → 날짜별 글(최신순) → 분석 → 안내 순으로 정렬한다."""
    def key(it):
        tail = it["url"][len(BASE):].strip("/")
        seg = tail.split("/")[0] if tail else ""
        rank = GROUP_ORDER.index(seg) if seg in GROUP_ORDER else len(GROUP_ORDER)
        m = DATED.match(it["path"])
        if m:  # 날짜별 글은 최신 먼저
            return (rank, 0, "".join(chr(0x10FFFF - ord(c)) for c in m.group(2)), it["url"])
        return (rank, 1, it["url"], it["url"])
    return sorted(items, key=key)


def urlset(items):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for it in items:
        lines.append("  <url><loc>%s</loc><lastmod>%s</lastmod></url>" % (it["url"], it["lastmod"]))
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def sitemapindex(children):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, lastmod in children:
        lines.append("  <sitemap><loc>%s</loc><lastmod>%s</lastmod></sitemap>" % (loc, lastmod))
    lines.append("</sitemapindex>")
    return "\n".join(lines) + "\n"


def main():
    check = "--check" in sys.argv
    snapshot = load_snapshot()
    ko, en, dropped, today = build(snapshot, git_dates())

    files = {
        "sitemap-ko.xml": urlset(ko),
        "en/sitemap.xml": urlset(en),
        "sitemap.xml": sitemapindex([
            (BASE + "sitemap-ko.xml", max(i["lastmod"] for i in ko)),
            (BASE + "en/sitemap.xml", max(i["lastmod"] for i in en)),
        ]),
    }

    changed = False
    for name, text in files.items():
        path = os.path.join(ROOT, name)
        old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
        if old != text:
            changed = True
            if not check:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(text)

    new_snapshot = {it["url"]: it["lastmod"] for it in ko + en}
    if not check and new_snapshot != snapshot:
        with open(SNAPSHOT, "w", encoding="utf-8") as f:
            json.dump(dict(sorted(new_snapshot.items())), f, ensure_ascii=False, indent=0)
            f.write("\n")
        changed = True

    print("한국어 %d개 / 영문 %d개 / 합계 %d개 (제외 %d개)" % (len(ko), len(en), len(ko) + len(en), len(dropped)))
    print("기준일 %s, 바뀐 파일 %s" % (today, "있음" if changed else "없음"))
    if check:
        return 1 if changed else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
