"""한국어 페이지에서 영문 페이지(site/en/*.html)를 만든다.
사용: python -I tools/en-build/build.py [page.html ...]   (없으면 다섯 페이지 전부)
- 경로: css/ js/ images/ docs/ 앞에 ../
- lang="en", 언어 버튼 KR/EN 연결
- pairs/<page>.json (페이지별 번역 쌍) 먼저, shared.json (공통 문구) 나중에
- keep.json: 한국어 그대로 두는 문구(영상 제목, 주소 등) — 남은 한국어 검사에서 제외
"""
import os, re, json, sys, html as H
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..', 'site'))   # 저장소 안 site 폴더
PAGES = ['index.html', 'about.html', 'tech.html', 'partners.html', 'support.html']
KO = re.compile(r'[\uac00-\ud7a3]')

shared = json.load(open(os.path.join(HERE, 'shared.json'), encoding='utf-8'))
keep_path = os.path.join(HERE, 'keep.json')
keep = set(json.load(open(keep_path, encoding='utf-8'))) if os.path.exists(keep_path) else set()
import glob
for kf in glob.glob(os.path.join(HERE, 'keep', '*.json')):
    keep |= set(json.load(open(kf, encoding='utf-8')))

KR_SPAN = '<span class="is-current" aria-current="true" lang="ko">KR</span>'
EN_SOON = '<span class="is-soon" lang="en" title="영문 버전 준비 중">EN</span>'

def build(page):
    s = open(os.path.join(SITE, page), encoding='utf-8').read()
    # 1) 경로
    s = re.sub(r'(["\'(])(css|js|images|docs|videos)/', r'\1../\2/', s)
    s = s.replace('<html lang="ko">', '<html lang="en">')
    # 푸터 로고: 영문판은 영문 로고 (PENTECH, 가로로 길어 높이를 낮춤)
    s, n = re.subn(r'<img\s+src="\.\./images/logo_footer\.svg"([^>]*?)width="142"\s+height="36"', r'<img src="../images/logo_footer_en.svg"\1width="150" height="30"', s, flags=re.S)
    assert n == 1, page + ': footer logo not found'
    # 2) 언어 버튼
    en_link = '<a href="en/%s" lang="en" hreflang="en" data-lang>EN</a>' % page
    assert KR_SPAN in s and (EN_SOON in s or en_link in s), page + ': lang switch markup changed'
    s = s.replace(KR_SPAN, '<a href="../%s" lang="ko" hreflang="ko" data-lang>KR</a>' % page)
    s = s.replace(EN_SOON, '<span class="is-current" aria-current="true" lang="en">EN</span>')
    s = s.replace(en_link, '<span class="is-current" aria-current="true" lang="en">EN</span>')
    # 3) 페이지별 번역 쌍
    errors = []
    pf = os.path.join(HERE, 'pairs', page.replace('.html', '.json'))
    if os.path.exists(pf):
        for i, (ko, en) in enumerate(json.load(open(pf, encoding='utf-8'))):
            if ko not in s:
                errors.append('pair %d not found: %r' % (i, ko[:80]))
                continue
            s = s.replace(ko, en)
    # 4) 공통 문구: 글자 덩어리, 속성 값이 통째로 같을 때만
    def txt(m):
        raw = m.group(1); t = raw.strip()
        if t in shared:
            return '>' + raw.replace(t, shared[t]) + '<'
        return m.group(0)
    s = re.sub(r'>([^<>]+)<', txt, s)
    def att(m):
        v = m.group(2)
        return m.group(1) + '="' + shared[v] + '"' if v in shared else m.group(0)
    s = re.sub(r'(?<![\w-])(alt|aria-label|title|placeholder|content)="([^"]*)"', att, s)   # data-* 값은 JS가 쓰는 키라 그대로
    out = os.path.join(SITE, 'en', page)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    # 한국어용 줄바꿈(<br>)은 영어 제목에선 단어가 붙거나 어색하게 끊기므로 띄어쓰기로
    def _nobr(m): return re.sub(r'\s*<br\s*/?>\s*', ' ', m.group(0))
    s = re.sub(r'(?s)<(h2|p)\b[^>]*class="[^"]*(?:overview__quote|ceo__headline|vision__statement|title-56|title-44|contact__note)[^"]*"[^>]*>.*?</\1>', _nobr, s)
    open(out, 'w', encoding='utf-8').write(s)
    # 5) 남은 한국어 (스크립트, 스타일 제외)
    body = re.sub(r'(?is)<(script|style)\b.*?</\1>', '', s)
    left = []
    for m in re.finditer(r'>([^<>]+)<', body):
        t = m.group(1).strip()
        if KO.search(t) and t not in keep: left.append(t)
    for m in re.finditer(r'(?<![\w-])([\w-]+)="([^"]*)"', body):
        if m.group(1).startswith('data-'): continue   # 키 값
        v = m.group(2)
        if KO.search(v) and v not in keep: left.append('@' + v)
    return errors, left

if __name__ == '__main__':
    pages = sys.argv[1:] or PAGES
    for p in pages:
        errors, left = build(p)
        print('==', p, 'missing pairs:', len(errors), 'korean left:', len(left))
        for e in errors: print('  !', e)
        for l in left[:400]: print('  ko>', l[:120])
