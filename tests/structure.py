# HTML 문서의 내부 링크, 스크립트, 이미지 경로, 중복 id와 메뉴 구조 확인.
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
pages=[root/'index.html',*sorted((root/'sub').glob('*.html'))]
class Parser(HTMLParser):
    def __init__(self): super().__init__();self.ids=[];self.refs=[];self.nav=False;self.menus=0
    def handle_starttag(self,t,attrs):
        d=dict(attrs)
        if 'id' in d:self.ids.append(d['id'])
        if t=='nav':self.nav=True
        if t=='a' and self.nav:self.menus+=1
        for a in ('href','src'):
            if a in d:self.refs.append(d[a])
    def handle_endtag(self,t):
        if t=='nav':self.nav=False
for page in pages:
    p=Parser();p.feed(page.read_text())
    assert len(p.ids)==len(set(p.ids)),f'duplicate id: {page}'
    assert p.menus==7,f'menu count: {page}'
    for r in p.refs:
        u=urlparse(r)
        if not u.scheme and not u.netloc and u.path:
            assert (page.parent/u.path).exists(),f'missing {page}: {r}'
print(f'PASS: {len(pages)} HTML 페이지, 상단 메뉴 7개, 내부 링크/이미지/스크립트 및 중복 id 검증')
