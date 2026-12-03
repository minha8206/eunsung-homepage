# 홈페이지 저장소의 제품·시공 사례 자료 + 받은 포세린 13종 이미지 + 하이막스 샘플북 PDF 내용으로 초기 자료를 만든다
import json,os,colorsys
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
SC=ROOT+'scandi/'
BASE=''
import shutil
OUT=SC+'work/'
for d in ['c','p','t','b','files']: os.makedirs(OUT+d,exist_ok=True)
AT='2026-12-03T09:00'
docs=[]
def put(k,i,d): docs.append({'k':k,'i':i,'d':d})
def tone_of(path):
    try:
        im=Image.open(SC+path).convert('RGB').resize((24,24)); px=list(im.get_flattened_data()) if hasattr(im,'get_flattened_data') else list(im.getdata())
        r=sum(p[0] for p in px)/len(px); g=sum(p[1] for p in px)/len(px); b=sum(p[2] for p in px)/len(px)
        h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
        if l<0.30: return '블랙'
        warm = (r-b)>14
        if l>0.80: return '베이지' if (r-b)>22 else '화이트'
        return '베이지' if warm else '그레이'
    except Exception as e: return ''
def color(idp,x,mat,books,**kw):
    d={'id':idp+x['code'],'code':x['code'],'name':x['name'],'en':x.get('en',''),'mat':mat,'collection':x.get('collection',''),'fin':'','tone':kw.get('tone') or tone_of(x['image']),'thick':kw.get('thick',''),'size':kw.get('size',''),'note':kw.get('note',''),'books':books,'img':BASE+x['image'],'by':'','at':AT}
    shutil.copyfile(SC+x['image'],OUT+'c/'+d['id']+'.webp'); d['img']='c/'+d['id']+'.webp'
    if 'ord' in kw: d['ord']=kw['ord']
    put('color',d['id'],d); return d

# ── 포세린 13종 (받은 컬렉션 이미지의 이름·코드 순서 그대로)
P={x['code']:x for x in json.load(open(SC+'data/products-terracanto.json',encoding='utf-8'))}
por=[('WM101','칼라카타 비앙코','Calacatta Bianco','라이트 마블 룩','화이트'),('ST110','라임스톤 화이트','Limestone White','스톤 룩','화이트'),('ST112','프리미엄 트래버티노','Premium Travertino','스톤 룩','그레이'),('WM105','카모플라쥬','Camouflage','라이트 마블 룩','화이트'),('CM104','다이아몬드 블랙','Diamond Black','다크 마블 룩','블랙'),('ST105','트래버티노 세토소','Travertino Setoso','스톤 룩','베이지'),('ST109','엘리먼트 크림','Element Cream','스톤 룩','베이지'),('ST107','트라몬토','Tramonto','스톤 룩','베이지'),('CC102','콘크리트 크림','Concrete Cream','콘크리트 룩','베이지'),('CC101','아이보리 콘크리트','Ivory Concrete','콘크리트 룩','화이트'),('ST104','베이지 바살트','Beige Basalt','스톤 룩','베이지'),('ST111','라임스톤 그리지오','Limestone Grigio','스톤 룩','그레이'),('ST108','화이트 히말라야','White Himalaya','스톤 룩','화이트')]
diff=[]
for n,(code,name,en,col,tone) in enumerate(por):
    x=dict(P[code]); 
    if x['name']!=name: diff.append((code,x['name'],name))
    x.update(name=name,en=en,collection=col)
    color('p-',x,'포세린',['b-porcelain13'],tone=tone,thick='12T',ord=n)
print('포세린 이름이 홈페이지와 다른 것:',diff)

# ── 하이막스 인기 컬러 15 (샘플북 PDF 내용)
H={x['code']:x for x in json.load(open(SC+'data/products-himacs.json',encoding='utf-8'))}
him=[('G101','크리스탈 베이지','그라나이트','베이지','웜 크림','고운 입자','주방 상판 / 아일랜드 / 식탁','원목 / 베이지 도어 / 골드 수전',''),
('G193','스와니','그라나이트','화이트','클린 화이트','잔잔한 회색 입자','주방 상판 / 욕실 세면대 / 카운터','화이트 도어 / 그레이 타일 / 실버 수전',''),
('G235','캔디 화이트','그라나이트','화이트','소프트 화이트','무지에 가까운 입자','주방 상판 / 욕실 세면대 / 벽체','무광 화이트 / 라이트 우드 / 크롬 수전',''),
('GM02','그라빌라 크림','그라빌라','베이지','크림','크고 작은 스톤 칩','아일랜드 / 카페 카운터 / 식탁','오크 / 라탄 / 브론즈 조명','결이 있는 제품이라 패턴 방향을 맞춰 재단·시공합니다.'),
('M617','오로라 블랑','오로라','화이트','쿨 화이트','은은한 대리석 결','주방 상판 / 아일랜드 / 욕실 세면대','화이트 도어 / 블랙 손잡이 / 크롬 수전','결이 있는 제품이라 패턴 방향을 맞춰 재단·시공합니다.'),
('M612','오로라 비스크','오로라','베이지','내추럴 베이지','부드럽게 번지는 결','주방 상판 / 욕실 세면대 / 거실 벽체','월넛 / 베이지 타일 / 골드 수전','결이 있는 제품이라 패턴 방향을 맞춰 재단·시공합니다.'),
('G556','스노우 콘크리트','콘크리트','그레이','라이트 그레이','담백한 콘크리트 질감','주방 상판 / 매장 카운터 / 욕실 세면대','화이트 / 스테인리스 / 블랙 프레임',''),
('G109','베이지 아일랜드','그라나이트','베이지','아이보리','베이지빛 촘촘한 입자','주방 상판 / 식탁 / 욕실 세면대','오크 / 아이보리 도어 / 샴페인 골드',''),
('M702','오로라 프로스트','오로라','화이트','퓨어 화이트','구름처럼 흐린 결','조명 카운터 / 주방 상판 / 욕실 세면대','간접 조명 / 화이트 / 글라스','빛이 은은하게 투과돼 조명 연출이 가능합니다. 결이 있는 제품이라 패턴 방향을 맞춰 재단·시공합니다.'),
('G501','화이트 스텔라','그라나이트','화이트','브라이트 화이트','별처럼 흩뿌린 입자','주방 상판 / 욕실 세면대 / 카운터','그레이 도어 / 화이트 타일 / 실버 수전',''),
('M622','오로라 웜블랑','오로라','화이트','웜 화이트','또렷한 그레이 결','아일랜드 / 주방 상판 / 욕실','베이지 / 골드 / 원목','결이 있는 제품이라 패턴 방향을 맞춰 재단·시공합니다.'),
('M623','오로라 리넨크림','오로라','베이지','크림','가로로 흐르는 리넨 결','욕실 세면대 / 주방 상판 / 벽체','베이지 타일 / 브라운 우드 / 골드','결이 있는 제품이라 패턴 방향을 맞춰 재단·시공합니다.'),
('G103','그레이 오닉스','그라나이트','그레이','다크 그레이','대담한 블랙 칩','아일랜드 / 바 카운터 / 매장','콘크리트 / 블랙 / 브론즈','짙은 색은 사용 흔적이 보일 수 있어 사용이 잦지 않은 곳을 권합니다.'),
('G502','윈터 스텔라','그라나이트','그레이','미디엄 그레이','흑백 입자','주방 상판 / 매장 카운터 / 사무 공간','화이트 도어 / 스테인리스 / 우드',''),
('P004','페르나 블랙','그라나이트','블랙','블랙','작게 반짝이는 입자','아일랜드 / 바 카운터 / 포인트 상판','화이트 / 골드 / 대리석 타일','짙은 색은 사용 흔적이 보일 수 있어 사용이 잦지 않은 곳을 권합니다.')]
for n,(code,name,series,tone,t2,pat,space,match,warn) in enumerate(him):
    x=dict(H[code]); x.update(name=name,collection=series)
    note=f'인기 {n+1}위 · 톤: {t2} · 패턴: {pat}\n추천 공간: {space}\n어울리는 조합: {match}'+(('\n참고: '+warn) if warn else '')
    color('h-',x,'하이막스',['b-himacs15'],tone=tone,thick='12T',size='760×3680',note=note,ord=n)

# ── 비아테라 (홈페이지 전체), BMC
V=json.load(open(SC+'data/products-viatera.json',encoding='utf-8')); miss=[x['code'] for x in V if not os.path.exists(SC+x['image'])]
for n,x in enumerate(V): color('v-',x,'비아테라',['b-viatera'],ord=n)
B=json.load(open(SC+'data/products-bmc.json',encoding='utf-8'))
for n,x in enumerate(B): color('b-',x,'BMC',['b-bmc'],ord=n)
print('비아테라',len(V),'이미지 없음:',miss,'| BMC',len(B))

# ── 샘플북
bm=json.load(open(SC+'data/bmc-materials.json',encoding='utf-8'))
books=[{'id':'b-porcelain13','name':'포세린 컬렉션 13종','mat':'포세린','note':'LX Z:IN × EUNSUNG 포세린 컬렉션','ord':0},
 {'id':'b-himacs15','name':'하이막스 인기 컬러 15','mat':'하이막스','note':'가장 많이 선택받는 순서대로 15가지 · 12T × 760 × 3680','pdf':'files/himacs-top15.pdf','pages':[{'img':'b/himacs15-%02d.webp'%i} for i in range(1,21)],'ord':1},
 {'id':'b-viatera','name':'비아테라 전체 컬러','mat':'비아테라','note':f'엔지니어드 스톤 · {len(V)}종','ord':2},
 {'id':'b-bmc','name':'BMC 바이컬 컬러와 원자재 규격','mat':'BMC','note':'컬러 4종 · 원자재 6종 규격','ord':3,
  'pages':[{'img':'b/bmc-%d.webp'%(k+1),'title':it['name'],'rows':[((r['name']+' ') if r['name'] else '')+r['spec'] for r in it['rows']]} for k,it in enumerate(bm['items'])]}]
for k,it in enumerate(bm['items']):
    im=Image.open(SC+it['image']['file']).convert('RGB'); im.thumbnail((1200,1200)); im.save(OUT+'b/bmc-%d.webp'%(k+1),'WEBP',quality=78)
for b in books: b.update(by='',at=AT); put('book',b['id'],b)

# ── 시공 사례 (홈페이지 cases.json)
C=json.load(open(SC+'data/cases.json',encoding='utf-8'))['cases']; por_codes={p[0] for p in por}; linked=0; nophoto=[]
from collections import Counter
print('exact 표시:',Counter(bool((c.get('color') or {}).get('exact')) for c in C))
for n,c in enumerate(C):
    code=(c.get('color') or {}).get('code'); exact=bool((c.get('color') or {}).get('exact'))
    cid='p-'+code if (code in por_codes and exact) else ''
    linked+=1 if cid else 0
    pid='c-'+c['id']
    put('project',pid,{'id':pid,'title':f"{c['region']} {c['use']}",'client':'','phone':'','region':c['region'],'addr':'','item':c['scope'],'mat':'포세린','color':cid,'tone':c['tone'],'source':'','status':'done','team':[],'inquiryDate':'','measureDate':'','measureTime':'','fabStart':'','fabEnd':'','installDate':'','installEnd':'','installTime':'','doneDate':'','showcase':True,'by':'','sys':True,'ord':n})
    files=[]
    for j,p in enumerate(c['photos']):
        if not os.path.exists(SC+p['src']): nophoto.append(p['src']); continue
        nm=f"{c['id']}-{j+1:02d}.jpg"; im=Image.open(SC+p['src']).convert('RGB'); im.thumbnail((1600,1600)); im.save(OUT+'p/'+nm,'JPEG',quality=82,optimize=True); im.thumbnail((520,520)); im.save(OUT+'t/'+nm,'JPEG',quality=72,optimize=True)
        files.append({'id':f"cf-{c['id']}-{j+1}",'kind':'photo','name':f'시공 사진 {j+1}','url':'p/'+nm,'th':'t/'+nm})
    put('log','cl-'+c['id'],{'id':'cl-'+c['id'],'pid':pid,'t':'2000-01-01T00:00','by':'','kind':'post','sys':True,'text':c['desc'],'files':files})
print('시공 사례',len(C),'| 13종 컬러와 연결:',linked,'| 없는 사진:',nophoto)

# ── 용어, 안내 공지
terms=[('젠다이','선반 턱','시공','욕실이나 주방 벽 쪽에 선반처럼 튀어나오게 만든 턱. 수전이나 소품을 올려 두는 자리입니다.','욕실 젠다이 윗면은 포세린 12T로 덮습니다.'),
('졸리컷','45도 가공','가공','두 판이 만나는 모서리를 45도로 깎아 맞붙이는 가공. 이음선이 가늘어 통으로 된 돌처럼 보입니다.','상판과 앞면은 졸리로 접합합니다.'),
('원장','슬랩','자재','가공하기 전의 큰 판 한 장.','원장 3장 투입.'),
('T (두께)','12T, 6T','자재','두께를 mm로 부르는 현장 표현. 12T는 두께 12mm라는 뜻입니다.',''),
('실측','','현장','현장에 직접 가서 치수를 재는 일. 도면과 가공의 기준이 되므로 타공 위치와 벽 기울기까지 함께 확인합니다.',''),
('타공','','가공','싱크볼, 수전, 쿡탑, 콘센트 자리를 뚫는 가공.',''),
('뒷턱','백스플래시','시공','상판 뒤쪽 벽에 세우는 낮은 턱. 물이 벽 쪽으로 넘어가는 것을 막습니다.',''),
('면취','모따기','가공','날카로운 모서리를 살짝 깎아 다듬는 작업. 손 베임과 깨짐을 줄입니다.',''),
('북매치','','가공','이어지는 두 장을 책을 펼친 것처럼 좌우 대칭으로 맞춰 무늬를 잇는 방식.',''),
('메지','줄눈','시공','판과 판 사이의 틈, 또는 그 틈을 채우는 재료.',''),
('코킹','실리콘 마감','시공','틈새를 실리콘으로 메워 물이 스며들지 않게 하고 깔끔하게 마감하는 작업.',''),
('무몰딩 모서리 마감','','시공','벽체 모서리에 금속 몰딩을 대지 않고, 자재와 가장 비슷한 색의 실리콘으로 티 나지 않게 마감하는 은성의 방식.',''),
('워터젯','','가공','아주 센 물줄기로 자재를 자르는 장비. 곡선이나 타공에 씁니다.',''),
('브릿지쏘','','가공','큰 원형 톱날이 레일을 따라 움직이며 원장을 곧게 자르는 장비.',''),
('걸레받이','','시공','벽과 바닥이 만나는 아랫부분에 두르는 띠 모양 마감재.',''),
('로스','자투리','가공','재단하고 남아서 쓰지 못하는 부분. 견적을 낼 때 로스를 함께 계산합니다.',''),
('양중','','현장','자재를 시공할 층이나 자리까지 옮겨 올리는 일.',''),
('책임 시공','','현장','실측부터 가공, 시공, 마감까지 은성이 직접 맡아 끝까지 책임지는 방식.',''),
('포세린','','자재','높은 온도에서 구워 만든 크고 얇은 판재. 열, 오염, 긁힘에 강합니다. 은성이 가장 먼저 권하는 소재.',''),
('비아테라','엔지니어드 스톤','자재','LX하우시스의 엔지니어드 스톤. 천연 석영이 주원료라 단단하고 오염에 강합니다.',''),
('하이막스','인조대리석','자재','LX하우시스의 인조대리석 브랜드. 이음매 없이 매끈하게 이어지고 얼룩이 잘 스며들지 않으며 가공이 자유롭습니다.','')]
for n,(t,a,cat,mean,ex) in enumerate(terms): put('term',f't-{n+1:02d}',{'id':f't-{n+1:02d}','term':t,'alias':a,'cat':cat,'mean':mean,'ex':ex,'by':'','at':AT})
put('notice','n-welcome',{'id':'n-welcome','kind':'안내','title':'은성 워크 사용 안내','pin':True,'by':'','at':AT,
 'body':'단체 대화방에서 흩어지던 현장 이야기를 이곳에 모읍니다.\n\n· 현장: 문의부터 시공 완료까지 한곳에서 봅니다. 날짜만 넣으면 단계는 자동으로 넘어갑니다.\n· 일정: 실측·가공·시공 날짜를 달력으로 봅니다.\n· 시공이 끝나면 현장에 사진을 올려 주세요. 시공 사례에 자동으로 실립니다.\n· 컬러·샘플, 용어 사전, 연락처는 급할 때 바로 찾는 곳입니다.\n\n처음 들어오면 [전체 > 알림 켜기]를 눌러 주세요. 아이폰은 먼저 공유 버튼에서 "홈 화면에 추가"를 한 뒤 켤 수 있습니다.\n읽으셨으면 아래 "확인했어요"를 눌러 주세요.'})
open(OUT+'seed.js','w',encoding='utf-8').write('window.EUNSUNG_SEED='+json.dumps(docs,ensure_ascii=False,separators=(',',':'))+';\n')
from collections import Counter as Cn
print(Cn(d['k'] for d in docs), round(os.path.getsize(OUT+'seed.js')/1024),'KB')
print('비아테라 색 계열 자동 분류:',Cn(d['d']['tone'] for d in docs if d['k']=='color' and d['d']['mat']=='비아테라'))
