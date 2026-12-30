# /link 의 제목(h1 · h2) 문구를 바꾼 뒤 한 번 돌린다: 제목에 쓴 글자만 담은 명조 파일(hall/font/maru.woff2)을 다시 만든다
# pip install fonttools brotli · 원본 font-src/MaruBuri-SemiBold.woff2 (마루 부리, SIL OFL 1.1). 돌린 뒤 index.html 의 ?v= 숫자를 올릴 것
import re,os
from fontTools import subset
H=os.path.dirname(os.path.abspath(__file__)); L=os.path.join(H,'../../scandi/link/')
s=open(L+'index.html',encoding='utf-8').read(); ch=''.join(sorted(set(re.sub(r'<[^>]+>','',''.join(re.findall(r'<h[12][^>]*>(.*?)</h[12]>',s,re.S))))|set('0123456789 .,?!mT×')))
o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; f=subset.load_font(H+'/font-src/MaruBuri-SemiBold.woff2',o); b=subset.Subsetter(o); b.populate(text=ch); b.subset(f); subset.save_font(f,L+'hall/font/maru.woff2',o); print(len(ch),'자',ch)
