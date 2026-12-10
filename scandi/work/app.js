(()=>{'use strict';
/* ───────── 기본 도구 ───────── */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const TODAY=iso(new Date());
const dt=s=>new Date(String(s).slice(0,10)+'T12:00:00');
const addDays=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const D=n=>addDays(TODAY,n);
const T=(n,hm)=>D(n)+'T'+(hm||'09:00');
const stamp=d=>iso(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
const nowT=()=>stamp(new Date());
const ago=m=>stamp(new Date(Date.now()-m*6e4));
const WD=['일','월','화','수','목','금','토'];
const fmtDate=s=>{if(!s)return'';const d=dt(s);return (d.getMonth()+1)+'월 '+d.getDate()+'일 ('+WD[d.getDay()]+')'};
const fmtS=s=>{if(!s)return'';const d=dt(s);return (d.getMonth()+1)+'/'+d.getDate()+'('+WD[d.getDay()]+')'};
const fmtMD=s=>{if(!s)return'';const d=dt(s);return (d.getMonth()+1)+'/'+d.getDate()};
const dayDiff=(a,b)=>Math.round((dt(a)-dt(b))/864e5);
const rel=t=>{const m=Math.floor((Date.now()-new Date(t).getTime())/6e4);if(m<1)return'방금';if(m<60)return m+'분 전';const dd=dayDiff(TODAY,t);if(dd<=0)return Math.floor(m/60)+'시간 전';if(dd===1)return'어제';if(dd<7)return dd+'일 전';return fmtMD(t)};
const fmtDT=t=>{const dd=dayDiff(TODAY,t);return (dd===0?'오늘':dd===1?'어제':fmtDate(t))+' '+t.slice(11,16)};
const range=(a,b)=>a?(b&&b!==a?fmtS(a)+'~'+fmtS(b):fmtS(a)):'';
const tel=s=>esc(String(s).replace(/[^0-9+]/g,''));
let _u=0;const uid=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+(++_u).toString(36);

const IC={
 home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
 sites:'<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 bell:'<path d="M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 004 0"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
 swatch:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
 book:'<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4z"/><path d="M5 17a3 3 0 013-3h11"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14.5a6.5 6.5 0 013.5 5.5"/>',
 phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 pin:'<path d="M12 17v4M8 3h8l-1 6 3 4H6l3-4-1-6z"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
 send:'<path d="M4 12l16-8-6 16-3-7-7-1z"/>',
 box:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'
};
const ic=(n,s)=>`<svg class="ic" width="${s||22}" height="${s||22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;

/* ───────── 기준 값 ───────── */
const ST=[{k:'inquiry',n:'문의',step:0},{k:'measure',n:'실측',step:1},{k:'fab',n:'가공',step:2},{k:'install',n:'시공',step:3},{k:'done',n:'완료',step:4}];
const OLDST={drawing:{k:'drawing',n:'도면',step:1},ready:{k:'ready',n:'시공 예정',step:2}};   /* 예전 7단계 때 남은 기록을 읽기 위한 이름 */
const STEPS=['문의','실측','가공','시공','완료'];
const NEXT={inquiry:['measure','실측 일정 잡기'],measure:['fab','도면 확정 · 가공으로'],fab:['install','시공 시작'],install:['done','시공 완료']};
const STLOG={inquiry:'문의 접수',measure:'실측 단계',drawing:'도면 작업',fab:'가공 단계',ready:'가공 완료 · 시공 대기',install:'시공 시작',done:'시공 완료'};
const FEEDTXT={inquiry:'문의를 등록했어요',measure:'실측 단계로 넘겼어요',drawing:'도면 작업을 시작했어요',fab:'가공 단계로 넘겼어요',ready:'가공을 마쳤어요',install:'시공을 시작했어요',done:'시공을 완료했어요'};
const EV={measure:'실측',install:'시공',fab:'가공',etc:'기타'};
const MATS=['포세린','비아테라','하이막스','BMC'];
const TONES=['화이트','베이지','그레이','블랙'];
const ITEMS=['주방 상판','아일랜드','욕실 젠다이','세면대 상판','벽체','카운터','테이블','기타'];
const SOURCES=['전화','홈페이지','네이버','카카오톡','소개','기타'];
const TEAMS=['경영·관리','영업·상담','가공팀','시공팀','물류·자재'];
const CATS=['자재','가공','시공','현장'];
const NKINDS=['공지','업데이트','안내'];
const FSN={m:'보통',l:'크게',xl:'아주 크게'};
const NAV=[['home','홈','home'],['sites','현장','sites'],['calendar','일정','calendar'],['notices','공지·소식','bell'],['requests','요청·건의','send'],['cases','시공 사례','image'],['colors','컬러·샘플','swatch'],['stock','재고·가격','box'],['glossary','용어 사전','book'],['contacts','연락처·조직도','users']];
const TABS=[['home','홈','home'],['sites','현장','sites'],['calendar','일정','calendar'],['colors','컬러','swatch'],['menu','전체','menu']];
const VIEWS=NAV.map(n=>n[0]);
const BACKN={home:'홈',sites:'현장 목록',calendar:'일정',notices:'공지·소식',requests:'요청·건의',cases:'시공 사례',colors:'컬러·샘플',stock:'재고·가격',glossary:'용어 사전',contacts:'연락처·조직도'};
const BLANK=()=>({client:'',phone:'',region:'',addr:'',item:'',mat:'',color:'',source:'',team:[],log:[],inquiryDate:'',measureDate:'',measureTime:'',fabStart:'',fabEnd:'',installDate:'',installEnd:'',installTime:'',doneDate:'',showcase:false,by:''});

/* ───────── 저장 ───────── */
const CFG=Object.assign({api:'',key:'',vapid:'',fn:'work'},window.EUNSUNG_CFG||{});
const LIVE=!!(CFG.api&&CFG.key);            /* 서버 주소가 있으면 실제 운영, 없으면 이 기기에만 남는 미리보기 */
const SEED=window.EUNSUNG_SEED||[];
const KEY=LIVE?'eunsung-work-v1':'eunsung-work-preview-v1';
const asset=u=>u||'';
let DB;
const EMPTY=()=>({v:3,me:'',fs:'m',code:'',since:'',outbox:[],meta:{},staff:[],projects:[],colors:[],books:[],events:[],terms:[],notices:[],reqs:[]});
function load(){
 let old=null;
 try{old=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(old&&old.v===3){['outbox','staff','projects','colors','books','events','terms','notices','reqs'].forEach(k=>{if(!Array.isArray(old[k]))old[k]=[]});old.meta=old.meta||{};return old}
 const d=EMPTY();
 if(!LIVE)applyDocs(SEED.map(r=>({k:r.k,i:r.i,d:JSON.parse(JSON.stringify(r.d))})),d);
 return d;
}
function save(soft){
 if(LIVE)queueOps();
 try{localStorage.setItem(KEY,JSON.stringify(DB))}
 catch(e){try{const lite=JSON.parse(JSON.stringify(DB));lite.projects.forEach(p=>p.log.forEach(l=>(l.files||[]).forEach(f=>{if(f.src){delete f.src;f.lost=true}})));lite.colors.forEach(c=>{delete c.photo});localStorage.setItem(KEY,JSON.stringify(lite))}catch(e2){}}
 if(LIVE&&DB.outbox.length)syncSoon();
}

/* ───────── 화면 상태 ───────── */
const S={view:'home',pid:null,back:'sites',draft:'',pending:[],viewer:null,colorPhoto:'',
 pf:{status:'active',q:'',mode:'list'},
 cal:{ym:TODAY.slice(0,7),sel:TODAY,mode:'month',kinds:{measure:1,install:1,fab:1,etc:1}},
 nf:'all',caf:{mat:'전체',q:''},cf:{tab:'colors',mat:'전체',tone:'전체',q:'',book:''},gf:{cat:'전체',q:''},tf:{team:'전체',q:''},
 logf:'all',logOrder:'asc'};

/* ───────── 조회 도우미 ───────── */
const staff=id=>DB.staff.find(s=>s.id===id)||{id:'',name:id?'이름 없음':'은성',team:'',role:'',phone:'',note:''};
const me=()=>staff(DB.me);
const proj=id=>DB.projects.find(p=>p.id===id);
const color=id=>DB.colors.find(c=>c.id===id);
const stOf=k=>ST.find(s=>s.k===k)||OLDST[k]||ST[0];
const stl=k=>`<span class="st"><i class="dot d-${k}"></i>${stOf(k).n}</span>`;
const kdl=k=>`<span class="st"><i class="dot d-${k}"></i>${EV[k]}</span>`;
const av=(id,cls)=>{const s=staff(id);return `<span class="av ${cls||''}" aria-hidden="true">${esc(cls==='xs'?s.name.slice(0,1):s.name.slice(-2))}</span>`};
const byline=(id,extra)=>`<span class="by">${av(id,'xs')}<b>${esc(staff(id).name)}</b><span>${esc(staff(id).team)}${extra?' · '+extra:''}</span></span>`;
const sw=(cid,cls)=>color(cid)?`<span class="sw tx-${cid} ${cls||''}"></span>`:`<span class="sw none ${cls||''}"></span>`;
const allFiles=p=>p.log.reduce((a,l)=>a.concat(l.files||[]),[]);
const countFiles=(p,k)=>allFiles(p).filter(f=>f.kind===k).length;
const staffNames=(ids,n)=>ids.slice(0,n).map(i=>staff(i).name).join(', ')+(ids.length>n?' 외 '+(ids.length-n)+'명':'');
const teamFor=(p,kind)=>{const r=p.team.filter(id=>{const s=staff(id);return kind==='install'?s.team==='시공팀'&&!/실측/.test(s.role):kind==='fab'?s.team==='가공팀':/실측/.test(s.role)||s.team==='영업·상담'});return r.length?r:p.team};
const byTime=(a,b)=>(a.time||'99').localeCompare(b.time||'99');
const KPR={install:0,measure:1,etc:2,fab:3};
const byKind=(a,b)=>(KPR[a.kind]-KPR[b.kind])||byTime(a,b);
const uploader=p=>{const l=p.log.filter(l=>l.kind==='post'&&l.files.some(f=>f.kind==='photo')).pop();return l?l.by:p.by};
const sortedNotices=()=>DB.notices.slice().sort((a,b)=>(b.pin-a.pin)||b.at.localeCompare(a.at));

/* 일정에 맞춰 단계를 자동으로 넘긴다: 사람이 단추를 누르지 않아도 굴러가게 */
const RK={inquiry:0,measure:1,fab:2,install:3,done:4};
function fixStatus(p){if(p.status==='drawing')p.status=countFiles(p,'drawing')?'fab':'measure';else if(p.status==='ready')p.status='fab'}
function autoStep(p){
 if(p.pin||p.status==='done')return null;
 const s=p.status,end=p.installEnd||p.installDate;
 if(s==='install'&&end&&end<TODAY&&countFiles(p,'photo'))return ['done',addDays(end,1)+'T00:00'];
 if(s!=='install'&&p.installDate&&p.installDate<=TODAY)return ['install',p.installDate+'T00:00'];
 if(s==='measure'&&p.fabStart&&p.fabStart<=TODAY)return ['fab',p.fabStart+'T00:00'];
 if((s==='inquiry'||s==='measure')&&countFiles(p,'drawing'))return ['fab',nowT()];
 if(s==='inquiry'&&p.measureDate)return ['measure',nowT()];
 return null;
}
function autoAll(){
 let n=0;
 DB.projects.forEach(p=>{
  let g=0,st;const was=p.status;fixStatus(p);if(p.status!==was)n++;
  while((st=autoStep(p))&&g++<6){
   p.status=st[0];{const lid='a-'+p.id+'-'+st[0]+'-'+st[1].slice(0,10);if(!p.log.some(l=>l.id===lid))p.log.push({id:lid,t:st[1],by:'',kind:'status',to:st[0],text:'',auto:true})}
   if(st[0]==='done'){p.doneDate=p.installEnd||p.installDate||TODAY;p.showcase=true}
   n++;
  }
  if(g)p.log.sort((a,b)=>a.t.localeCompare(b.t));
 });
 return n;
}
/* 일정을 뒤로 미루면 단계도 따라서 되돌린다 */
function autoBack(p){
 let to='';
 if(p.status==='install'&&p.installDate>TODAY)to=(countFiles(p,'drawing')||(p.fabStart&&p.fabStart<=TODAY))?'fab':p.measureDate?'measure':'inquiry';
 else if(p.status==='fab'&&p.fabStart&&p.fabStart>TODAY&&!countFiles(p,'drawing'))to=p.measureDate?'measure':'inquiry';
 if(to){p.status=to;p.log.push({id:uid(),t:nowT(),by:'',kind:'status',to,text:'일정이 바뀌어 단계를 되돌렸습니다.',auto:true})}
}
/* 누군가 한 번 봐 줘야 하는 현장 */
function needs(){
 const out=[];
 DB.projects.forEach(p=>{
  const s=p.status,end=p.installEnd||p.installDate;let m='';
  if(s==='done')return;
  if(!p.team.length)m='담당자가 없어요';
  else if(s==='inquiry'&&dayDiff(TODAY,p.inquiryDate)>=3)m='문의 '+dayDiff(TODAY,p.inquiryDate)+'일째인데 실측 날짜가 없어요';
  else if(s==='measure'&&!p.measureDate)m='실측 날짜가 없어요';
  else if(s==='measure'&&dayDiff(TODAY,p.measureDate)>=5)m='실측하고 '+dayDiff(TODAY,p.measureDate)+'일째인데 도면이 없어요';
  else if(s==='fab'&&!p.installDate)m='시공 날짜가 없어요';
  else if(s==='install'&&end&&end<TODAY)m='시공 날짜가 지났어요. 사진을 올리면 완료됩니다';
  else if(p.pin)m='자동 넘김을 멈춰 둔 현장이에요';
  if(m)out.push({p,m});
 });
 return out;
}

function allEvents(){
 const ev=[];
 const each=(a,b,fn)=>{let d=a,i=0;const end=b&&b>=a?b:a;while(d<=end&&i++<21){fn(d);d=addDays(d,1)}};
 DB.projects.forEach(p=>{
  if(p.measureDate)ev.push({id:'m'+p.id,kind:'measure',date:p.measureDate,time:p.measureTime,pid:p.id,title:p.title,who:teamFor(p,'measure')});
  if(p.installDate)each(p.installDate,p.installEnd,d=>ev.push({id:'i'+p.id+d,kind:'install',date:d,time:d===p.installDate?p.installTime:'',pid:p.id,title:p.title,who:teamFor(p,'install'),span:range(p.installDate,p.installEnd)}));
  if(p.fabStart)each(p.fabStart,p.fabEnd,d=>ev.push({id:'f'+p.id+d,kind:'fab',date:d,time:'',pid:p.id,title:p.title,who:teamFor(p,'fab'),span:range(p.fabStart,p.fabEnd)}));
 });
 DB.events.forEach(e=>ev.push(e));
 return ev;
}
function feed(){
 const out=[];
 DB.projects.forEach(p=>p.log.forEach(l=>{
  if(l.sys)return;
  let text;
  if(l.kind==='status')text=l.auto?`일정에 맞춰 '${stOf(l.to).n}' 단계가 됐어요`:FEEDTXT[l.to];
  else{const d=l.files.filter(f=>f.kind==='drawing').length,h=l.files.filter(f=>f.kind==='photo').length;text=d?`도면 ${d}장을 올렸어요`:h?`사진 ${h}장을 올렸어요`:'글을 남겼어요'}
  out.push({t:l.t,by:l.by,text,ctx:p.title,a:'openSite',id:p.id,auto:!!l.auto});
 }));
 DB.notices.forEach(n=>out.push({t:n.at,by:n.by,text:n.kind+'를 올렸어요',ctx:n.title,a:'openNotice',id:n.id}));
 (DB.reqs||[]).forEach(r=>out.push({t:r.at,by:r.by,text:'요청을 올렸어요',ctx:r.title,a:'openReq',id:r.id}));
 return out.sort((a,b)=>b.t.localeCompare(a.t));
}

/* ───────── 그림: 돌 무늬·예시 사진·예시 도면 ───────── */
const TEX={},URLS={};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
function asURL(d){try{const p=d.split(','),mime=p[0].match(/:(.*?);/)[1],bin=atob(p[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:mime}))}catch(e){return d}}
function vein(x,R,W,H,col,n,w){
 x.lineCap='round';x.lineJoin='round';
 for(let i=0;i<n;i++){
  let px=R()*W*1.2-W*.1,py=-10,a=Math.PI*.5+(R()-.5)*1.3;
  x.beginPath();x.moveTo(px,py);
  for(let s=0;s<60&&py<H+20;s++){a+=(R()-.5)*.55;a=Math.max(.5,Math.min(2.64,a));px+=Math.cos(a)*13;py+=Math.sin(a)*13;x.lineTo(px,py)}
  x.strokeStyle=rgba(col,.22+R()*.5);x.lineWidth=w*(.35+R()*1.5);x.shadowColor=rgba(col,.55);x.shadowBlur=4+R()*12;x.stroke();
 }
 x.shadowBlur=0;x.shadowColor='transparent';
}
function texCanvas(c){
 if(TEX[c.id])return TEX[c.id];
 const p=c.tx||{t:'solid',base:'#DDDDDD'},W=420,H=320,cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const x=cv.getContext('2d'),R=rng(hash(c.id+c.name));
 x.fillStyle=p.base;x.fillRect(0,0,W,H);
 const cl=[p.c2||p.base,p.c3||p.c2||p.base],nc=p.t==='concrete'?26:p.t==='solid'?5:12;
 for(let i=0;i<nc;i++){const cx=R()*W,cy=R()*H,r=50+R()*150,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,rgba(cl[i%2],.18+R()*.25));g.addColorStop(1,rgba(cl[i%2],0));x.fillStyle=g;x.fillRect(0,0,W,H)}
 if(p.t==='marble'){vein(x,R,W,H,p.vein,p.vn||5,p.vw||2);if(p.vein2)vein(x,R,W,H,p.vein2,3,1)}
 if(p.t==='trav'){for(let i=0;i<80;i++){x.fillStyle=rgba(i%3?p.vein:(p.c3||p.base),.08+R()*.18);x.fillRect(R()*W-40,R()*H,40+R()*220,1+R()*2.5)}}
 if(p.t==='speck'){const n=1400*(p.dens||1);for(let i=0;i<n;i++){x.fillStyle=rgba(p.chips[i%p.chips.length],.35+R()*.5);x.beginPath();x.arc(R()*W,R()*H,.6+R()*2.2,0,6.3);x.fill()}}
 if(p.t==='concrete'){for(let i=0;i<260;i++){x.fillStyle=rgba('#000000',.05+R()*.08);x.beginPath();x.arc(R()*W,R()*H,.5+R()*1.4,0,6.3);x.fill()}}
 try{const im=x.getImageData(0,0,W,H),d=im.data,k=p.t==='solid'?5:9;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*k;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(im,0,0)}catch(e){}
 return TEX[c.id]=cv;
}
function texRules(){
 let css='';
 DB.colors.forEach(c=>{let u='';if(c.img)u=asset(c.img);else{const key='tx'+c.id+'-'+(c.rev||0);if(!URLS[key]){try{URLS[key]=asURL(c.photo||texCanvas(c).toDataURL('image/jpeg',.88))}catch(e){URLS[key]=''}}u=URLS[key]}if(u)css+=`.tx-${c.id}{background-image:url("${u}")}`});
 let el=$('#texcss');if(!el){el=document.createElement('style');el.id='texcss';document.head.appendChild(el)}
 el.textContent=css;
}
const LOST='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#F0F0EE"/><text x="200" y="156" text-anchor="middle" font-size="20" fill="#767673" font-family="sans-serif">미리보기가 저장되지 않았어요</text></svg>');
function fileSrc(f,th){
 if(f.pdf)return PDFIC;
 if(f.url)return asset(th&&f.th?f.th:f.url);
 if(URLS[f.id])return URLS[f.id];
 let u=LOST;
 try{if(f.src)u=asURL(f.src)}catch(e){u=f.src||LOST}
 return URLS[f.id]=u;
}
function shrink(file,max){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(file)})}
/* ───────── 뼈대·공통 ───────── */
function shell(){
 $('#app').innerHTML=`
 <nav class="side" aria-label="주 메뉴"><div class="brand"><b>EUNSUNG</b><span>WORK</span></div><div class="nav" id="sidenav"></div><div class="side-foot" id="sidefoot"></div></nav>
 <div class="main"><header class="top" id="top"></header><main class="scroll" id="scroll"><div class="page" id="view"></div></main><nav class="tabbar" id="tabbar" aria-label="아래 메뉴"></nav></div>
 <div id="welcome"></div><div id="layer"></div><div id="viewer"></div><div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}
function renderView(){$('#view').innerHTML=V[S.view]();if(S.view==='site')renderPend()}
function renderAll(){renderWelcome();renderChrome();renderView()}
function applyFs(){document.documentElement.dataset.fs=DB.fs||'m'}
function syncHash(){
 if(S.view==='site')return;
 const h=S.view==='sites'&&S.pf.status!=='active'?'sites-'+S.pf.status:S.view;
 try{if(location.hash.slice(1)!==h)location.hash=h}catch(e){}
}
function parseHash(){
 const h=location.hash.slice(1);
 if(h.indexOf('sites-')===0&&ST.some(s=>s.k===h.slice(6)))return ['sites',h.slice(6)];
 return VIEWS.includes(h)?[h,h==='sites'?'active':null]:null;
}
function go(v,fromHash){
 if(!VIEWS.includes(v))v='home';
 closeSheet();S.view=v;S.pending=[];S.draft='';renderAll();$('#scroll').scrollTop=0;
 if(!fromHash)syncHash();
}
function copyText(t,ok){const no=()=>toast('복사가 막혀 있어요. 글자를 길게 눌러 복사해 주세요');try{navigator.clipboard.writeText(t).then(()=>toast(ok||'복사했어요'),no)}catch(e){no()}}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function openSheet(title,body,o){
 o=o||{};const tag=o.form?'form':'div';
 $('#layer').innerHTML=`<div class="backdrop" data-a="closeSheet"><${tag} class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" ${o.form?`data-form="${o.form}" data-id="${o.id||''}" novalidate`:''}>
  <div class="sheet-h"><h2>${esc(title)}</h2><button type="button" class="btn ghost" data-a="closeSheet">${ic('close',20)} 닫기</button></div>
  <div class="sheet-b">${body}</div>
  ${o.form?`<div class="sheet-f"><button type="button" class="btn" data-a="closeSheet">취소</button><button type="submit" class="btn primary">${o.ok||'저장하기'}</button></div>`:(o.foot?`<div class="sheet-f">${o.foot}</div>`:'')}
 </${tag}></div>`;
 if(o.focus){const f=$('#layer input:not([type=checkbox]):not([type=file]),#layer textarea');if(f)f.focus()}
}

/* 폼 부품 */
const nm=id=>id.replace(/^\w+-/,'');
const fld=(id,label,inner,req)=>`<label class="f" for="${id}"><span>${label}${req?'<b class="req">꼭 적어 주세요</b>':''}</span>${inner}</label>`;
const inp=(id,label,val,o)=>{o=o||{};return fld(id,label,`<input id="${id}" name="${nm(id)}" type="${o.type||'text'}" value="${esc(val||'')}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.mode?`inputmode="${o.mode}"`:''} autocomplete="off">`,o.req)};
const sel=(id,label,opts,val,o)=>{o=o||{};return fld(id,label,`<select id="${id}" name="${nm(id)}" ${o.c?`data-c="${o.c}"`:''}>${opts.map(x=>{const a=Array.isArray(x)?x:[x,x];return `<option value="${esc(a[0])}" ${a[0]===val?'selected':''}>${esc(a[1])}</option>`}).join('')}</select>`)};
const area=(id,label,val,o)=>{o=o||{};return fld(id,label,`<textarea id="${id}" name="${nm(id)}" rows="${o.rows||4}" ${o.ph?`placeholder="${esc(o.ph)}"`:''}>${esc(val||'')}</textarea>`,o.req)};
const teamChecks=picked=>TEAMS.map(t=>`<div class="tgroup"><span class="meta">${t}</span><div class="checks">${DB.staff.filter(s=>s.team===t).map(s=>`<label class="chk"><input type="checkbox" name="team" value="${s.id}" id="tm-${s.id}" ${picked.includes(s.id)?'checked':''}><span>${esc(s.name)}</span></label>`).join('')}</div></div>`).join('');
const colorOpts=(mat,val)=>`<option value="">아직 못 정함</option><option value="__etc" ${val==='__etc'?'selected':''}>기타 (직접 입력)</option>`+DB.colors.filter(c=>!mat||mat==='미정'||c.mat===mat).map(c=>`<option value="${c.id}" ${c.id===val?'selected':''}>${esc(c.name)}${c.thick?' '+esc(c.thick):''} (${esc(c.mat)})${stkTxt(c)?' · '+stkTxt(c):''}</option>`).join('');
const siteRows=ps=>`<div class="list">${ps.map(p=>`<button class="row" data-a="openSite" data-id="${p.id}"><span class="row-b"><b>${esc(p.title)}</b><span class="meta num">${esc(keyDate(p))}</span></span>${stl(p.status)}</button>`).join('')}</div>`;

/* ───────── 화면 ───────── */
const V={};

function evRow(e,showDate){
 const p=e.pid?proj(e.pid):null,who=e.who&&e.who.length?staffNames(e.who,2):'';
 const meta=[showDate?fmtS(e.date):'',e.span&&e.span.includes('~')?e.span:'',p?p.region:'',who].filter(Boolean).join(' · ');
 return `<li><button class="row" data-a="${p?'openSite':'openEvent'}" data-id="${p?p.id:e.id}"><span class="ev-l">${e.time?`<b class="num">${esc(e.time)}</b>`:''}${kdl(e.kind)}</span><span class="row-b"><b>${esc(e.title)}</b>${meta?`<span class="meta num">${esc(meta)}</span>`:''}</span>${ic('chev',18)}</button></li>`;
}
const feedRow=f=>`<li><button class="row top" data-a="${f.a}" data-id="${f.id}">${f.auto?`<span class="av sm">${ic('calendar',16)}</span>`:av(f.by,'sm')}<span class="row-b"><span>${f.auto?esc(f.text):`<b>${esc(staff(f.by).name)}</b>님이 ${esc(f.text)}`}</span><span class="meta">${esc(f.ctx)}</span></span><time class="meta num">${rel(f.t)}</time></button></li>`;

V.home=()=>{
 const m=me(),d=new Date(),today=allEvents().filter(e=>e.date===TODAY).sort(byTime);
 const n=k=>today.filter(e=>e.kind===k).length;
 const parts=[n('install')?`시공 ${n('install')}곳`:'',n('measure')?`실측 ${n('measure')}곳`:''].filter(Boolean);
 const head=parts.length?`오늘은 ${parts.join(', ')}이 있어요`:today.length?'오늘은 현장 나가는 일정이 없어요':'오늘은 잡힌 일정이 없어요';
 const cntOf=k=>DB.projects.filter(p=>p.status===k).length;
 const unread=sortedNotices().filter(x=>!x.read.includes(DB.me)),nd=needs();
 return `<header class="hello"><p class="meta num">${d.getMonth()+1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일 · ${esc(m.name)}님</p><h1>${head}</h1></header>
 ${nd.length?`<button class="needbar" data-a="needs"><i class="udot on"></i><span><b>확인이 필요한 현장 ${nd.length}곳</b><span class="meta"> · ${esc(nd[0].m)}${nd.length>1?' 등':''}</span></span>${ic('chev',18)}</button>`:''}
 ${DB.projects.some(p=>!p.sys)?'':startBox()}
 <div class="home">
  <section class="h-sched"><div class="sec-h"><h2>오늘 일정</h2><span class="sec-links"><button class="link" data-a="copyToday">카톡용 복사</button><button class="link" data-a="go" data-v="calendar">달력 보기 ${ic('chev',16)}</button></span></div>
   ${today.length?`<ul class="list">${today.map(e=>evRow(e)).join('')}</ul>`:`<p class="empty box">오늘 잡힌 일정이 없어요.</p>`}</section>
  <section class="h-stats"><div class="sec-h"><h2>진행 현황</h2><button class="link" data-a="go" data-v="sites">현장 전체 ${ic('chev',16)}</button></div>
   <div class="stats">${['inquiry','measure','fab','install'].map(k=>`<button class="stat" data-a="sitesBy" data-k="${k}" aria-label="${stOf(k).n} ${cntOf(k)}곳 보기">${stl(k)}<b class="num">${cntOf(k)}</b><span class="stat-go">보기 ${ic('chev',14)}</span></button>`).join('')}</div></section>
  <section class="h-news"><div class="sec-h"><h2>새 소식</h2><button class="link" data-a="go" data-v="notices">공지 전체 ${ic('chev',16)}</button></div>
   <ul class="list">${unread.map(x=>`<li><button class="row top" data-a="openNotice" data-id="${x.id}"><span class="av sm">${ic('bell',16)}</span><span class="row-b"><b>${esc(x.title)}</b><span class="meta">${esc(x.kind)} · ${esc(staff(x.by).name)} · <em class="un">안 읽음</em></span></span><time class="meta num">${rel(x.at)}</time></button></li>`).join('')}${feed().slice(0,5).map(feedRow).join('')}</ul></section>
 </div>`;
};

/* 현장 */
const RANK=['install','fab','measure','inquiry','done'];
const sortKey=p=>({inquiry:p.inquiryDate,measure:p.measureDate,fab:p.installDate||p.fabEnd,install:p.installDate}[p.status]||'9999');
const siteSort=(a,b)=>(RANK.indexOf(a.status)-RANK.indexOf(b.status))||(a.status==='done'?(b.doneDate||'').localeCompare(a.doneDate||''):sortKey(a).localeCompare(sortKey(b)));
function keyDate(p){
 switch(p.status){
  case'inquiry':return '문의 접수 '+fmtS(p.inquiryDate)+(p.source?' · '+p.source:'');
  case'measure':return !p.measureDate?'실측 날짜 미정':p.measureDate<TODAY?'실측 '+fmtS(p.measureDate)+' 완료 · 도면 대기':'실측 '+fmtS(p.measureDate)+' '+(p.measureTime||'');
  case'fab':return (p.fabStart?'가공 '+range(p.fabStart,p.fabEnd)+' · ':'')+(p.installDate?'시공 '+range(p.installDate,p.installEnd)+' '+(p.installTime||''):'시공 날짜 미정');
  case'install':return p.installDate?'시공 '+range(p.installDate,p.installEnd)+' '+(p.installTime||''):'시공 날짜 미정';
  default:return '완료 '+fmtS(p.doneDate);
 }
}
function dchip(p){
 const d={measure:p.measureDate,fab:p.installDate,install:p.installDate}[p.status];
 if(!d)return'';
 const n=dayDiff(d,TODAY),what=p.status==='measure'?'실측':'시공';
 if(p.status==='install'&&n<=0)return (p.installEnd||p.installDate)>=TODAY?`<span class="dday hot">오늘 시공</span>`:'';
 if(n<0)return p.status==='measure'?`<span class="dday">도면 대기</span>`:`<span class="dday late">${what} 날짜 지남</span>`;
 return `<span class="dday ${n<=1?'hot':''}">${what} ${n===0?'오늘':n===1?'내일':n+'일 뒤'}</span>`;
}
function siteRow(p){
 const c=color(p.color);
 return `<li><button class="site" data-a="openSite" data-id="${p.id}">
  <span class="row-b"><b>${esc(p.title)}</b><span class="meta">${esc([p.region,p.item,p.team.length?staffNames(p.team,2):'담당자 미정'].filter(Boolean).join(' · '))}</span></span>
  <span class="site-c">${c?sw(c.id,'sm')+`<span>${esc(c.name)}${c.thick?' '+esc(c.thick):''}</span>`:p.colorText?`<span>${esc((p.mat?p.mat+' · ':'')+p.colorText)}</span>`:`<span class="tbd">${esc(p.mat?p.mat+' · 컬러 미정':'소재 미정')}</span>`}</span>
  <span class="site-d num">${esc(keyDate(p))}</span>
  ${dchip(p)||'<span class="dday"></span>'}
  ${ic('chev',18)}</button></li>`;
}
const bcard=p=>{const c=color(p.color);return `<button class="bcard" data-a="openSite" data-id="${p.id}"><b>${esc(p.title)}</b><span class="meta">${esc([p.region,p.item].filter(Boolean).join(' · '))}</span>${c?`<span class="site-c">${sw(c.id,'sm')}<span>${esc(c.name)}</span></span>`:p.colorText?`<span class="site-c"><span>${esc(p.colorText)}</span></span>`:''}<span class="meta num">${esc(keyDate(p))}</span>${dchip(p)}</button>`};
function sitesFiltered(){
 const f=S.pf,q=f.q.trim().toLowerCase();
 let a=DB.projects.filter(p=>f.status==='active'?p.status!=='done':p.status===f.status);
 if(q)a=a.filter(p=>[p.title,p.client,p.region,p.addr,p.item,p.mat,(color(p.color)||{}).name||p.colorText||''].join(' ').toLowerCase().includes(q));
 return a.sort(siteSort);
}
function sitesList(){
 const a=sitesFiltered(),f=S.pf;
 if(!a.length)return `<p class="empty box">조건에 맞는 현장이 없어요.</p>`;
 if(f.mode==='board')return `<div class="board">${ST.filter(s=>f.status==='active'?s.k!=='done':s.k===f.status).map(s=>{const g=a.filter(p=>p.status===s.k);return `<section class="bcol"><h3>${stl(s.k)}<span class="num">${g.length}</span></h3>${g.map(bcard).join('')||'<p class="meta">없음</p>'}</section>`}).join('')}</div>`;
 return RANK.map(k=>[k,a.filter(p=>p.status===k)]).filter(g=>g[1].length).map(g=>`<section class="grp"><h3 class="grp-h">${stl(g[0])}<span class="num">${g[1].length}</span></h3><ul class="list">${g[1].map(siteRow).join('')}</ul></section>`).join('');
}
V.sites=()=>{
 const f=S.pf,cnt=k=>DB.projects.filter(p=>k==='active'?p.status!=='done':p.status===k).length;
 const chips=[['active','진행 중']].concat(ST.map(s=>[s.k,s.n]));
 return `<header class="pg-h"><div><h1>현장</h1><p class="sub">문의부터 시공 완료까지, 현장 하나에 이야기를 모두 모읍니다.</p></div><button class="btn primary" data-a="newSite">${ic('plus',18)} 문의·현장 등록</button></header>
 <div class="tools"><label class="search" for="q-sites">${ic('search',18)}<input id="q-sites" type="search" data-i="qSites" value="${esc(f.q)}" placeholder="현장 이름, 지역, 고객, 컬러로 찾기" aria-label="현장 찾기"></label>
  <div class="seg" role="group" aria-label="보는 방식"><button class="${f.mode==='list'?'on':''}" data-a="siteMode" data-m="list">목록</button><button class="${f.mode==='board'?'on':''}" data-a="siteMode" data-m="board">보드</button></div></div>
 <div class="chips" role="group" aria-label="단계 고르기">${chips.map(c=>`<button class="chip ${f.status===c[0]?'on':''}" data-a="siteFilter" data-k="${c[0]}">${c[1]} <span class="num">${cnt(c[0])}</span></button>`).join('')}</div>
 <div id="vlist">${sitesList()}</div>`;
};

const thumb=(p,f)=>f.pdf?`<a class="th ${f.kind} pdf" href="${esc(asset(f.url))}" target="_blank" rel="noopener" aria-label="${esc(f.name)} PDF 열기"><img src="${PDFIC}" alt=""><span>${f.kind==='drawing'?'도면':'사진'} · ${esc(f.name)}</span></a>`:`<button class="th ${f.kind}" data-a="view" data-pid="${p.id}" data-fid="${f.id}" aria-label="${esc(f.name)} 크게 보기"><img src="${fileSrc(f,1)}" alt="" loading="lazy"><span>${f.kind==='drawing'?'도면':'사진'} · ${esc(f.name)}</span></button>`;
function logHTML(p){
 let a=p.log.slice();
 if(S.logf!=='all')a=a.filter(l=>l.kind==='post'&&l.files.some(x=>x.kind===S.logf));
 if(S.logOrder==='desc')a.reverse();
 if(!a.length)return `<p class="empty">여기에 해당하는 기록이 아직 없어요.</p>`;
 return `<ol class="tl">${a.map(l=>l.kind==='status'
  ?`<li class="tl-s"><div class="tl-sh"><i class="dot d-${l.to}"></i><b>${STLOG[l.to]}</b><span class="meta num">${l.auto?fmtDate(l.t)+' · 일정에 맞춰 자동':fmtDT(l.t)+' · '+esc(staff(l.by).name)}</span></div>${l.text?`<p>${esc(l.text)}</p>`:''}</li>`
  :`<li class="tl-p">${av(l.by,'sm')}<div class="tl-b"><div class="tl-h"><b>${esc(staff(l.by).name)}</b><span class="meta">${esc(staff(l.by).team)}</span><time class="meta num">${l.sys?'홈페이지 시공 사례':fmtDT(l.t)}</time>${l.sys?'':`<button type="button" class="mini" data-a="delLog" data-pid="${p.id}" data-id="${l.id}">지우기</button>`}</div>${l.text?`<p>${esc(l.text)}</p>`:''}${l.files.length?`<div class="thumbs">${l.files.map(f=>thumb(p,f)).join('')}</div>`:''}</div></li>`).join('')}</ol>`;
}
const composer=p=>`<form class="composer" data-form="post" data-id="${p.id}" id="composer">
 <label for="post-text" class="sr">현장 기록 남기기</label>
 <textarea id="post-text" name="text" rows="3" data-i="draft" placeholder="현장 소식을 남겨 주세요. 예) 타공 위치 변경, 자재 입고, 고객 요청">${esc(S.draft)}</textarea>
 <div id="pend" class="thumbs"></div>
 <div class="composer-f">
  <label class="btn sm"><input type="file" accept="image/*" multiple class="sr" data-c="pick" data-kind="photo" id="pick-photo">${ic('camera',18)} 사진</label>
  <label class="btn sm"><input type="file" accept="image/*,application/pdf" multiple class="sr" data-c="pick" data-kind="drawing" id="pick-dwg">${ic('file',18)} 도면</label>
  <button class="btn sm primary" type="submit">올리기</button>
 </div></form>`;

const autoNote=p=>{
 if(p.pin)return '자동 넘김을 멈춰 뒀어요. 일정을 바꾸면 다시 일정대로 넘어갑니다.';
 switch(p.status){
  case'inquiry':return '실측 날짜를 잡으면 자동으로 실측 단계가 됩니다.';
  case'measure':return !p.measureDate?'실측 날짜를 잡아 주세요.':'도면을 올리면 자동으로 가공 단계가 됩니다.';
  case'fab':return p.installDate?fmtS(p.installDate)+'에 자동으로 시공 단계가 됩니다.':'시공 날짜를 잡으면 그날 자동으로 시공 단계가 됩니다.';
  case'install':return '시공 사진을 올리면 완료로 바꿀지 한 번 물어봅니다.';
  default:return '시공까지 모두 끝난 현장입니다.';
 }
};
V.site=()=>{
 const p=proj(S.pid);if(!p)return `<p class="empty box">현장을 찾을 수 없어요.</p>`;
 const c=color(p.color),cur=stOf(p.status),nx=NEXT[p.status],files=allFiles(p),dws=files.filter(f=>f.kind==='drawing'),phs=files.filter(f=>f.kind==='photo');
 const dates=[p.inquiryDate,p.measureDate,p.fabStart,p.installDate,p.doneDate],tbd='<span class="tbd">미정</span>';
 return `
 <div class="d-top"><button class="btn ghost" data-a="back">${ic('back',18)} ${BACKN[S.back]||'뒤로'}</button><span class="d-acts"><button class="btn sm primary d-only" data-a="toComposer">글·사진 올리기</button><button class="btn sm" data-a="editSite" data-id="${p.id}">정보 수정</button></span></div>
 <header class="d-h">${stl(p.status)}<h1>${esc(p.title)}</h1><p class="sub">${esc([p.region,p.item,p.mat].filter(Boolean).join(' · '))}</p></header>
 <section class="card">
  <ol class="steps" aria-label="진행 단계">${STEPS.map((n,i)=>{const dn=p.status==='done'||i<cur.step,now=!dn&&i===cur.step;return `<li class="${dn?'done':now?'now':''}"><span class="sdot">${dn?ic('check',14):i+1}</span><span class="sl">${n}</span><span class="sd num">${fmtMD(dates[i])}</span></li>`}).join('')}</ol>
  <div class="next"><p class="auto-note">${ic(p.status==='done'?'check':'calendar',18)}<span>${esc(autoNote(p))}</span></p><span class="next-b">${nx?`<button class="btn sm" data-a="advance" data-id="${p.id}">지금 넘기기</button>`:''}<button class="btn sm ghost" data-a="pickStatus" data-id="${p.id}">단계 직접 바꾸기</button></span></div>
 </section>
 <div class="d-grid">
  <div class="d-a">
   <section class="card"${p.sys&&!p.measureDate&&!p.installDate?' hidden':''}><div class="sec-h"><h2>일정</h2><button class="link" data-a="editSched" data-id="${p.id}">일정 변경</button></div>
    <dl class="kv"><dt>실측</dt><dd class="num">${p.measureDate?fmtDate(p.measureDate)+' '+esc(p.measureTime||''):tbd}</dd><dt>가공</dt><dd class="num">${range(p.fabStart,p.fabEnd)||tbd}</dd><dt>시공</dt><dd class="num">${p.installDate?range(p.installDate,p.installEnd)+' '+esc(p.installTime||''):tbd}</dd></dl>
   </section>
   <section class="card"><div class="sec-h"><h2>현장 정보</h2></div>
    <dl class="kv">
     ${p.addr?`<dt>주소</dt><dd>${esc(p.addr)} <button class="mini" data-a="copy" data-t="${esc(p.addr)}">복사</button></dd>`:''}
     ${p.client?`<dt>고객</dt><dd>${esc(p.client)}</dd>`:''}
     ${p.phone?`<dt>연락처</dt><dd><a class="tel num" href="tel:${tel(p.phone)}">${esc(p.phone)}</a> <button class="mini" data-a="copy" data-t="${esc(p.phone)}">복사</button></dd>`:''}
     <dt>품목</dt><dd>${esc(p.item||'미정')}</dd>
     <dt>소재·컬러</dt><dd>${c?`<button class="colorlink" data-a="openColor" data-id="${c.id}">${sw(c.id,'sm')}<span>${esc(p.mat)} · ${esc(c.name)}${c.thick?' '+esc(c.thick):''}</span></button>${p.status!=='done'&&hasStk(c)?` <button class="mini" data-a="openStock" data-id="${c.id}">${stkTxt(c)}</button>`:''}`:p.colorText?esc((p.mat?p.mat+' · ':'')+p.colorText):esc(p.mat||'소재 미정')+' <span class="tbd">· 컬러 미정</span>'}</dd>
     ${p.source?`<dt>문의 경로</dt><dd>${esc(p.source)}</dd>`:''}
     <dt>등록</dt><dd>${esc(staff(p.by).name)}${p.inquiryDate?` · <span class="num">${fmtDate(p.inquiryDate)}</span>`:p.sys?' · 홈페이지 시공 사례':''}</dd>
    </dl>
    ${p.status==='done'?`<label class="switch" for="sc-${p.id}"><input type="checkbox" id="sc-${p.id}" data-c="showcase" data-id="${p.id}" ${p.showcase?'checked':''}><span>시공 사례에 올리기</span></label>`:''}
   </section>
  </div>
  <div class="d-main">
   ${files.length?`<section><div class="sec-h"><h2>도면 <span class="n num">${dws.length}</span> · 사진 <span class="n num">${phs.length}</span></h2><span class="meta">누르면 크게 보여요</span></div>
    ${dws.length?`<div class="strip">${dws.slice().reverse().map(f=>thumb(p,f)).join('')}</div>`:''}${phs.length?`<div class="strip">${phs.slice().reverse().map(f=>thumb(p,f)).join('')}</div>`:''}</section>`:''}
   <section><div class="sec-h"><h2>진행 기록</h2></div>
    <div class="logtools"><div class="chips" role="group" aria-label="기록 골라 보기">${[['all','전체'],['drawing','도면만'],['photo','사진만']].map(a=>`<button class="chip ${S.logf===a[0]?'on':''}" data-a="logFilter" data-k="${a[0]}">${a[1]}</button>`).join('')}</div>
     <div class="seg" role="group" aria-label="순서"><button class="${S.logOrder==='asc'?'on':''}" data-a="logOrder" data-k="asc">처음부터</button><button class="${S.logOrder==='desc'?'on':''}" data-a="logOrder" data-k="desc">최신부터</button></div></div>
    ${S.logOrder==='desc'?composer(p):''}
    <div id="log">${logHTML(p)}</div>
    ${S.logOrder==='asc'?composer(p):''}
   </section>
  </div>
  <div class="d-b">
   <section class="card"><div class="sec-h"><h2>담당자 <span class="n num">${p.team.length}</span></h2></div>
    ${p.team.length?`<ul class="people">${p.team.map(id=>{const s=staff(id);return `<li>${av(id)}<span class="pp"><b>${esc(s.name)}</b><span class="meta">${esc(s.team)} · ${esc(s.role)}</span><span class="meta num">${esc(s.phone)}</span></span><a class="btn sm" href="tel:${tel(s.phone)}" aria-label="${esc(s.name)}에게 전화">전화</a></li>`}).join('')}</ul>`:`<p class="empty">아직 담당자가 없어요. '정보 수정'에서 정해 주세요.</p>`}
   </section>
  </div>
 </div>
 <button class="btn primary fab" data-a="toComposer">${ic('edit',18)} 글·사진 올리기</button>`;
};

/* 일정 */
V.calendar=()=>{
 const c=S.cal,y=Number(c.ym.slice(0,4)),m=Number(c.ym.slice(5,7));
 const evs=allEvents().filter(e=>c.kinds[e.kind]),byDate={};
 evs.forEach(e=>{(byDate[e.date]=byDate[e.date]||[]).push(e)});
 const head=`<header class="pg-h"><div><h1>일정</h1><p class="sub">실측, 가공, 시공 날짜를 한눈에 봅니다.</p></div><button class="btn primary" data-a="newEvent">${ic('plus',18)} 일정 추가</button></header>
 <div class="tools"><div class="seg" role="group" aria-label="보는 방식"><button class="${c.mode==='month'?'on':''}" data-a="calMode" data-m="month">달력</button><button class="${c.mode==='list'?'on':''}" data-a="calMode" data-m="list">목록</button></div>
  <div class="chips" role="group" aria-label="종류 골라 보기">${Object.keys(EV).map(k=>`<button class="chip tog ${c.kinds[k]?'on':''}" data-a="calKind" data-k="${k}" aria-pressed="${c.kinds[k]?'true':'false'}"><i class="dot d-${k}"></i>${EV[k]}</button>`).join('')}</div></div>`;
 if(c.mode==='list'){
  const days=Object.keys(byDate).filter(d=>d>=TODAY).sort().slice(0,21);
  return head+(days.length?days.map(d=>`<section class="dayblock"><h3 class="mini-h num">${d===TODAY?'오늘 · ':d===D(1)?'내일 · ':''}${fmtDate(d)}</h3><ul class="list">${byDate[d].sort(byTime).map(e=>evRow(e)).join('')}</ul></section>`).join(''):`<p class="empty box">앞으로 잡힌 일정이 없어요.</p>`);
 }
 const first=new Date(y,m-1,1).getDay(),days=new Date(y,m,0).getDate(),tail=(7-((first+days)%7))%7;
 let cells='';
 for(let i=0;i<first;i++)cells+='<span class="cal-x"></span>';
 for(let d=1;d<=days;d++){
  const ds=c.ym+'-'+pad(d),es=(byDate[ds]||[]).slice().sort(byKind),wd=(first+d-1)%7;
  const main=es.filter(e=>e.kind!=='fab'),fabN=es.length-main.length,kinds=es.map(e=>e.kind).filter((k,i,arr)=>arr.indexOf(k)===i);
  cells+=`<button class="cal-d ${ds===TODAY?'today':''} ${ds===c.sel?'sel':''} ${wd===0?'sun':''}" data-a="calSel" data-d="${ds}" aria-label="${m}월 ${d}일, 일정 ${es.length}건"><span class="dn num">${d}</span><span class="dots">${kinds.map(k=>`<i class="dot d-${k}"></i>`).join('')}</span><span class="chipsx">${main.slice(0,2).map(e=>`<span class="cc"><i class="dot d-${e.kind}"></i><span>${esc(e.title)}</span></span>`).join('')}${main.length>2?`<span class="more">외 ${main.length-2}건</span>`:''}${fabN?`<span class="cc"><i class="dot d-fab"></i><span>가공 ${fabN}건</span></span>`:''}</span></button>`;
 }
 for(let i=0;i<tail;i++)cells+='<span class="cal-x"></span>';
 const selEv=(byDate[c.sel]||[]).sort(byTime);
 return head+`<div class="cal-wrap">
  <section class="cal"><div class="cal-h"><button class="btn ghost" data-a="calNav" data-n="-1" aria-label="이전 달">${ic('back',20)}</button><b class="num">${y}년 ${m}월</b><button class="btn ghost" data-a="calNav" data-n="1" aria-label="다음 달">${ic('chev',20)}</button><button class="btn sm" data-a="calToday">오늘</button></div>
   <div class="cal-w">${WD.map((w,i)=>`<span class="${i===0?'sun':''}">${w}</span>`).join('')}</div><div class="cal-g">${cells}</div></section>
  <section><div class="sec-h"><h2 class="num">${c.sel===TODAY?'오늘 · ':''}${fmtDate(c.sel)}</h2><button class="link" data-a="newEvent">${ic('plus',16)} 이 날 추가</button></div>
   ${selEv.length?`<ul class="list">${selEv.map(e=>evRow(e)).join('')}</ul>`:`<p class="empty box">이 날은 잡힌 일정이 없어요.</p>`}</section>
 </div>`;
};

/* 공지 */
const noticeRow=n=>{const read=n.read.includes(DB.me),body=n.body.replace(/\s+/g,' ');return `<li><button class="row top" data-a="openNotice" data-id="${n.id}"><span class="udot ${read?'':'on'}"></span><span class="row-b"><b>${esc(n.title)}</b><span class="ex">${esc(body.slice(0,64))}${body.length>64?'…':''}</span><span class="meta num">${n.pin?'맨 위 고정 · ':''}${esc(n.kind)} · ${esc(staff(n.by).name)} · ${fmtDate(n.at)} · 확인 ${n.read.length}/${DB.staff.length}명${read?'':' · <em class="un">안 읽음</em>'}</span></span></button></li>`};
V.notices=()=>{
 const a=sortedNotices().filter(n=>S.nf==='all'||n.kind===S.nf);
 return `<header class="pg-h"><div><h1>공지·소식</h1><p class="sub">읽고 나서 '확인했어요'를 누르면, 누가 봤는지 모두가 알 수 있어요.</p></div><button class="btn primary" data-a="newNotice">${ic('plus',18)} 글쓰기</button></header>
 <div class="chips" role="group" aria-label="종류 고르기">${[['all','전체']].concat(NKINDS.map(k=>[k,k])).map(c=>`<button class="chip ${S.nf===c[0]?'on':''}" data-a="noticeFilter" data-k="${c[0]}">${c[1]}</button>`).join('')}</div>
 ${a.length?`<ul class="list">${a.map(noticeRow).join('')}</ul>`:'<p class="empty box">올라온 글이 없어요.</p>'}`;
};
function openNotice(id){
 const n=DB.notices.find(x=>x.id===id);if(!n)return;
 const read=n.read.includes(DB.me),rest=DB.staff.filter(s=>!n.read.includes(s.id));
 openSheet(n.kind,`
  <h1>${esc(n.title)}</h1>
  ${byline(n.by,fmtDT(n.at))}
  <p class="nbody">${esc(n.body)}</p>
  <button class="btn big ${read?'':'primary'}" data-a="ack" data-id="${n.id}">${ic('check',18)} ${read?'확인했어요 · 다시 누르면 취소':'확인했어요'}</button>
  <div><h3 class="mini-h">확인한 사람 <span class="num">${n.read.length}명</span></h3><div class="nlist">${n.read.map(i=>`<span class="tag">${esc(staff(i).name)}</span>`).join('')||'<span class="meta">아직 없어요</span>'}</div></div>
  <div><h3 class="mini-h">아직 확인하지 않은 사람 <span class="num">${rest.length}명</span></h3><div class="nlist">${rest.map(s=>`<span class="tag off">${esc(s.name)}</span>`).join('')||'<span class="meta">모두 확인했어요</span>'}</div></div>`,
  {foot:`${delBtn('notices',n.id)}<button class="btn" data-a="editNotice" data-id="${n.id}">고치기</button><button class="btn" data-a="closeSheet">닫기</button>`});
}
function noticeForm(n){
 const e=n||{kind:'공지',title:'',body:'',pin:false};
 openSheet(n?'글 고치기':'공지·소식 쓰기',`${sel('nf-kind','종류',NKINDS,e.kind)}${inp('nf-title','제목',e.title,{req:1})}${area('nf-body','내용',e.body,{rows:7,req:1})}
  <label class="switch" for="nf-pin"><input type="checkbox" id="nf-pin" name="pin" ${e.pin?'checked':''}><span>목록 맨 위에 고정하기</span></label>`,{form:'notice',id:n?n.id:'',ok:n?'저장하기':'올리기',focus:!n});
}

/* 시공 사례 */
function casesList(){
 const f=S.caf,q=f.q.trim().toLowerCase();
 const a=DB.projects.filter(p=>p.status==='done'&&p.showcase&&(f.mat==='전체'||p.mat===f.mat)&&(!q||[p.title,p.region,p.item,p.mat,(color(p.color)||{}).name||p.colorText||''].join(' ').toLowerCase().includes(q))).sort((x,y)=>(y.doneDate||'').localeCompare(x.doneDate||''));
 if(!a.length)return `<p class="empty box">조건에 맞는 시공 사례가 없어요.</p>`;
 return `<div class="gal">${a.map(p=>{const hs=allFiles(p).filter(x=>x.kind==='photo'),c=color(p.color);
  return `<button class="case" data-a="openCase" data-id="${p.id}"><span class="case-img">${hs[0]?`<img src="${fileSrc(hs[0],1)}" alt="" loading="lazy">`:`<span class="noimg tx-${p.color}"></span>`}<span class="c-n num">사진 ${hs.length}</span></span>
  <span class="case-b"><b>${esc(p.title)}</b><span class="meta num">${esc([p.region,fmtDate(p.doneDate)].filter(Boolean).join(' · '))}</span><span class="site-c">${sw(p.color,'sm')}<span>${esc(p.mat)}${c?' · '+esc(c.name):p.colorText?' · '+esc(p.colorText):''}</span></span><span class="meta">${esc(staff(uploader(p)).name)} 올림</span></span></button>`}).join('')}</div>`;
}
V.cases=()=>`<header class="pg-h"><div><h1>시공 사례</h1><p class="sub">시공을 마치고 사진을 올린 현장이 자동으로 모입니다.</p></div><button class="btn primary" data-a="newCase">${ic('plus',18)} 지난 사례 등록</button></header>
 <div class="tools"><label class="search" for="q-cases">${ic('search',18)}<input id="q-cases" type="search" data-i="qCases" value="${esc(S.caf.q)}" placeholder="지역, 컬러, 현장 이름으로 찾기" aria-label="시공 사례 찾기"></label></div>
 <div class="chips" role="group" aria-label="소재 고르기">${['전체'].concat(MATS).map(m=>`<button class="chip ${S.caf.mat===m?'on':''}" data-a="caseFilter" data-k="${m}">${m}</button>`).join('')}</div>
 <div id="vlist">${casesList()}</div>`;

/* 컬러·샘플 */
function colorsList(){
 const f=S.cf,q=f.q.trim().toLowerCase(),bk=DB.books.find(b=>b.id===f.book);
 const a=DB.colors.filter(c=>(f.mat==='전체'||c.mat===f.mat)&&(f.tone==='전체'||c.tone===f.tone)&&(!f.book||c.books.includes(f.book))&&(!q||[c.name,c.code,c.en,c.collection,c.mat,c.tone,c.fin,c.note].join(' ').toLowerCase().includes(q)));
 return (bk?`<p class="filt"><span>샘플북 <b>${esc(bk.name)}</b>만 보는 중</span><button class="mini" data-a="clearBook">전체 컬러 보기</button></p>`:'')
  +(a.length?`<div class="swgrid">${a.map(c=>`<button class="swc" data-a="openColor" data-id="${c.id}"><span class="swbig tx-${c.id}"></span><b>${esc(c.name)}</b><span class="meta num">${esc([c.code,c.mat].filter(Boolean).join(' · '))}</span></button>`).join('')}</div>`:`<p class="empty box">조건에 맞는 컬러가 없어요.</p>`);
}
V.colors=()=>{
 const f=S.cf;
 return `<header class="pg-h"><div><h1>컬러·샘플</h1><p class="sub">샘플북을 꺼내지 않아도 여기서 바로 찾습니다.</p></div><button class="btn primary" data-a="newColor">${ic('plus',18)} 컬러 등록</button></header>
 <div class="tools"><div class="seg" role="group" aria-label="보는 방식"><button class="${f.tab==='colors'?'on':''}" data-a="colorTab" data-k="colors">컬러</button><button class="${f.tab==='books'?'on':''}" data-a="colorTab" data-k="books">샘플북</button></div>
  ${f.tab==='colors'?`<label class="search" for="q-colors">${ic('search',18)}<input id="q-colors" type="search" data-i="qColors" value="${esc(f.q)}" placeholder="컬러 이름, 코드로 찾기" aria-label="컬러 찾기"></label>`:''}</div>
 ${f.tab==='colors'?`<div class="chips" role="group" aria-label="소재와 색 계열 고르기">${['전체'].concat(MATS).map(m=>`<button class="chip ${f.mat===m?'on':''}" data-a="colorMat" data-k="${m}">${m==='전체'?'소재 전체':m}</button>`).join('')}</div>
  <div class="chips" role="group" aria-label="색 계열 고르기">${['전체'].concat(TONES).map(m=>`<button class="chip ${f.tone===m?'on':''}" data-a="colorTone" data-k="${m}">${m==='전체'?'색 전체':m}</button>`).join('')}</div>
  <div id="vlist">${colorsList()}</div>`
 :`<div class="books">${DB.books.map(b=>{const cs=DB.colors.filter(c=>c.books.includes(b.id));return `<button class="case" data-a="openBook" data-id="${b.id}"><span class="bookcover">${cs.slice(0,4).map(c=>`<i class="tx-${c.id}"></i>`).join('')}</span><span class="case-b"><b>${esc(b.name)}</b><span class="meta">컬러 <span class="num">${cs.length}</span>개 · ${esc(b.note)}</span><span class="meta">${esc(staff(b.by).name)} · ${rel(b.at)}</span></span></button>`}).join('')}</div>`}`;
};
const TONEBASE={'화이트':['#F3F1EC','#E4E2DC','#8A8D91'],'베이지':['#D9C9AE','#CBB896','#A88E66'],'그레이':['#9C9EA0','#878A8D','#E2E2E0'],'블랙':['#1E1F22','#2A2C30','#E6E6E3']};
const mkTx=(tone,pat)=>{const t=TONEBASE[tone]||TONEBASE['화이트'];return pat==='마블'?{t:'marble',base:t[0],c2:t[1],vein:t[2],vn:5,vw:2}:pat==='알갱이'?{t:'speck',base:t[0],chips:[t[1],t[2]],dens:1}:pat==='콘크리트'?{t:'concrete',base:t[0],c2:t[1]}:{t:'solid',base:t[0],c2:t[1]}};
function colorForm(c){
 const e=c||{name:'',code:'',mat:'포세린',tone:'화이트',fin:'',thick:'',size:'',note:'',books:[]};S.colorPhoto='';
 openSheet(c?'컬러 고치기':'컬러 등록',`<div class="row2">${inp('cf-name','컬러 이름',e.name,{req:1})}${inp('cf-code','코드',e.code,{ph:'예) ST110'})}</div>
  <div class="row2">${sel('cf-mat','소재',MATS,e.mat)}${sel('cf-tone','색 계열',TONES,e.tone)}</div>
  <div class="row2">${sel('cf-fin','마감',[['','적지 않음'],'유광','무광'],e.fin||'')}${c?'':sel('cf-pat','무늬',['마블','단색','알갱이','콘크리트'],'마블')}</div>
  <div class="row2">${inp('cf-thick','두께',e.thick,{ph:'예) 12T'})}${inp('cf-size','규격',e.size,{ph:'예) 1600×3200'})}</div>
  <fieldset><legend>샘플북</legend><div class="checks">${DB.books.map(b=>`<label class="chk"><input type="checkbox" name="books" value="${b.id}" id="bk-${b.id}" ${e.books.includes(b.id)?'checked':''}><span>${esc(b.name)}</span></label>`).join('')}</div></fieldset>
  ${area('cf-note','특징·주의할 점',e.note,{rows:3})}
  <div class="f"><span>샘플 사진</span><label class="btn"><input type="file" accept="image/*" class="sr" data-c="colorPhoto" id="cf-photo">${ic('camera',18)} 사진 고르기</label><span class="meta" id="cf-photo-msg">사진이 없으면 색 계열과 무늬에 맞춘 그림으로 보여 줍니다.</span></div>`,{form:'color',id:c?c.id:'',ok:c?'저장하기':'등록하기'});
}

/* 용어 사전 */
function termsList(){
 const f=S.gf,q=f.q.trim().toLowerCase();
 const a=DB.terms.filter(t=>(f.cat==='전체'||t.cat===f.cat)&&(!q||[t.term,t.alias,t.mean].join(' ').toLowerCase().includes(q))).sort((x,y)=>x.term.localeCompare(y.term,'ko'));
 if(!a.length)return `<p class="empty box">찾는 용어가 없어요. '용어 추가·물어보기'로 올려 보세요.</p>`;
 return `<div class="terms">${a.map(t=>`<article class="term"><div class="term-h"><b>${esc(t.term)}</b>${t.alias?`<span class="meta">${esc(t.alias)}</span>`:''}${t.mean?'':'<em class="un">뜻을 알려 주세요</em>'}</div>
  ${t.mean?`<p>${esc(t.mean)}</p>`:`<p class="tbd">아직 뜻이 적혀 있지 않아요. 아는 분이 적어 주세요.</p>`}${t.ex?`<p class="ex">예) ${esc(t.ex)}</p>`:''}
  <div class="term-f"><span class="meta">${esc(t.cat)} · ${esc(staff(t.by).name)} ${t.mean?'정리':'질문'}</span><button class="mini" data-a="editTerm" data-id="${t.id}">${t.mean?'고치기':'뜻 적기'}</button></div></article>`).join('')}</div>`;
}
V.glossary=()=>`<header class="pg-h"><div><h1>용어 사전</h1><p class="sub">현장에서 쓰는 말을 쉬운 말로 풀어 둡니다. 모르는 말은 물어보세요.</p></div><button class="btn primary" data-a="newTerm">${ic('plus',18)} 용어 추가·물어보기</button></header>
 <div class="tools"><label class="search" for="q-terms">${ic('search',18)}<input id="q-terms" type="search" data-i="qTerms" value="${esc(S.gf.q)}" placeholder="용어나 뜻으로 찾기" aria-label="용어 찾기"></label></div>
 <div class="chips" role="group" aria-label="분류 고르기">${['전체'].concat(CATS).map(m=>`<button class="chip ${S.gf.cat===m?'on':''}" data-a="termCat" data-k="${m}">${m}</button>`).join('')}</div>
 <div id="vlist">${termsList()}</div>`;
function termForm(t){
 const e=t||{term:'',alias:'',cat:'현장',mean:'',ex:''};
 openSheet(t?'용어 고치기':'용어 추가·물어보기',`${inp('tf-term','용어',e.term,{req:1,ph:'예) 젠다이'})}
  <div class="row2">${inp('tf-alias','다른 말',e.alias,{ph:'같은 뜻으로 쓰는 말'})}${sel('tf-cat','분류',CATS,e.cat)}</div>
  ${area('tf-mean','뜻',e.mean,{rows:4,ph:'뜻을 모르면 비워 두세요. 아는 사람이 채워 줍니다.'})}
  ${inp('tf-ex','이렇게 써요',e.ex,{ph:'현장에서 쓰는 예'})}${t?delBtn('terms',t.id,'이 용어 지우기'):''}`,{form:'term',id:t?t.id:'',ok:t?'저장하기':'올리기',focus:!t});
}

/* 연락처 */
function staffList(){
 const f=S.tf,q=f.q.trim().toLowerCase();
 const a=DB.staff.filter(s=>(f.team==='전체'||s.team===f.team)&&(!q||[s.name,s.team,s.role,s.phone,s.note].join(' ').toLowerCase().includes(q)));
 if(!a.length)return `<p class="empty box">찾는 사람이 없어요.</p>`;
 return TEAMS.map(t=>{const g=a.filter(s=>s.team===t);return g.length?`<section class="grp"><h3 class="grp-h">${t}<span class="num">${g.length}</span></h3><div class="list">${g.map(s=>`<div class="crow"><button class="crow-m" data-a="openStaff" data-id="${s.id}">${av(s.id)}<span class="pp"><b>${esc(s.name)} <small>${esc(s.role)}</small></b><span class="num">${esc(s.phone)}</span></span></button><a class="btn sm" href="tel:${tel(s.phone)}" aria-label="${esc(s.name)}에게 전화">전화</a></div>`).join('')}</div></section>`:''}).join('');
}
V.contacts=()=>`<header class="pg-h"><div><h1>연락처</h1><p class="sub">직원 <span class="num">${DB.staff.length}</span>명. 이름을 누르면 맡은 일과 현장이 보여요.</p></div><button class="btn primary" data-a="newStaff">${ic('plus',18)} 직원 등록</button></header>
 <div class="tools"><label class="search" for="q-staff">${ic('search',18)}<input id="q-staff" type="search" data-i="qStaff" value="${esc(S.tf.q)}" placeholder="이름, 팀, 맡은 일, 전화번호로 찾기" aria-label="직원 찾기"></label></div>
 <div class="chips" role="group" aria-label="팀 고르기">${['전체'].concat(TEAMS).map(m=>`<button class="chip ${S.tf.team===m?'on':''}" data-a="staffTeam" data-k="${m}">${m}</button>`).join('')}</div>
 <div id="vlist">${staffList()}</div>`;
function openStaff(id){
 const s=staff(id),ps=DB.projects.filter(p=>p.status!=='done'&&p.team.includes(id)).sort(siteSort);
 openSheet('연락처',`<div class="who">${av(id,'lg')}<div><h1>${esc(s.name)}</h1><p class="sub">${esc(s.team)} · ${esc(s.role)}</p></div></div>
  <p class="bigtel num">${esc(s.phone)}</p>
  <div class="row2"><a class="btn primary big" href="tel:${tel(s.phone)}">${ic('phone',18)} 전화 걸기</a><button class="btn big" data-a="copy" data-t="${esc(s.phone)}">${ic('copy',18)} 번호 복사</button></div>
  ${s.note?`<dl class="kv"><dt>맡은 일</dt><dd>${esc(s.note)}</dd></dl>`:''}
  <div><h3 class="mini-h">지금 맡은 현장 <span class="num">${ps.length}</span></h3>${ps.length?siteRows(ps):`<p class="empty">진행 중인 담당 현장이 없어요.</p>`}</div>`,
  {foot:`${delBtn('staff',id)}<button class="btn" data-a="editStaff" data-id="${id}">정보 고치기</button><button class="btn" data-a="closeSheet">닫기</button>`});
}
function staffForm(s){
 const e=s||{name:'',team:'시공팀',role:'',phone:'',note:''};
 openSheet(s?'직원 정보 고치기':'직원 등록',`${inp('st-name','이름',e.name,{req:1})}<div class="row2">${sel('st-team','팀',TEAMS,e.team)}${inp('st-role','직급·직책',e.role,{ph:'예) 부장, 팀장, 대리'})}</div>${inp('st-phone','전화번호',e.phone,{type:'tel',mode:'tel',req:1,ph:'010-0000-0000'})}${inp('st-note','맡은 일',e.note)}<label class="switch" for="st-req"><input type="checkbox" id="st-req" name="req" ${e.req?'checked':''}><span>요청·건의 담당 (새 요청이 올라오면 알림을 받아요)</span></label>`,{form:'staff',id:s?s.id:'',ok:s?'저장하기':'등록하기',focus:!s});
}

/* 현장·일정 폼 */
function siteForm(p,preset){
 const isNew=!p,e=p||Object.assign({title:'',client:'',phone:'',region:'',addr:'',item:'주방 상판',mat:'포세린',color:'',source:'전화',status:'inquiry',team:[DB.me]},preset||{}),itemKnown=!e.item||ITEMS.includes(e.item),colorEtc=!e.color&&!!e.colorText;
 openSheet(isNew?(e.status==='done'?'지난 시공 사례 등록':'문의·현장 등록'):'현장 정보 수정',`
  ${inp('pf-title','현장 이름',e.title,{req:1,ph:'예) 성수동 카페 카운터'})}
  <div class="row2">${inp('pf-region','지역',e.region,{req:1,ph:'예) 서울 성동구'})}${sel('pf-item','품목',ITEMS.map(x=>x==='기타'?['기타','기타 (직접 입력)']:x),itemKnown?(e.item||'기타'):'기타')}</div>
  <div id="pf-item-etc" ${!itemKnown||e.item==='기타'?'':'hidden'}>${inp('pf-itemEtc','품목 직접 입력',itemKnown?'':e.item,{ph:'예) 계단 디딤판, 벽난로 선반'})}</div>
  ${inp('pf-addr','자세한 주소',e.addr,{ph:'시공팀이 찾아갈 주소'})}
  <div class="row2">${inp('pf-client','고객·거래처',e.client)}${inp('pf-phone','고객 연락처',e.phone,{type:'tel',mode:'tel',ph:'010-0000-0000'})}</div>
  <div class="row2">${sel('pf-mat','소재',['미정'].concat(MATS),e.mat||'미정',{c:'matSel'})}${fld('pf-color','컬러',`<select id="pf-color" name="color">${colorOpts(e.mat,colorEtc?'__etc':e.color)}</select>`)}</div>
  <div id="pf-color-etc" ${colorEtc?'':'hidden'}>${inp('pf-colorEtc','컬러 직접 입력',e.colorText||'',{ph:'예) 다른 회사 제품 이름, 고객이 가져온 자재'})}</div>
  <div class="row2">${sel('pf-source','문의 경로',SOURCES,e.source||'전화')}${isNew?sel('pf-status','지금 단계',ST.map(s=>[s.k,s.n]),e.status):''}</div>
  <fieldset><legend>담당자</legend>${teamChecks(e.team)}</fieldset>
  ${isNew?area('pf-memo','메모','',{rows:3,ph:'고객 요청, 특이한 점'}):delBtn('projects',p.id,'이 현장 지우기')}`,{form:'site',id:isNew?'':p.id,ok:isNew?'등록하기':'저장하기',focus:isNew});
}
function schedForm(id){
 const p=proj(id);
 openSheet('일정 변경',`<p class="sub">${esc(p.title)}</p>
  <div class="row2">${inp('sf-measureDate','실측 날짜',p.measureDate,{type:'date'})}${inp('sf-measureTime','실측 시간',p.measureTime,{type:'time'})}</div>
  <div class="row2">${inp('sf-fabStart','가공 시작',p.fabStart,{type:'date'})}${inp('sf-fabEnd','가공 끝나는 날',p.fabEnd,{type:'date'})}</div>
  <div class="row2">${inp('sf-installDate','시공 시작하는 날',p.installDate,{type:'date'})}${inp('sf-installEnd','시공 끝나는 날',p.installEnd,{type:'date'})}</div>
  ${inp('sf-installTime','시공 시작 시간',p.installTime,{type:'time'})}
  <p class="meta">일정을 바꾸면 현장 기록에 자동으로 남고 달력에도 바로 반영됩니다.</p>`,{form:'sched',id});
}
function eventForm(){
 openSheet('일정 추가',`${sel('ef-kind','종류',[['measure','실측'],['install','시공'],['fab','가공'],['etc','기타 (회의·입고·점검 등)']],'measure')}
  ${sel('ef-pid','현장',[['','현장과 관계없는 일정']].concat(DB.projects.filter(p=>p.status!=='done').sort(siteSort).map(p=>[p.id,p.title])),'')}
  ${inp('ef-title','제목','',{ph:'현장을 골랐으면 비워 두어도 됩니다'})}
  <div class="row2">${inp('ef-date','날짜',S.cal.sel||TODAY,{type:'date',req:1})}${inp('ef-time','시간','',{type:'time'})}</div>
  ${area('ef-memo','메모','',{rows:3})}`,{form:'event',ok:'일정 올리기'});
}
function openEvent(id){
 const e=DB.events.find(x=>x.id===id);if(!e)return;
 openSheet('일정',`<h1>${esc(e.title)}</h1><dl class="kv"><dt>종류</dt><dd>${kdl(e.kind)}</dd><dt>날짜</dt><dd class="num">${fmtDate(e.date)} ${esc(e.time||'')}</dd>${e.who&&e.who.length?`<dt>함께</dt><dd>${esc(staffNames(e.who,6))}</dd>`:''}${e.memo?`<dt>메모</dt><dd>${esc(e.memo)}</dd>`:''}</dl>${byline(e.by,'올림')}`,
  {foot:`<button class="btn danger" data-a="delEvent" data-id="${e.id}">이 일정 지우기</button><button class="btn" data-a="closeSheet">닫기</button>`});
}

/* 메뉴·설정·찾기 */
const settingsHTML=()=>settingsX();
function openMenu(){openSheet('전체 메뉴',`<div class="quick">${NAV.map(([v,n,i])=>`<button data-a="go" data-v="${v}">${ic(i,22)} ${n}</button>`).join('')}</div>${settingsHTML()}`)}
function searchResults(q){
 q=q.trim().toLowerCase();
 if(!q)return `<p class="empty">찾는 말을 적어 주세요. 현장 이름, 지역, 컬러, 용어, 직원 이름을 모두 찾습니다.</p>`;
 const has=function(){return Array.prototype.join.call(arguments,' ').toLowerCase().includes(q)};
 const sec=(t,rows)=>rows.length?`<div><h3 class="mini-h">${t} <span class="num">${rows.length}</span></h3><div class="list">${rows.join('')}</div></div>`:'';
 const out=sec('현장',DB.projects.filter(p=>has(p.title,p.client,p.region,p.addr,p.item,p.mat)).map(p=>`<button class="row" data-a="openSite" data-id="${p.id}"><span class="row-b"><b>${esc(p.title)}</b><span class="meta">${esc(p.region)}</span></span>${stl(p.status)}</button>`))
  +sec('컬러',DB.colors.filter(c=>has(c.name,c.code,c.en,c.mat,c.tone)).map(c=>`<button class="row" data-a="openColor" data-id="${c.id}">${sw(c.id)}<span class="row-b"><b>${esc(c.name)}</b><span class="meta num">${esc([c.mat,c.code,stkTxt(c)].filter(Boolean).join(' · '))}</span></span></button>`))
  +sec('용어',DB.terms.filter(t=>has(t.term,t.alias,t.mean)).map(t=>`<button class="row" data-a="goTerm" data-q="${esc(t.term)}"><span class="row-b"><b>${esc(t.term)}</b><span class="meta">${esc(t.mean||'뜻을 알려 주세요')}</span></span></button>`))
  +sec('직원',DB.staff.filter(s=>has(s.name,s.team,s.role,s.phone,s.note)).map(s=>`<button class="row" data-a="openStaff" data-id="${s.id}">${av(s.id,'sm')}<span class="row-b"><b>${esc(s.name)} <small>${esc(s.team)}</small></b><span class="meta num">${esc(s.phone)}</span></span></button>`))
  +sec('공지·소식',DB.notices.filter(n=>has(n.title,n.body)).map(n=>`<button class="row" data-a="openNotice" data-id="${n.id}"><span class="row-b"><b>${esc(n.title)}</b><span class="meta">${esc(n.kind)} · ${esc(staff(n.by).name)} · ${rel(n.at)}</span></span></button>`))
  +sec('요청·건의',DB.reqs.filter(r=>has(r.title,r.body,r.cat)).map(r=>`<button class="row" data-a="openReq" data-id="${r.id}"><span class="row-b"><b>${esc(r.title)}</b><span class="meta">${esc(r.cat)} · ${esc(staff(r.by).name)} · ${rel(r.at)}</span></span>${rstl(r.status)}</button>`));
 return out||`<p class="empty">'${esc(q)}'에 맞는 결과가 없어요.</p>`;
}
function openSearch(){openSheet('찾기',`<label class="search" for="q-all">${ic('search',18)}<input id="q-all" type="search" data-i="qAll" placeholder="현장, 컬러, 용어, 이름" aria-label="전체에서 찾기"></label><div id="sres">${searchResults('')}</div>`,{focus:1})}

/* 크게 보기 */

/* 단계 바꾸기 */
function changeStatus(p,to){
 if(p.status===to)return;
 p.pin=RK[to]<RK[p.status];
 p.status=to;p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'status',to,text:''});
 if(to==='fab'&&!p.fabStart)p.fabStart=TODAY;
 if(to==='install'&&!p.installDate){p.installDate=TODAY;p.installEnd=TODAY}
 let msg=`'${stOf(to).n}' 단계로 바꿨어요`;
 if(to==='done'){p.doneDate=TODAY;if(countFiles(p,'photo')){p.showcase=true;msg='시공 완료! 시공 사례에도 올렸어요'}else msg='시공 완료! 사진을 올리면 시공 사례에 실려요'}
 commit(msg);
 if((to==='measure'&&!p.measureDate)||(to==='fab'&&!p.installDate))schedForm(p.id);
}

/* ───────── 누르기 동작 ───────── */
const A={
 go:el=>{if(el.dataset.v==='sites')S.pf.status='active';go(el.dataset.v)},
 needs:()=>{const nd=needs();openSheet('확인이 필요한 현장',`<p class="sub">일정대로 자동으로 넘어가지만, 아래는 누군가 한 번 봐 줘야 합니다.</p><div class="list">${nd.map(x=>`<button class="row" data-a="openSite" data-id="${x.p.id}"><span class="row-b"><b>${esc(x.p.title)}</b><span class="meta">${esc(x.m)}</span></span>${stl(x.p.status)}</button>`).join('')}</div>`)},
 copyToday:()=>{const d=new Date(),today=allEvents().filter(e=>e.date===TODAY).sort(byTime);
  const lines=today.map(e=>{const p=e.pid?proj(e.pid):null;return '· '+[e.time,EV[e.kind]].filter(Boolean).join(' ')+' | '+e.title+(p&&p.region?' ('+p.region+')':'')+(e.who&&e.who.length?' - '+staffNames(e.who,3):'')});
  copyText('[은성] '+(d.getMonth()+1)+'/'+d.getDate()+'('+WD[d.getDay()]+') 오늘 일정 '+today.length+'건\n'+(lines.join('\n')||'잡힌 일정이 없습니다.'),'오늘 일정을 복사했어요. 카톡방에 붙여 넣으세요')},
 menu:()=>openMenu(),
 search:()=>openSearch(),
 settings:()=>openSheet('설정',settingsHTML()),
 pickMe:el=>{DB.me=el.dataset.id;save(true);renderAll();toast(me().name+'님, 반갑습니다')},
 changeMe:()=>{DB.me='';save(true);closeSheet();renderAll()},
 fs:()=>{const o=['m','l','xl'];DB.fs=o[(o.indexOf(DB.fs)+1)%3];applyFs();save(true);renderChrome();toast('글자 크기: '+FSN[DB.fs])},
 setFs:el=>{DB.fs=el.dataset.k;applyFs();save(true);renderChrome();el.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el))},
 closeSheet:(el,e)=>{if(el.classList.contains('backdrop')&&e.target!==el)return;closeSheet()},
 copy:el=>copyText(el.dataset.t),

 sitesBy:el=>{S.pf.status=el.dataset.k;S.pf.q='';S.pf.mode='list';go('sites')},
 siteFilter:el=>{S.pf.status=el.dataset.k;renderView();syncHash()},
 siteMode:el=>{S.pf.mode=el.dataset.m;renderView()},
 newSite:()=>siteForm(null),
 newCase:()=>siteForm(null,{status:'done',team:[DB.me]}),
 openSite:el=>openSite(el.dataset.id),
 openCase:el=>openSite(el.dataset.id,'cases'),
 back:()=>go(S.back||'sites'),
 editSite:el=>siteForm(proj(el.dataset.id)),
 advance:el=>{const p=proj(el.dataset.id),nx=NEXT[p.status];if(nx)changeStatus(p,nx[0])},
 pickStatus:el=>{const p=proj(el.dataset.id);openSheet('단계 직접 바꾸기',`<p class="sub">${esc(p.title)}</p><div class="stlist">${ST.map(s=>`<button class="btn big" data-a="setStatus" data-id="${p.id}" data-k="${s.k}">${stl(s.k)}${s.k===p.status?'<span class="meta">지금 단계</span>':''}</button>`).join('')}</div>`)},
 setStatus:el=>{const p=proj(el.dataset.id);closeSheet();changeStatus(p,el.dataset.k)},
 editSched:el=>schedForm(el.dataset.id),
 logFilter:el=>{S.logf=el.dataset.k;renderView()},
 logOrder:el=>{S.logOrder=el.dataset.k;renderView()},
 toComposer:()=>{const c=$('#composer');if(!c)return;c.scrollIntoView({behavior:'smooth',block:'center'});const t=$('#post-text');if(t)t.focus({preventScroll:true})},
 unpend:el=>{S.pending.splice(Number(el.dataset.i),1);renderPend()},
 view:el=>{const p=proj(el.dataset.pid);if(!p)return;S.viewer={pid:p.id,i:Math.max(0,allFiles(p).findIndex(f=>f.id===el.dataset.fid)),zoom:false};renderViewer()},
 vClose:()=>{S.viewer=null;renderViewer()},
 vNav:el=>{const v=S.viewer;if(!v)return;const n=allFiles(proj(v.pid)).length,i=v.i+Number(el.dataset.n);if(i<0||i>=n)return;v.i=i;v.zoom=false;renderViewer()},
 vZoom:()=>{if(!S.viewer)return;S.viewer.zoom=!S.viewer.zoom;renderViewer()},

 calSel:el=>{S.cal.sel=el.dataset.d;renderView()},
 calNav:el=>{const d=new Date(Number(S.cal.ym.slice(0,4)),Number(S.cal.ym.slice(5,7))-1+Number(el.dataset.n),1);S.cal.ym=iso(d).slice(0,7);S.cal.sel=S.cal.ym===TODAY.slice(0,7)?TODAY:S.cal.ym+'-01';renderView()},
 calToday:()=>{S.cal.ym=TODAY.slice(0,7);S.cal.sel=TODAY;renderView()},
 calKind:el=>{const k=el.dataset.k;S.cal.kinds[k]=S.cal.kinds[k]?0:1;renderView()},
 calMode:el=>{S.cal.mode=el.dataset.m;renderView()},
 newEvent:()=>eventForm(),
 openEvent:el=>openEvent(el.dataset.id),
 delEvent:el=>{if(!el.dataset.sure){el.dataset.sure='1';el.textContent='한 번 더 누르면 지웁니다';return}DB.events=DB.events.filter(e=>e.id!==el.dataset.id);closeSheet();commit('일정을 지웠어요')},

 noticeFilter:el=>{S.nf=el.dataset.k;renderView()},
 newNotice:()=>noticeForm(null),
 openNotice:el=>openNotice(el.dataset.id),
 editNotice:el=>noticeForm(DB.notices.find(n=>n.id===el.dataset.id)),
 ack:el=>{const n=DB.notices.find(x=>x.id===el.dataset.id);if(!n)return;const i=n.read.indexOf(DB.me);if(i<0)n.read.push(DB.me);else n.read.splice(i,1);save();renderAll();openNotice(n.id);toast(i<0?'확인했다고 남겼어요':'확인을 취소했어요')},

 caseFilter:el=>{S.caf.mat=el.dataset.k;renderView()},
 colorTab:el=>{S.cf.tab=el.dataset.k;renderView()},
 colorMat:el=>{S.cf.mat=el.dataset.k;renderView()},
 colorTone:el=>{S.cf.tone=el.dataset.k;renderView()},
 openBook:el=>{S.cf.book=el.dataset.id;S.cf.tab='colors';S.cf.mat='전체';S.cf.tone='전체';S.cf.q='';renderView()},
 clearBook:()=>{S.cf.book='';renderView()},
 openColor:el=>openColor(el.dataset.id),
 newColor:()=>colorForm(null),
 editColor:el=>colorForm(color(el.dataset.id)),

 termCat:el=>{S.gf.cat=el.dataset.k;renderView()},
 newTerm:()=>termForm(null),
 editTerm:el=>termForm(DB.terms.find(t=>t.id===el.dataset.id)),
 goTerm:el=>{S.gf.q=el.dataset.q;S.gf.cat='전체';go('glossary')},

 staffTeam:el=>{S.tf.team=el.dataset.k;renderView()},
 openStaff:el=>openStaff(el.dataset.id),
 newStaff:()=>staffForm(null),
 editStaff:el=>staffForm(staff(el.dataset.id))
};
const I={
 qSites:v=>{S.pf.q=v;$('#vlist').innerHTML=sitesList()},
 qCases:v=>{S.caf.q=v;$('#vlist').innerHTML=casesList()},
 qColors:v=>{S.cf.q=v;$('#vlist').innerHTML=colorsList()},
 qTerms:v=>{S.gf.q=v;$('#vlist').innerHTML=termsList()},
 qStaff:v=>{S.tf.q=v;$('#vlist').innerHTML=staffList()},
 qAll:v=>{$('#sres').innerHTML=searchResults(v)},
 draft:v=>{S.draft=v}
};
const C={
 pick:async el=>{
  const kind=el.dataset.kind,files=Array.prototype.slice.call(el.files||[]);el.value='';
  for(const f of files){try{S.pending.push({id:uid(),kind,name:f.name.replace(/\.[^.]+$/,'').slice(0,30)||(kind==='drawing'?'도면':'사진'),src:await shrink(f,kind==='drawing'?2000:1400)})}catch(e){toast('이 파일은 열 수 없어요. 사진 파일(JPG, PNG)을 골라 주세요')}}
  renderPend();
 },
 colorPhoto:async el=>{const f=el.files&&el.files[0];if(!f)return;try{S.colorPhoto=await shrink(f,900);$('#cf-photo-msg').textContent='사진을 골랐어요: '+f.name}catch(e){toast('이 파일은 열 수 없어요. 사진 파일을 골라 주세요')}},
 showcase:el=>{const p=proj(el.dataset.id);p.showcase=el.checked;save();toast(el.checked?'시공 사례에 올렸어요':'시공 사례에서 내렸어요')},
 matSel:el=>{const s=$('#pf-color');if(s)s.innerHTML=colorOpts(el.value,s.value==='__etc'?'__etc':'')}
};
const FORMS={
 post:(fd,f)=>{
  const p=proj(f.dataset.id),text=String(fd.get('text')||'').trim();
  if(!text&&!S.pending.length){toast('글을 적거나 사진·도면을 골라 주세요');return}
  const had=S.pending.length,hasPhoto=S.pending.some(x=>x.kind==='photo'),hasDwg=S.pending.some(x=>x.kind==='drawing');
  let msg=had?'올렸어요':'글을 남겼어요';
  if(hasDwg&&(p.status==='inquiry'||p.status==='measure')){p.status='fab';p.pin=false;p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'status',to:'fab',text:''});msg="도면을 올려서 '가공' 단계가 됐어요"}
  p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'post',text,files:S.pending.map(x=>({id:x.id,kind:x.kind,name:x.name,src:x.src}))});
  S.pending=[];S.draft='';commit(msg);
  if(hasPhoto&&p.status==='install')openSheet('시공이 끝났나요?',`<p class="sub">${esc(p.title)}</p><p>사진을 올렸어요. 시공이 모두 끝났으면 완료로 바꿔 주세요. 시공 사례에도 자동으로 올라갑니다.</p><div class="stlist"><button class="btn big primary" data-a="setStatus" data-id="${p.id}" data-k="done">네, 시공 완료</button><button class="btn big" data-a="closeSheet">아직 진행 중이에요</button></div>`);
 },
 site:(fd,f)=>{
  const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id;
  const etcC=g('color')==='__etc';
  const data={title:g('title'),region:g('region'),item:g('item')==='기타'&&g('itemEtc')?g('itemEtc'):g('item'),addr:g('addr'),client:g('client'),phone:g('phone'),mat:g('mat')==='미정'?'':g('mat'),color:etcC?'':g('color'),colorText:etcC?g('colorEtc'):'',source:g('source'),team:fd.getAll('team')};
  if(!data.title||!data.region){toast('현장 이름과 지역을 적어 주세요');return}
  if(etcC&&!data.colorText){toast('컬러 이름을 적어 주세요');return}
  if(id){const q=proj(id);Object.assign(q,data);if(!q.colorText)delete q.colorText;closeSheet();commit('저장했어요');return}
  const stt=g('status')||'inquiry',p=Object.assign(BLANK(),data,{id:uid(),status:stt,by:DB.me,inquiryDate:TODAY});
  p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'status',to:'inquiry',text:g('memo')});
  if(stt!=='inquiry')p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'status',to:stt,text:''});
  if(stt==='done'){p.doneDate=TODAY;p.installDate=TODAY;p.installEnd=TODAY;p.showcase=true}
  if(!p.colorText)delete p.colorText;
  DB.projects.push(p);autoAll();save();openSite(p.id,stt==='done'?'cases':'sites');toast(stt==='done'?'등록했어요. 사진을 올리면 시공 사례에 보여요':'등록했어요');
 },
 sched:(fd,f)=>{
  const p=proj(f.dataset.id),L={measureDate:'실측',fabStart:'가공 시작',fabEnd:'가공 끝',installDate:'시공 시작',installEnd:'시공 끝',measureTime:'실측 시간',installTime:'시공 시간'},ch=[];
  Object.keys(L).forEach(k=>{const v=String(fd.get(k)||''),o=p[k]||'';if(v!==o){const sh=x=>x?(/Time$/.test(k)?x:fmtS(x)):'미정';ch.push(L[k]+': '+sh(o)+' → '+sh(v));p[k]=v}});
  if(p.installDate&&(!p.installEnd||p.installEnd<p.installDate))p.installEnd=p.installDate;
  if(p.fabStart&&p.fabEnd&&p.fabEnd<p.fabStart)p.fabEnd=p.fabStart;
  closeSheet();
  if(!ch.length){toast('바뀐 내용이 없어요');return}
  p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'post',text:'일정을 바꿨습니다.\n'+ch.join('\n'),files:[]});p.pin=false;autoBack(p);commit('일정을 바꿨어요');
 },
 event:(fd)=>{
  const g=k=>String(fd.get(k)||'').trim(),kind=g('kind'),pid=g('pid'),date=g('date'),time=g('time'),p=pid?proj(pid):null;
  if(!date){toast('날짜를 골라 주세요');return}
  if(p&&kind!=='etc'){
   const before=kind==='measure'?p.measureDate:kind==='install'?p.installDate:p.fabStart;
   if(kind==='measure'){p.measureDate=date;p.measureTime=time}
   else if(kind==='install'){const single=!p.installEnd||p.installEnd===p.installDate;p.installDate=date;p.installTime=time;if(single||p.installEnd<date)p.installEnd=date}
   else{p.fabStart=date;if(!p.fabEnd||p.fabEnd<date)p.fabEnd=date}
   p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'post',text:(before?'일정을 바꿨습니다.\n':'일정을 잡았습니다.\n')+EV[kind]+': '+(before?fmtS(before)+' → ':'')+fmtS(date)+(time?' '+time:'')+(g('memo')?'\n'+g('memo'):''),files:[]});p.pin=false;autoBack(p);
  }else{
   const title=g('title')||(p?p.title:'');
   if(!title){toast('제목을 적거나 현장을 골라 주세요');return}
   DB.events.push({id:uid(),kind,title,date,time,memo:g('memo'),by:DB.me,who:[],pid:pid||''});
  }
  S.cal.sel=date;S.cal.ym=date.slice(0,7);closeSheet();commit('일정을 올렸어요');
 },
 notice:(fd,f)=>{
  const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={kind:g('kind'),title:g('title'),body:g('body'),pin:!!fd.get('pin')};
  if(!data.title||!data.body){toast('제목과 내용을 적어 주세요');return}
  if(id)Object.assign(DB.notices.find(n=>n.id===id),data);
  else DB.notices.push(Object.assign({id:uid(),by:DB.me,at:nowT(),read:[DB.me]},data));
  closeSheet();commit(id?'저장했어요':'올렸어요');
 },
 term:(fd,f)=>{
  const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={term:g('term'),alias:g('alias'),cat:g('cat'),mean:g('mean'),ex:g('ex')};
  if(!data.term){toast('용어를 적어 주세요');return}
  if(id){const t=DB.terms.find(x=>x.id===id);const filled=!t.mean&&data.mean;Object.assign(t,data);if(filled){t.by=DB.me;t.at=nowT()}}
  else DB.terms.push(Object.assign({id:uid(),by:DB.me,at:nowT()},data));
  closeSheet();commit(data.mean?'저장했어요':'물어봤어요. 아는 분이 뜻을 적어 줄 거예요');
 },
 color:(fd,f)=>{
  const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={name:g('name'),mat:g('mat'),tone:g('tone'),fin:g('fin'),thick:g('thick'),size:g('size'),note:g('note'),books:fd.getAll('books')};
  if(!data.name){toast('컬러 이름을 적어 주세요');return}
  let c;
  if(id){c=color(id);Object.assign(c,data)}
  else{c=Object.assign({id:uid(),by:DB.me,at:nowT(),tx:mkTx(data.tone,g('pat'))},data);DB.colors.push(c)}
  if(S.colorPhoto){c.photo=S.colorPhoto;c.rev=(c.rev||0)+1;S.colorPhoto=''}
  texRules();closeSheet();commit(id?'저장했어요':'컬러를 등록했어요');
 },
 staff:(fd,f)=>{
  const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={name:g('name'),team:g('team'),role:g('role'),phone:g('phone'),note:g('note')};
  if(!data.name||!data.phone){toast('이름과 전화번호를 적어 주세요');return}
  if(id)Object.assign(DB.staff.find(s=>s.id===id),data);else DB.staff.push(Object.assign({id:uid()},data));
  closeSheet();commit(id?'저장했어요':'등록했어요');
 }
};

document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const fn=A[el.dataset.a];if(fn)fn(el,e)});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.i;if(k&&I[k])I[k](e.target.value,e.target)});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.c;if(k&&C[k])C[k](e.target,e)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,k=f.dataset.form;if(k&&FORMS[k])FORMS[k](new FormData(f),f)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(S.viewer){S.viewer=null;renderViewer()}else closeSheet()}
 else if(S.viewer&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))A.vNav({dataset:{n:e.key==='ArrowLeft'?-1:1}});
});
window.addEventListener('hashchange',()=>{
 if(deepLink())return;
 const r=parseHash();if(!r)return;
 if(r[0]===S.view&&(r[1]===null||r[1]===S.pf.status))return;
 if(r[1]!==null)S.pf.status=r[1];
 go(r[0],true);
});


/* ═════════ 운영 1: 서버와 자료 맞추기 ═════════
   자료는 한 건씩 '문서'로 서버에 둔다. (직원, 컬러, 샘플북, 일정, 용어, 현장, 현장 기록, 공지, 공지 확인)
   고친 칸만 보내서, 두 사람이 같은 현장의 다른 칸을 고쳐도 서로 덮어쓰지 않는다. */
const SNAP={};
let READY=!LIVE,SYNCING=null,AGAIN=false,NET='ok',FAILS=0,STALE=false,BUSY=false,GATEMSG='',PENDLINK='',syncT=0,INSTALL=null;
const NOTES=[];
const UA=navigator.userAgent||'';
const IOS=/iphone|ipad|ipod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const INAPP=/KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(UA);
const STANDALONE=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,kk)=>{o[kk]=x[kk];return o},{}):x);
const MI=m=>{const i=MATS.indexOf(m);return i<0?9:i};
const numOr=(v,d)=>typeof v==='number'?v:d;
const cmp=(a,b)=>String(a||'').localeCompare(String(b||''));

function tidy(db){
 db.colors.sort((a,b)=>MI(a.mat)-MI(b.mat)||numOr(a.ord,1e6)-numOr(b.ord,1e6)||String(a.name).localeCompare(String(b.name),'ko'));
 db.books.sort((a,b)=>numOr(a.ord,99)-numOr(b.ord,99)||cmp(a.at,b.at));
 db.projects.sort((a,b)=>numOr(a.ord,-1)-numOr(b.ord,-1)||cmp(a.id,b.id));
 db.projects.forEach(p=>p.log.sort((a,b)=>cmp(a.t,b.t)||cmp(a.id,b.id)));
 db.staff.sort((a,b)=>String(a.name).localeCompare(String(b.name),'ko'));
 db.projects.forEach(fixStatus);
}
function toDocs(db){
 db=db||DB;const m={};
 const each=(k,arr)=>arr.forEach(x=>{m[k+'/'+x.id]=x});
 each('staff',db.staff);each('color',db.colors);each('book',db.books);each('event',db.events);each('term',db.terms);each('req',db.reqs||[]);
 db.projects.forEach(p=>{const o=Object.assign({},p);delete o.log;m['project/'+p.id]=o;p.log.forEach(l=>{m['log/'+l.id]=Object.assign({pid:p.id},l)})});
 db.notices.forEach(n=>{const o=Object.assign({},n);delete o.read;m['notice/'+n.id]=o;(n.read||[]).forEach(s=>{if(s)m['ack/'+n.id+'.'+s]={nid:n.id,sid:s}})});
 return m;
}
function snapInit(){Object.keys(SNAP).forEach(k=>delete SNAP[k]);const m=toDocs();for(const k in m)SNAP[k]=canon(m[k])}
/* 지난번에 맞춘 뒤로 바뀐 것만 골라낸다 */
function diffOps(){
 const cur=toDocs(),ops=[];
 for(const key in cur){
  const s=canon(cur[key]);if(SNAP[key]===s)continue;
  const j=key.indexOf('/'),k=key.slice(0,j),i=key.slice(j+1);
  if(SNAP[key]===undefined)ops.push({o:'put',k,i,d:cur[key]});
  else{const old=JSON.parse(SNAP[key]),d={};let n=0;
   for(const f in cur[key])if(canon(cur[key][f])!==canon(old[f])){d[f]=cur[key][f];n++}
   for(const f in old)if(!(f in cur[key])){d[f]=null;n++}
   if(n)ops.push({o:'patch',k,i,d})}
  SNAP[key]=s;
 }
 for(const key in SNAP)if(!(key in cur)){const j=key.indexOf('/');ops.push({o:'del',k:key.slice(0,j),i:key.slice(j+1)});delete SNAP[key]}
 return ops;
}
function queueOps(){if(!LIVE)return;const ops=diffOps();if(ops.length)DB.outbox=DB.outbox.concat(ops)}
/* 서버에서 받은 문서를 화면 자료에 반영한다 */
function applyDocs(rows,db){
 const own=!db;db=db||DB;
 if(!db.reqs)db.reqs=[];
 const T={staff:db.staff,color:db.colors,book:db.books,event:db.events,term:db.terms,req:db.reqs};
 const ORD={log:1,ack:1};
 const set=(arr,id,d,extra)=>{
  const i=arr.findIndex(x=>x.id===id);
  if(d===null){if(i>=0)arr.splice(i,1);return}
  if(i>=0){const o=arr[i],keep={};(extra||[]).forEach(k=>{keep[k]=o[k]});Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,d,keep)}
  else{const o=Object.assign({},d);(extra||[]).forEach(k=>{o[k]=[]});arr.push(o)}
 };
 rows.slice().sort((a,b)=>(ORD[a.k]||0)-(ORD[b.k]||0)).forEach(r=>{
  const d=r.x?null:r.d,key=r.k+'/'+r.i;let ok=true;
  if(r.k==='project')set(db.projects,r.i,d,['log']);
  else if(r.k==='notice')set(db.notices,r.i,d,['read']);
  else if(r.k==='log'){
   db.projects.forEach(p=>{const i=p.log.findIndex(l=>l.id===r.i);if(i>=0&&(d===null||p.id!==d.pid))p.log.splice(i,1)});
   if(d){const p=db.projects.find(x=>x.id===d.pid);if(p){const o=Object.assign({},d);delete o.pid;if(o.kind==='post'&&!o.files)o.files=[];const i=p.log.findIndex(l=>l.id===r.i);if(i>=0)p.log[i]=o;else p.log.push(o)}else ok=false}
  }
  else if(r.k==='ack'){
   const j=r.i.lastIndexOf('.'),nid=d?d.nid:r.i.slice(0,j),sid=d?d.sid:r.i.slice(j+1),n=db.notices.find(x=>x.id===nid);
   if(n){const i=n.read.indexOf(sid);if(d&&i<0)n.read.push(sid);if(!d&&i>=0)n.read.splice(i,1)}else ok=false;
  }
  else if(r.k==='meta'){db.meta=db.meta||{};if(d)db.meta[r.i]=d;else delete db.meta[r.i];ok=false}
  else if(T[r.k])set(T[r.k],r.i,d);
  else ok=false;
  if(own){if(d===null)delete SNAP[key];else if(ok)SNAP[key]=canon(d)}
 });
 tidy(db);
}

async function rpc(fn,args){
 const r=await fetch(CFG.api+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+CFG.key},body:JSON.stringify(args)});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){const er=new Error((j&&(j.message||j.error))||('HTTP '+r.status));er.status=r.status;er.bad=/bad_code/.test(er.message);throw er}
 return j;
}
async function fn(body){
 const r=await fetch(CFG.api+'/functions/v1/'+CFG.fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+CFG.key},body:JSON.stringify(Object.assign({code:DB.code},body))});
 const j=await r.json().catch(()=>null);
 if(!r.ok||!j||j.error){const er=new Error((j&&j.error)||('HTTP '+r.status));er.status=r.status;er.bad=/bad_code/.test(er.message);throw er}
 return j;
}
function setNet(v){
 if(NET===v)return;const was=NET;NET=v;
 if(v!=='ok')toast('연결이 끊겼어요. 적은 내용은 다시 연결되면 자동으로 올라갑니다');
 else if(was!=='ok')toast('다시 연결됐어요');
 try{renderChrome()}catch(e){}
}
function syncSoon(){clearTimeout(syncT);syncT=setTimeout(sync,250)}
function sync(){
 if(!LIVE||!DB.code)return Promise.resolve();
 if(SYNCING){AGAIN=true;return SYNCING}
 SYNCING=(async()=>{
  try{await flush();await pull();setNet('ok')}
  catch(e){if(e.bad)badCode();else{setNet(navigator.onLine===false?'off':'err');if(!READY)renderWelcome()}}
  finally{SYNCING=null;if(AGAIN){AGAIN=false;syncSoon()}}
 })();
 return SYNCING;
}
async function flush(){
 while(DB.outbox.length){
  const batch=DB.outbox.slice(0,40);
  try{await rpc('work_save',{p_code:DB.code,p_ops:batch,p_who:DB.me||''});FAILS=0}
  catch(e){
   if(e.bad||!e.status||e.status>=500||e.status===429||e.status===408)throw e;
   if(++FAILS<3)throw e;
   FAILS=0;toast('일부 내용을 서버에 올리지 못했어요');
  }
  DB.outbox.splice(0,batch.length);
  try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}
 }
 sendNotes();
}
/* 서버가 비어 있는 첫날: 홈페이지에서 가져온 컬러·샘플북·시공 사례·용어를 올린다 (이미 있는 것은 건드리지 않음) */
function seedServer(){
 applyDocs(SEED.map(r=>({k:r.k,i:r.i,d:JSON.parse(JSON.stringify(r.d))})));
 DB.outbox=DB.outbox.concat(SEED.map(r=>({o:'new',k:r.k,i:r.i,d:r.d})),[{o:'new',k:'meta',i:'seed',d:{v:1,at:nowT()}}]);
 DB.meta.seed={v:1};
}
async function pull(){
 const full=!DB.since;
 const r=await rpc('work_pull',{p_code:DB.code,p_since:DB.since||null});
 const pend={};DB.outbox.forEach(o=>{pend[o.k+'/'+o.i]=1});
 const rows=(r.docs||[]).filter(d=>{const key=d.k+'/'+d.i;if(pend[key])return false;if(d.k==='meta')return true;return d.x?SNAP[key]!==undefined:SNAP[key]!==canon(d.d)});
 /* 처음부터 다시 받을 때: 서버에 더는 없는 문서는 이 기기에서도 지운다 */
 if(full){const got={};(r.docs||[]).forEach(d=>{got[d.k+'/'+d.i]=1});Object.keys(SNAP).forEach(key=>{if(!got[key]&&!pend[key]){const j=key.indexOf('/');rows.push({k:key.slice(0,j),i:key.slice(j+1),x:true})}})}
 if(rows.length)applyDocs(rows);
 DB.since=r.now;
 const first=!READY;READY=true;
 let seeded=false;
 if(full&&SEED.length&&!(DB.meta&&DB.meta.seed)){seedServer();seeded=true}
 const auto=autoAll();
 save(true);
 if(DB.outbox.length)AGAIN=true;
 if(rows.length||auto||first||seeded){if(first||seeded||rows.some(x=>x.k==='color'))texRules();softRender()}
 if(PENDLINK){const h=PENDLINK;PENDLINK='';try{if(location.hash.slice(1)!==h)location.hash=h;else deepLink()}catch(e){}}
}
function badCode(){
 DB.code='';GATEMSG='접속코드가 맞지 않아요. 바뀌었을 수 있으니 담당자에게 물어봐 주세요.';
 try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}
 renderWelcome();
}
/* 글을 적거나 창을 열어 둔 동안에는 화면을 갈아엎지 않고, 끝난 뒤에 새 자료로 다시 그린다 */
function softRender(){
 const a=document.activeElement,typing=a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='file';
 if(($('#layer')&&$('#layer').innerHTML)||S.viewer||typing||BUSY){STALE=true;return}
 STALE=false;
 if(S.view==='site'&&!proj(S.pid))S.view=S.back==='cases'?'cases':'sites';
 const sc=$('#scroll'),y=sc?sc.scrollTop:0;
 renderAll();
 const s2=$('#scroll');if(s2)s2.scrollTop=y;
}
function closeSheet(){const l=$('#layer');if(l)l.innerHTML='';if(STALE)setTimeout(softRender,0)}
function commit(msg){if(READY)autoAll();save();renderAll();if(msg)toast(msg)}

/* ═════════ 운영 2: 사진·도면 올리기 ═════════ */
const PDFIC='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#F6F6F4"/><rect x="150" y="62" width="100" height="130" rx="8" fill="#fff" stroke="#D8D8D4" stroke-width="3"/><text x="200" y="138" text-anchor="middle" font-size="30" font-weight="700" fill="#565654" font-family="sans-serif">PDF</text><text x="200" y="236" text-anchor="middle" font-size="18" fill="#767673" font-family="sans-serif">눌러서 열기</text></svg>');
function dataBlob(d){const p=d.split(','),mime=p[0].match(/:(.*?);/)[1],bin=atob(p[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:mime})}
function scaleURL(src,max,q){return new Promise((res,rej)=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q||.8))};im.src=src})}
async function upload(blob,ext,type){
 const s=await fn({action:'sign',ext});
 const r=await fetch(s.url,{method:'PUT',headers:{'Content-Type':type,'cache-control':'max-age=31536000','x-upsert':'false'},body:blob});
 if(!r.ok)throw new Error('upload '+r.status);
 return s.pub;
}
function renderPend(){const el=$('#pend');if(el)el.innerHTML=S.pending.map((f,i)=>`<span class="pd"><img src="${f.pdf?PDFIC:f.src}" alt=""><em>${f.kind==='drawing'?'도면':'사진'}</em><button type="button" class="mini" data-a="unpend" data-i="${i}">빼기</button></span>`).join('')}

/* ═════════ 운영 3: 휴대폰 알림 (앱 푸시) ═════════ */
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
function note(n){if(LIVE&&DB.me)NOTES.push(n)}
function noteSite(p,body){note({to:p.team&&p.team.length?p.team:'all',title:p.title,body:me().name+' · '+body,url:'p-'+p.id,tag:'p-'+p.id})}
async function sendNotes(){while(NOTES.length){const n=NOTES.shift();try{await fn(Object.assign({action:'notify',from:DB.me},n))}catch(e){}}}
async function pushSubscribe(quiet){
 const reg=await navigator.serviceWorker.ready;
 let sub=await reg.pushManager.getSubscription();
 if(!sub){const key=CFG.vapid||(await fn({action:'vapid'})).key;sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(key)})}
 const j=sub.toJSON();
 await rpc('work_sub',{p_code:DB.code,p_staff:DB.me,p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_ua:UA.slice(0,160)});
 DB.push=true;DB.pushFor=DB.me;save(true);
}
async function pushOn(){
 if(!pushOK()){appGuide(IOS&&!STANDALONE()?'아이폰은 홈 화면에 추가한 뒤에 알림을 켤 수 있어요':INAPP?'카카오톡 안에서는 알림을 켤 수 없어요':'이 브라우저에서는 알림을 켤 수 없어요');return}
 let perm=Notification.permission;
 if(perm==='default'){try{perm=await Notification.requestPermission()}catch(e){perm='denied'}}
 if(perm!=='granted'){toast('알림이 막혀 있어요. 휴대폰 설정에서 이 앱의 알림을 허용해 주세요');return}
 try{await pushSubscribe();closeSheet();toast('알림을 켰어요');renderChrome()}
 catch(e){toast(e.bad?'접속코드를 다시 확인해 주세요':'알림을 켜지 못했어요. 잠시 뒤에 다시 눌러 주세요')}
}
async function pushOff(){
 try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
  if(sub){try{await rpc('work_unsub',{p_code:DB.code,p_endpoint:sub.endpoint})}catch(e){}await sub.unsubscribe()}}catch(e){}
 DB.push=false;save(true);closeSheet();toast('알림을 껐어요');
}
/* 이름을 바꾸거나 브라우저가 구독을 갈아 끼운 경우를 대비해, 켜 둔 사람은 열 때마다 조용히 다시 맞춘다 */
function pushRefresh(){if(LIVE&&DB.push&&DB.me&&pushOK()&&Notification.permission==='granted')pushSubscribe(true).catch(()=>{})}
function appGuide(lead){
 const open=INAPP?`<div class="note"><b>지금은 카카오톡 안에서 열려 있어요.</b>\n알림과 홈 화면 추가는 ${IOS?'사파리':'크롬'}에서만 됩니다.</div><button class="btn primary big" data-a="openExternal">${IOS?'사파리':'기본 브라우저'}로 열기</button>`:'';
 openSheet('휴대폰에 앱처럼 깔기',`${lead?`<p class="sub">${esc(lead)}</p>`:''}${open}
  ${INSTALL?`<button class="btn primary big" data-a="install">${ic('plus',18)} 홈 화면에 추가</button>`:''}
  <div><h3 class="mini-h">아이폰</h3><ol class="guide"><li><b>사파리</b>로 이 주소를 엽니다.</li><li>아래 가운데 <b>공유 버튼</b>(네모에 화살표)을 누릅니다.</li><li><b>홈 화면에 추가</b>를 누릅니다.</li><li>홈 화면에 생긴 <b>은성 워크</b>를 열고, 전체 › 알림 켜기를 누릅니다.</li></ol></div>
  <div><h3 class="mini-h">갤럭시·안드로이드</h3><ol class="guide"><li><b>크롬</b>이나 삼성 인터넷으로 이 주소를 엽니다.</li><li>오른쪽 위 <b>⋮ 메뉴</b>에서 <b>홈 화면에 추가</b>(앱 설치)를 누릅니다.</li><li>전체 › 알림 켜기를 누릅니다.</li></ol></div>
  <p class="meta">컴퓨터에서는 그냥 이 주소를 즐겨찾기에 넣어 두면 됩니다.</p>`,{foot:`<button class="btn" data-a="closeSheet">닫기</button>`});
}
function pushAsk(){
 if(!LIVE||DB.push||DB.asked)return;DB.asked=true;save(true);
 if(!pushOK()){if(IOS||INAPP)appGuide('홈 화면에 깔아 두면 새 글과 일정 변경을 알림으로 받을 수 있어요');return}
 if(Notification.permission==='denied')return;
 openSheet('알림을 켤까요?',`<p>내가 맡은 현장에 글·사진이 올라오거나 일정이 바뀔 때, 새 공지가 올라올 때 휴대폰으로 알려 드립니다.</p><div class="stlist"><button class="btn big primary" data-a="pushOn">${ic('bell',18)} 알림 켜기</button><button class="btn big" data-a="closeSheet">나중에 할게요</button></div><p class="meta">전체 › 설정에서 언제든 끄고 켤 수 있어요.</p>`);
}

/* ═════════ 운영 4: 들어오는 문, 설정, 화면 틀 ═════════ */
function keepCode(){try{const u=new URL(location.href);if(u.searchParams.get('k')!==DB.code){u.searchParams.set('k',DB.code);history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}}
const inviteURL=()=>{try{const u=new URL(location.href);u.searchParams.set('k',DB.code);return u.origin+u.pathname+u.search}catch(e){return location.href}};
const inappNote=()=>INAPP?`<div class="note"><b>카카오톡 안에서 열렸어요.</b>\n여기서도 볼 수는 있지만, 알림을 받으려면 ${IOS?'사파리':'크롬'}로 열어 주세요.</div><button class="btn" data-a="openExternal">${IOS?'사파리':'기본 브라우저'}로 열기</button>`:'';
const wbrand=`<div class="brand"><b>EUNSUNG</b><span>WORK</span></div>`;
function renderWelcome(){
 const el=$('#welcome');if(!el)return;
 if(LIVE&&!DB.code){
  if(!$('#g-code'))el.innerHTML=`<div class="welcome"><div class="welcome-in">${wbrand}
   <div><h1>은성 직원 전용입니다</h1><p class="sub">회사에서 받은 접속코드를 한 번만 넣어 주세요. 이 기기에서는 다시 묻지 않아요.</p></div>
   <form class="gate" data-form="gate" novalidate>${inp('g-code','접속코드','',{req:1})}<button class="btn primary big" type="submit">들어가기</button></form>
   <p class="meta err" id="g-msg">${esc(GATEMSG)}</p><p class="meta">코드를 모르면 회사 단체방에 올라온 초대 주소를 다시 눌러 주세요.</p>${inappNote()}</div></div>`;
  else $('#g-msg').textContent=GATEMSG;
  return;
 }
 if(DB.me&&READY&&!DB.staff.some(s=>s.id===DB.me))DB.me='';
 if(DB.me){el.innerHTML='';return}
 if(LIVE&&!READY){el.innerHTML=`<div class="welcome"><div class="welcome-in">${wbrand}<div><h1>${NET==='ok'?'불러오는 중이에요':'연결을 기다리고 있어요'}</h1><p class="sub">${NET==='ok'?'잠시만 기다려 주세요.':'인터넷 연결을 확인해 주세요. 연결되면 자동으로 이어집니다.'}</p></div></div></div>`;return}
 el.innerHTML=`<div class="welcome"><div class="welcome-in">${wbrand}
  <div><h1>누구신가요?</h1><p class="sub">로그인은 없습니다. 처음 한 번만 이름을 골라 주세요. 이 기기에서는 다시 묻지 않아요.</p></div>
  ${TEAMS.map(t=>{const g=DB.staff.filter(s=>s.team===t);return g.length?`<section><h3>${t}</h3><div class="names">${g.map(s=>`<button class="chip" data-a="pickMe" data-id="${s.id}">${esc(s.name)}</button>`).join('')}</div></section>`:''}).join('')}
  <section><h3>${DB.staff.length?'내 이름이 없나요?':'아직 등록된 사람이 없어요'}</h3><p class="meta">이름과 전화번호를 한 번만 적으면 연락처에도 함께 올라갑니다.</p><div><button class="btn primary" data-a="joinMe">${ic('plus',18)} 내 이름 등록하기</button></div></section>
  ${inappNote()}</div></div>`;
}
function settingsX(){
 const m=me(),on=LIVE&&DB.push&&pushOK()&&Notification.permission==='granted';
 return `<section class="set"><h3>글자 크기</h3><div class="seg full" role="group" aria-label="글자 크기">${Object.keys(FSN).map(k=>`<button class="${DB.fs===k?'on':''}" data-a="setFs" data-k="${k}">${FSN[k]}</button>`).join('')}</div></section>
 <section class="set"><h3>이 기기에서 쓰는 이름</h3><p class="sub"><b>${esc(m.name)}</b>${m.team?' · '+esc(m.team):''}</p><p class="meta">로그인 없이 이름만 고르면 됩니다. 올리는 글과 사진에 이 이름이 붙어요.</p><div><button class="btn" data-a="changeMe">이름 다시 고르기</button></div></section>
 ${LIVE?`<section class="set"><h3>알림</h3>${on?`<p class="sub">이 기기에서 알림을 받고 있어요.</p><div class="row2"><button class="btn" data-a="pushTest">시험 알림 받아 보기</button><button class="btn" data-a="pushOff">알림 끄기</button></div>`:`<p class="sub">내가 맡은 현장에 글·사진이 올라오거나 일정이 바뀔 때, 새 공지가 올라올 때 알려 드려요.</p><div><button class="btn primary" data-a="pushOn">${ic('bell',18)} 알림 켜기</button></div>`}<div><button class="link" data-a="appGuide">휴대폰에 앱처럼 까는 방법 ${ic('chev',16)}</button></div></section>
 <section class="set"><h3>직원 초대</h3><p class="meta">이 주소를 받은 사람만 들어올 수 있어요. 회사 밖으로는 보내지 마세요.</p><div><button class="btn" data-a="copyInvite">${ic('copy',18)} 초대 주소 복사</button></div></section>
 <section class="set"><p class="meta">${NET==='ok'?'서버와 연결되어 있어요.':'지금은 연결이 끊겨 있어요.'}${DB.outbox.length?' 아직 올라가지 않은 내용 '+DB.outbox.length+'건은 연결되면 자동으로 올라갑니다.':''}</p><div><button class="btn" data-a="refetch">자료 새로 받기</button></div></section>`
 :`<section class="set"><p class="meta">지금은 미리보기입니다. 여기서 적은 내용은 이 기기에만 남고 다른 사람에게는 보이지 않아요.</p><div><button class="btn danger" data-a="reset">처음 상태로 되돌리기</button></div></section>`}`;
}
function renderChrome(){
 const key=S.view==='site'?(S.back==='cases'?'cases':'sites'):S.view;
 const act=DB.projects.filter(p=>p.status!=='done').length,unread=DB.notices.filter(n=>!n.read.includes(DB.me)).length;
 const ropen=(DB.reqs||[]).filter(r=>r.status==='new'||r.status==='doing').length;
 const cnt={sites:act?`<span class="cnt num">${act}</span>`:'',notices:unread?`<span class="cnt hot num">${unread}</span>`:'',requests:ropen?`<span class="cnt num">${ropen}</span>`:''};
 $('#sidenav').innerHTML=NAV.map(([v,n,i])=>`<button data-a="go" data-v="${v}" ${key===v?'aria-current="page"':''}>${ic(i,20)}<span>${n}</span>${cnt[v]||''}</button>`).join('');
 const m=me(),foot=!LIVE?'미리보기 · 적은 내용은 이 기기에만 남아요':NET!=='ok'?'연결 끊김 · 다시 연결되면 자동으로 맞춰요':'';
 $('#sidefoot').innerHTML=`<button class="me" data-a="settings">${av(DB.me,'sm')}<span><b>${esc(m.name)}</b><small>${esc([m.team,m.role].filter(Boolean).join(' · '))}</small></span></button>${foot?`<p class="sian">${foot}</p>`:''}`;
 $('#top').innerHTML=`<div class="brand"><b>EUNSUNG</b><span>WORK</span></div>
  <button class="searchwide" data-a="search">${ic('search',18)}<span>현장, 컬러, 용어, 이름 찾기</span></button>
  <button class="tb find" data-a="search">${ic('search',20)}<span>찾기</span></button>
  <button class="tb" data-a="fs" aria-label="글자 크기 바꾸기. 지금은 ${FSN[DB.fs]}"><span class="ga">가</span><span>글자 ${FSN[DB.fs]}</span></button>`;
 const tk=TABS.some(t=>t[0]===key)?key:'menu';
 $('#tabbar').innerHTML=TABS.map(([v,n,i])=>`<button data-a="${v==='menu'?'menu':'go'}" data-v="${v}" ${tk===v?'aria-current="page"':''}>${ic(i,24)}<span>${n}</span>${v==='menu'&&unread?'<i class="badge"></i>':''}</button>`).join('');
}
function openSite(id,from){
 if(!proj(id))return;
 if(S.view!=='site')S.back=from||S.view;else if(from)S.back=from;
 closeSheet();S.pid=id;S.view='site';S.logf='all';S.pending=[];S.draft='';renderAll();$('#scroll').scrollTop=0;
 try{if(location.hash.slice(1)!=='p-'+id)location.hash='p-'+id}catch(e){}
}
/* 알림이나 공유한 주소로 바로 들어온 경우: #p-현장, #n-공지 */
function deepLink(){
 const h=location.hash.slice(1);
 if(h.indexOf('p-')===0){const id=h.slice(2);if(S.view==='site'&&S.pid===id)return true;if(proj(id)){openSite(id,VIEWS.includes(S.view)?S.view:'sites');return true}if(LIVE&&!READY){PENDLINK=h;return true}return false}
 if(h.indexOf('q-')===0){const id=h.slice(2);if(req(id)){if(S.view!=='requests'){S.view='requests';renderAll()}openReq(id);return true}if(LIVE&&!READY){PENDLINK=h;return true}return false}
 if(h.indexOf('n-')===0){const id=h.slice(2);if(DB.notices.some(n=>n.id===id)){if(S.view!=='notices'){S.view='notices';renderAll()}openNotice(id);return true}if(LIVE&&!READY){PENDLINK=h;return true}return false}
 return false;
}
const startBox=()=>`<div class="note startbox"><b>아직 등록된 현장이 없어요.</b>\n문의가 들어오면 여기서 바로 등록해 주세요. 실측·시공 날짜만 넣어 두면 단계는 자동으로 넘어갑니다.\n<button class="btn primary sm" data-a="newSite">${ic('plus',18)} 첫 현장 등록하기</button></div>`;
const delBtn=(k,id,label)=>`<button type="button" class="btn danger" data-a="del" data-k="${k}" data-id="${id}">${label||'지우기'}</button>`;

/* 컬러·샘플북 */
function openColor(id){
 const c=color(id);if(!c)return;
 const ps=DB.projects.filter(p=>p.color===id).sort(siteSort);
 openSheet(c.name,`<div class="swhero tx-${c.id}"></div>
  <dl class="kv">${c.code?`<dt>코드</dt><dd class="num">${esc(c.code)}</dd>`:''}${c.en?`<dt>영문 이름</dt><dd>${esc(c.en)}</dd>`:''}<dt>소재</dt><dd>${esc(c.mat)}${c.collection?' · '+esc(c.collection):''}</dd><dt>색 계열</dt><dd>${esc(c.tone||'적지 않음')}</dd>${c.fin?`<dt>마감</dt><dd>${esc(c.fin)}</dd>`:''}${c.thick?`<dt>두께</dt><dd class="num">${esc(c.thick)}</dd>`:''}${c.size?`<dt>규격</dt><dd class="num">${esc(c.size)} mm</dd>`:''}<dt>샘플북</dt><dd>${esc(c.books.map(b=>(DB.books.find(x=>x.id===b)||{}).name).filter(Boolean).join(', ')||'없음')}</dd><dt>남은 재고</dt><dd>${hasStk(c)?`<b class="num">${c.stock}장</b> `:'<span class="tbd">안 적음</span> '}<button class="mini" data-a="openStock" data-id="${c.id}">재고·가격 보기</button></dd></dl>
  ${c.note?`<p class="note">${esc(c.note)}</p>`:''}
  <div><h3 class="mini-h">이 컬러로 작업한 현장 <span class="num">${ps.length}</span></h3>${ps.length?siteRows(ps):`<p class="empty">아직 없어요.</p>`}</div>
  ${byline(c.by,'등록')}`,{foot:`${delBtn('colors',c.id)}<button class="btn" data-a="editColor" data-id="${c.id}">고치기</button><button class="btn" data-a="closeSheet">닫기</button>`});
}
function openBookSheet(b){
 const cs=DB.colors.filter(c=>c.books.includes(b.id));
 openSheet(b.name,`${b.note?`<p class="sub">${esc(b.note)}</p>`:''}
  <div class="row2">${cs.length?`<button class="btn primary" data-a="bookColors" data-id="${b.id}">컬러 ${cs.length}개 보기</button>`:''}${b.pdf&&LIVE?`<a class="btn" href="${esc(asset(b.pdf))}" target="_blank" rel="noopener">${ic('file',18)} PDF로 열기</a>`:''}</div>
  <div class="pages">${(b.pages||[]).map((pg,i)=>`<figure><button type="button" data-a="pageView" data-id="${b.id}" data-n="${i}" aria-label="${i+1}쪽 크게 보기"><img src="${esc(asset(pg.img))}" alt="${esc(pg.title||b.name+' '+(i+1)+'쪽')}" loading="lazy"></button>${pg.title?`<figcaption><b>${esc(pg.title)}</b>${pg.rows&&pg.rows.length?`<ul>${pg.rows.map(r=>`<li class="num">${esc(r)}</li>`).join('')}</ul>`:''}</figcaption>`:''}</figure>`).join('')}</div>`,
  {foot:`<button class="btn" data-a="closeSheet">닫기</button>`});
}
/* 크게 보기: 현장 사진·도면, 샘플북 쪽 */
function viewerList(v){
 if(v.pages)return v.pages;
 const p=proj(v.pid);if(!p)return [];
 return allFiles(p).map(f=>{const l=p.log.find(x=>x.files&&x.files.includes(f))||{by:'',t:''};return {src:fileSrc(f),name:f.name,kind:f.kind==='drawing'?'도면':'사진',pdf:f.pdf?asset(f.url):'',cap:l.sys?'은성 홈페이지':staff(l.by).name+(l.t?' · '+fmtDate(l.t):'')}});
}
function renderViewer(){
 const v=S.viewer,el=$('#viewer');if(!v){el.innerHTML='';return}
 const list=viewerList(v);if(!list.length){S.viewer=null;el.innerHTML='';return}
 v.i=Math.max(0,Math.min(list.length-1,v.i));const f=list[v.i];
 el.innerHTML=`<div class="vw" role="dialog" aria-modal="true" aria-label="크게 보기">
  <div class="vw-top"><span><b>${esc(f.kind||'')}</b>${f.kind?' · ':''}${esc(f.name||'')} <span class="num">(${v.i+1}/${list.length})</span></span><button class="btn sm on-dark" data-a="vClose">${ic('close',18)} 닫기</button></div>
  <div class="vw-stage ${v.zoom?'zoom':''}" data-a="vZoom">${f.pdf?`<a class="btn on-dark big" href="${esc(f.pdf)}" target="_blank" rel="noopener">${ic('file',18)} PDF 열기</a>`:`<img src="${esc(f.src)}" alt="${esc(f.name||'')}">`}</div>
  <div class="vw-bot"><span class="vw-cap num">${esc(f.cap||'')}</span><button class="btn sm on-dark" data-a="vNav" data-n="-1" ${v.i===0?'disabled':''}>${ic('back',18)} 이전</button><button class="btn sm on-dark" data-a="vZoom">${v.zoom?'원래 크기로':'크게 확대'}</button><button class="btn sm on-dark" data-a="vNav" data-n="1" ${v.i===list.length-1?'disabled':''}>다음 ${ic('chev',18)}</button></div></div>`;
}

/* ═════════ 운영 5: 누르기·폼 동작 바꿔 끼우기 ═════════ */
A.pickMe=el=>{DB.me=el.dataset.id;save(true);renderAll();toast(me().name+'님, 반갑습니다');pushRefresh();setTimeout(pushAsk,700)};
A.joinMe=()=>{staffForm(null);S.joining=true};
A.newStaff=()=>{S.joining=false;staffForm(null)};
A.changeMe=()=>{DB.me='';save(true);closeSheet();renderAll()};
A.reset=el=>{if(!el.dataset.sure){el.dataset.sure='1';el.textContent='한 번 더 누르면 처음 상태로 되돌립니다';return}try{localStorage.removeItem(KEY)}catch(e){}const fs=DB.fs,who=DB.me;DB=load();DB.fs=fs;DB.me=DB.staff.some(s=>s.id===who)?who:'';Object.keys(TEX).forEach(k=>delete TEX[k]);texRules();save(true);closeSheet();go('home');toast('처음 상태로 되돌렸어요')};
A.refetch=async()=>{
 if(DB.outbox.length&&NET!=='ok'){toast('아직 올라가지 않은 내용이 있어요. 인터넷이 연결된 뒤에 눌러 주세요');return}
 closeSheet();toast('자료를 새로 받고 있어요');
 try{await sync()}catch(e){}
 DB.since='';sync();
};
A.pushOn=()=>pushOn();
A.pushOff=()=>pushOff();
A.pushTest=async()=>{try{await fn({action:'notify',from:DB.me,to:[DB.me],self:true,title:'은성 워크',body:'알림이 잘 도착했어요.',url:'home'});toast('시험 알림을 보냈어요. 잠시 뒤에 도착합니다')}catch(e){toast('보내지 못했어요. 잠시 뒤에 다시 눌러 주세요')}};
A.appGuide=()=>appGuide();
A.install=async()=>{if(!INSTALL)return;try{INSTALL.prompt();await INSTALL.userChoice}catch(e){}INSTALL=null;closeSheet()};
A.openExternal=()=>{if(/KAKAOTALK/i.test(UA))location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(inviteURL());else copyText(inviteURL(),'주소를 복사했어요. 사파리나 크롬 주소창에 붙여 넣어 주세요')};
A.copyInvite=()=>copyText(inviteURL(),'초대 주소를 복사했어요. 회사 단체방에 붙여 넣어 주세요');
A.del=el=>{
 if(!el.dataset.sure){el.dataset.sure='1';el.textContent='한 번 더 누르면 지웁니다';return}
 const k=el.dataset.k,id=el.dataset.id,arr=DB[k];if(!Array.isArray(arr))return;
 const i=arr.findIndex(x=>x.id===id);if(i<0){closeSheet();return}
 arr.splice(i,1);
 if(k==='projects'){DB.events=DB.events.filter(e=>e.pid!==id);closeSheet();S.view=S.back==='cases'?'cases':'sites';commit('지웠어요');syncHash();return}
 if(k==='staff'){DB.projects.forEach(p=>{p.team=p.team.filter(x=>x!==id)});DB.notices.forEach(n=>{n.read=n.read.filter(x=>x!==id)});if(DB.me===id)DB.me=''}
 if(k==='colors'){DB.projects.forEach(p=>{if(p.color===id)p.color=''});texRules()}
 closeSheet();commit('지웠어요');
};
A.delLog=el=>{
 if(!el.dataset.sure){el.dataset.sure='1';el.textContent='한 번 더 누르면 지웁니다';return}
 const p=proj(el.dataset.pid);if(!p)return;p.log=p.log.filter(l=>l.id!==el.dataset.id);commit('지웠어요');
};
A.openBook=el=>{const b=DB.books.find(x=>x.id===el.dataset.id);if(!b)return;if((b.pages&&b.pages.length)||b.pdf)openBookSheet(b);else A.bookColors(el)};
A.bookColors=el=>{closeSheet();S.cf.book=el.dataset.id;S.cf.tab='colors';S.cf.mat='전체';S.cf.tone='전체';S.cf.q='';renderView();$('#scroll').scrollTop=0};
A.pageView=el=>{const b=DB.books.find(x=>x.id===el.dataset.id);if(!b)return;S.viewer={pages:b.pages.map((pg,i)=>({src:asset(pg.img),name:pg.title||(i+1)+'쪽',kind:b.name,cap:b.name})),i:Number(el.dataset.n)||0,zoom:false};renderViewer()};
A.view=el=>{const p=proj(el.dataset.pid);if(!p)return;S.viewer={pid:p.id,i:Math.max(0,allFiles(p).findIndex(f=>f.id===el.dataset.fid)),zoom:false};renderViewer()};
A.vNav=el=>{const v=S.viewer;if(!v)return;const n=viewerList(v).length,i=v.i+Number(el.dataset.n);if(i<0||i>=n)return;v.i=i;v.zoom=false;renderViewer()};
A.vClose=()=>{S.viewer=null;renderViewer();if(STALE)setTimeout(softRender,0)};
{const adv=A.advance,setS=A.setStatus,wrap=fnc=>el=>{const p=proj(el.dataset.id),b=p&&p.status;fnc(el);const q=proj(el.dataset.id);if(q&&b!==q.status)noteSite(q,`'${stOf(q.status).n}' 단계로 바꿨어요`)};A.advance=wrap(adv);A.setStatus=wrap(setS)}
A.ack=el=>{const n=DB.notices.find(x=>x.id===el.dataset.id);if(!n||!DB.me)return;const i=n.read.indexOf(DB.me);if(i<0)n.read.push(DB.me);else n.read.splice(i,1);save();renderAll();openNotice(n.id);toast(i<0?'확인했다고 남겼어요':'확인을 취소했어요')};

C.pick=async el=>{
 const kind=el.dataset.kind,files=Array.prototype.slice.call(el.files||[]);el.value='';
 for(const f of files){
  const name=f.name.replace(/\.[^.]+$/,'').slice(0,40)||(kind==='drawing'?'도면':'사진');
  if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){
   if(!LIVE){toast('PDF는 실제 주소에서 올릴 수 있어요. 미리보기에서는 사진만 됩니다');continue}
   if(f.size>25*1048576){toast('PDF가 너무 커요. 25MB까지 올릴 수 있어요');continue}
   S.pending.push({id:uid(),kind,name,pdf:true,blob:f});continue;
  }
  try{S.pending.push({id:uid(),kind,name,src:await shrink(f,kind==='drawing'?2400:1600)})}
  catch(e){toast('이 파일은 열 수 없어요. 사진(JPG, PNG)이나 PDF를 골라 주세요')}
 }
 renderPend();
};
C.showcase=el=>{const p=proj(el.dataset.id);if(!p)return;p.showcase=el.checked;save();toast(el.checked?'시공 사례에 올렸어요':'시공 사례에서 내렸어요')};

FORMS.gate=async fd=>{
 const code=String(fd.get('code')||'').trim();
 if(!code){toast('접속코드를 적어 주세요');return}
 try{await rpc('work_check',{p_code:code})}
 catch(e){GATEMSG=e.bad?'접속코드가 맞지 않아요. 다시 확인해 주세요.':'인터넷 연결을 확인하고 다시 눌러 주세요.';renderWelcome();return}
 DB.code=code;GATEMSG='';save(true);keepCode();$('#welcome').innerHTML='';renderAll();sync();
};
FORMS.post=async(fd,f)=>{
 const pid=f.dataset.id,text=String(fd.get('text')||'').trim(),pend=S.pending.slice();
 if(!proj(pid))return;
 if(!text&&!pend.length){toast('글을 적거나 사진·도면을 골라 주세요');return}
 if(BUSY)return;
 let files;
 if(LIVE&&pend.length){
  const btn=f.querySelector('[type=submit]');BUSY=true;if(btn){btn.disabled=true;btn.textContent='올리는 중…'}
  try{
   files=[];
   for(const x of pend){
    if(x.pdf)files.push({id:x.id,kind:x.kind,name:x.name,pdf:true,url:await upload(x.blob,'pdf','application/pdf')});
    else{const url=await upload(dataBlob(x.src),'jpg','image/jpeg'),th=await upload(dataBlob(await scaleURL(x.src,520,.72)),'jpg','image/jpeg');files.push({id:x.id,kind:x.kind,name:x.name,url,th})}
   }
  }catch(e){BUSY=false;if(btn){btn.disabled=false;btn.textContent='올리기'}toast(e.bad?'접속코드를 다시 확인해 주세요':'올리지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요');return}
  BUSY=false;
 }else files=pend.map(x=>({id:x.id,kind:x.kind,name:x.name,src:x.src}));
 const p=proj(pid);if(!p){toast('그사이 이 현장이 지워졌어요');return}
 const hasPhoto=pend.some(x=>x.kind==='photo'),hasDwg=pend.some(x=>x.kind==='drawing');
 let msg=pend.length?'올렸어요':'글을 남겼어요';
 if(hasDwg&&(p.status==='inquiry'||p.status==='measure')){p.status='fab';p.pin=false;p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'status',to:'fab',text:''});msg="도면을 올려서 '가공' 단계가 됐어요"}
 p.log.push({id:uid(),t:nowT(),by:DB.me,kind:'post',text,files});
 const nd=files.filter(x=>x.kind==='drawing').length,nh=files.filter(x=>x.kind==='photo').length;
 noteSite(p,(text?text.replace(/\s+/g,' ').slice(0,70):'')+(nd||nh?(text?' ':'')+'('+[nh?'사진 '+nh+'장':'',nd?'도면 '+nd+'장':''].filter(Boolean).join(', ')+')':''));
 if(S.view==='site'&&S.pid===pid){S.pending=[];S.draft=''}
 commit(msg);
 if(hasPhoto&&p.status==='install')openSheet('시공이 끝났나요?',`<p class="sub">${esc(p.title)}</p><p>사진을 올렸어요. 시공이 모두 끝났으면 완료로 바꿔 주세요. 시공 사례에도 자동으로 올라갑니다.</p><div class="stlist"><button class="btn big primary" data-a="setStatus" data-id="${p.id}" data-k="done">네, 시공 완료</button><button class="btn big" data-a="closeSheet">아직 진행 중이에요</button></div>`);
};
FORMS.color=async(fd,f)=>{
 const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={name:g('name'),code:g('code'),mat:g('mat'),tone:g('tone'),fin:g('fin'),thick:g('thick'),size:g('size'),note:g('note'),books:fd.getAll('books')};
 if(!data.name){toast('컬러 이름을 적어 주세요');return}
 if(BUSY)return;
 let img='';const photo=S.colorPhoto;
 if(photo&&LIVE){BUSY=true;try{img=await upload(dataBlob(photo),'jpg','image/jpeg')}catch(e){BUSY=false;toast('사진을 올리지 못했어요. 다시 눌러 주세요');return}BUSY=false}
 let c;
 if(id){c=color(id);if(!c)return;Object.assign(c,data)}
 else{c=Object.assign({id:uid(),by:DB.me,at:nowT(),tx:mkTx(data.tone,g('pat'))},data);DB.colors.push(c)}
 if(img){c.img=img;delete c.photo}else if(photo){c.photo=photo;delete c.img;c.rev=(c.rev||0)+1}
 S.colorPhoto='';tidy(DB);texRules();closeSheet();commit(id?'저장했어요':'컬러를 등록했어요');
};
FORMS.staff=(fd,f)=>{
 const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={name:g('name'),team:g('team'),role:g('role'),phone:g('phone'),note:g('note'),req:!!fd.get('req')};
 if(!data.name||!data.phone){toast('이름과 전화번호를 적어 주세요');return}
 const join=!id&&S.joining;S.joining=false;
 if(id){const s=DB.staff.find(x=>x.id===id);if(s)Object.assign(s,data)}
 else{let s=DB.staff.find(x=>x.name===data.name&&tel(x.phone)===tel(data.phone));if(!s){s=Object.assign({id:uid()},data);DB.staff.push(s)}if(join)DB.me=s.id}
 closeSheet();commit(id?'저장했어요':join?data.name+'님, 반갑습니다':'등록했어요');
 if(join){pushRefresh();setTimeout(pushAsk,700)}
};
{const sched=FORMS.sched,ev=FORMS.event,notice=FORMS.notice,site=FORMS.site;
 const dk=p=>p?[p.measureDate,p.measureTime,p.fabStart,p.fabEnd,p.installDate,p.installEnd,p.installTime].join('|'):'';
 const dline=p=>[p.measureDate?'실측 '+fmtS(p.measureDate):'',p.installDate?'시공 '+fmtS(p.installDate):''].filter(Boolean).join(', ');
 FORMS.sched=(fd,f)=>{const p=proj(f.dataset.id),b=dk(p);sched(fd,f);if(p&&dk(p)!==b)noteSite(p,'일정을 바꿨어요'+(dline(p)?' · '+dline(p):''))};
 FORMS.event=fd=>{const pid=String(fd.get('pid')||''),p=pid?proj(pid):null,b=dk(p),n=DB.events.length;ev(fd);
  if(p&&dk(p)!==b)noteSite(p,'일정을 잡았어요'+(dline(p)?' · '+dline(p):''));
  else if(DB.events.length>n){const e=DB.events[DB.events.length-1];note({to:'all',title:'새 일정',body:me().name+' · '+e.title+' '+fmtS(e.date)+(e.time?' '+e.time:''),url:'calendar'})}};
 FORMS.notice=(fd,f)=>{const n=DB.notices.length;notice(fd,f);if(DB.notices.length>n){const x=DB.notices[DB.notices.length-1];note({to:'all',title:'['+x.kind+'] '+x.title,body:me().name+' · '+x.body.replace(/\s+/g,' ').slice(0,90),url:'n-'+x.id})}};
 FORMS.site=(fd,f)=>{const n=DB.projects.length;site(fd,f);if(!f.dataset.id&&DB.projects.length>n){const p=DB.projects.find(x=>x.id===S.pid)||DB.projects[0];if(p&&p.status!=='done')note({to:'all',title:p.status==='inquiry'?'새 문의':'새 현장',body:me().name+' · '+p.title+(p.region?' ('+p.region+')':''),url:'p-'+p.id})}};
}
document.addEventListener('focusout',()=>{if(STALE)setTimeout(softRender,200)});

/* ═════════ 요청·건의: 홈페이지에서 고칠 곳, 필요한 샘플북·자료, 앱에서 불편한 점 ═════════
   답글은 요청 문서 안에 r_<id> 칸으로 하나씩 둔다. 두 사람이 동시에 답글을 달아도 서로 지워지지 않는다. */
const RCATS=['홈페이지','샘플북·자료','앱(은성 워크)','기타'];
const RST=[['new','접수','inquiry'],['doing','처리 중','fab'],['done','완료','done'],['hold','보류','drawing']];
const rst=k=>RST.find(x=>x[0]===k)||RST[0];
const rstl=k=>`<span class="st"><i class="dot d-${rst(k)[2]}"></i>${rst(k)[1]}</span>`;
const req=id=>DB.reqs.find(r=>r.id===id);
const replies=r=>Object.keys(r).filter(k=>k.indexOf('r_')===0&&r[k]).map(k=>Object.assign({k},r[k])).sort((a,b)=>cmp(a.at,b.at));
const handlers=()=>DB.staff.filter(x=>x.req).map(x=>x.id);
const ropen=r=>r.status==='new'||r.status==='doing';
S.rf={st:'open',cat:'전체'};S.reqPend=[];
function reqNote(r,body){const to=[r.by].concat(handlers(),replies(r).map(x=>x.by)).filter((x,i,a)=>x&&a.indexOf(x)===i);note({to,title:'요청 · '+r.title,body:me().name+' · '+body,url:'q-'+r.id,tag:'q-'+r.id})}
function reqList(){
 const f=S.rf,a=DB.reqs.filter(r=>(f.st==='all'||(f.st==='open'?ropen(r):r.status===f.st))&&(f.cat==='전체'||r.cat===f.cat)).sort((x,y)=>cmp(y.at,x.at));
 if(!a.length)return `<p class="empty box">${f.st==='open'?'지금 처리할 요청이 없어요.':'해당하는 요청이 없어요.'}</p>`;
 return `<ul class="list">${a.map(r=>{const n=replies(r).length,body=String(r.body||'').replace(/\s+/g,' '),nf=(r.files||[]).length;
  return `<li><button class="row top" data-a="openReq" data-id="${r.id}"><span class="row-b"><b>${esc(r.title)}</b>${body?`<span class="ex">${esc(body.slice(0,64))}${body.length>64?'…':''}</span>`:''}<span class="meta">${esc(r.cat)} · ${esc(staff(r.by).name)} · ${rel(r.at)}${n?' · 답글 '+n:''}${nf?' · 사진 '+nf:''}</span></span>${rstl(r.status)}</button></li>`}).join('')}</ul>`;
}
V.requests=()=>{
 const f=S.rf,hs=handlers(),cntOf=k=>DB.reqs.filter(r=>k==='open'?ropen(r):r.status===k).length;
 return `<header class="pg-h"><div><h1>요청·건의</h1><p class="sub">홈페이지에서 고칠 곳, 필요한 샘플북·자료, 이 앱에서 불편한 점을 올려 주세요. ${hs.length?esc(staffNames(hs,2))+' 님이':'담당자가'} 확인하고 처리 상황을 여기에 남깁니다.</p></div><button class="btn primary" data-a="newReq">${ic('plus',18)} 요청 올리기</button></header>
 <div class="chips" role="group" aria-label="처리 상태 고르기">${[['open','처리할 것'],['done','완료'],['hold','보류'],['all','전체']].map(c=>`<button class="chip ${f.st===c[0]?'on':''}" data-a="reqFilter" data-k="${c[0]}">${c[1]}${c[0]!=='all'?` <span class="num">${cntOf(c[0])}</span>`:''}</button>`).join('')}</div>
 <div class="chips" role="group" aria-label="종류 고르기">${['전체'].concat(RCATS).map(c=>`<button class="chip ${f.cat===c?'on':''}" data-a="reqCat" data-k="${esc(c)}">${c==='전체'?'종류 전체':esc(c)}</button>`).join('')}</div>
 <div id="vlist">${reqList()}</div>`;
};
function openReq(id){
 const r=req(id);if(!r)return;const rs=replies(r),fl=r.files||[];
 openSheet('요청·건의',`<div>${rstl(r.status)}</div><h1>${esc(r.title)}</h1>
  ${byline(r.by,esc(r.cat)+' · '+fmtDT(r.at))}
  ${r.body?`<p class="nbody">${esc(r.body)}</p>`:''}
  ${fl.length?`<div class="thumbs">${fl.map((f,i)=>`<button class="th photo" data-a="reqView" data-id="${r.id}" data-n="${i}" aria-label="사진 크게 보기"><img src="${fileSrc(f,1)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}
  <div><h3 class="mini-h">처리 상태</h3><div class="seg full" role="group" aria-label="처리 상태 바꾸기">${RST.map(x=>`<button class="${r.status===x[0]?'on':''}" data-a="reqStatus" data-id="${r.id}" data-k="${x[0]}">${x[1]}</button>`).join('')}</div></div>
  <div><h3 class="mini-h">답글 <span class="num">${rs.length}</span></h3>${rs.length?`<ol class="tl">${rs.map(x=>`<li class="tl-p">${av(x.by,'sm')}<div class="tl-b"><div class="tl-h"><b>${esc(staff(x.by).name)}</b><span class="meta">${esc(staff(x.by).team)}</span><time class="meta num">${fmtDT(x.at)}</time><button type="button" class="mini" data-a="delReply" data-id="${r.id}" data-k="${x.k}">지우기</button></div><p>${esc(x.text)}</p></div></li>`).join('')}</ol>`:`<p class="empty">아직 답글이 없어요.</p>`}</div>
  <form class="gate" data-form="reqReply" data-id="${r.id}" novalidate>${area('rq-reply','답글 쓰기','',{rows:2,ph:'예) 수정해서 올렸습니다 / 내일 오전에 가져다 드릴게요'})}<div><button class="btn primary" type="submit">답글 남기기</button></div></form>`,
  {foot:`${delBtn('reqs',r.id)}<button class="btn" data-a="editReq" data-id="${r.id}">고치기</button><button class="btn" data-a="closeSheet">닫기</button>`});
}
function reqForm(r){
 const e=r||{cat:'홈페이지',title:'',body:''};S.reqPend=[];
 openSheet(r?'요청 고치기':'요청·건의 올리기',`${sel('rq-cat','종류',RCATS,e.cat)}${inp('rq-title','제목',e.title,{req:1,ph:'예) 홈페이지 시공 사례에 11월 현장을 추가해 주세요'})}${area('rq-body','내용',e.body,{rows:5,ph:'어느 화면의 무엇을 어떻게 바꾸면 좋을지, 언제까지 필요한지 적어 주세요'})}
  ${r?'':`<div class="f"><span>사진·화면 캡처 (있으면)</span><label class="btn"><input type="file" accept="image/*" multiple class="sr" data-c="reqPick" id="rq-pick">${ic('camera',18)} 사진 고르기</label><div id="rq-pend" class="thumbs"></div></div>`}`,{form:'req',id:r?r.id:'',ok:r?'저장하기':'올리기',focus:!r});
}
function renderReqPend(){const el=$('#rq-pend');if(el)el.innerHTML=S.reqPend.map((f,i)=>`<span class="pd"><img src="${f.src}" alt=""><em>사진</em><button type="button" class="mini" data-a="reqUnpend" data-i="${i}">빼기</button></span>`).join('')}
A.reqFilter=el=>{S.rf.st=el.dataset.k;renderView()};
A.reqCat=el=>{S.rf.cat=el.dataset.k;renderView()};
A.newReq=()=>reqForm(null);
A.openReq=el=>openReq(el.dataset.id);
A.editReq=el=>reqForm(req(el.dataset.id));
A.reqUnpend=el=>{S.reqPend.splice(Number(el.dataset.i),1);renderReqPend()};
A.reqView=el=>{const r=req(el.dataset.id);if(!r)return;S.viewer={pages:(r.files||[]).map(f=>({src:fileSrc(f),name:r.title,kind:'사진',cap:staff(r.by).name})),i:Number(el.dataset.n)||0,zoom:false};renderViewer()};
A.reqStatus=el=>{
 const r=req(el.dataset.id),k=el.dataset.k;if(!r||r.status===k)return;
 r.status=k;if(k==='done')r.doneAt=nowT();else delete r.doneAt;
 reqNote(r,`처리 상태가 '${rst(k)[1]}'(으)로 바뀌었어요`);commit(`'${rst(k)[1]}'(으)로 바꿨어요`);openReq(r.id);
};
A.delReply=el=>{
 if(!el.dataset.sure){el.dataset.sure='1';el.textContent='한 번 더 누르면 지웁니다';return}
 const r=req(el.dataset.id);if(!r)return;delete r[el.dataset.k];commit('지웠어요');openReq(r.id);
};
C.reqPick=async el=>{
 const files=Array.prototype.slice.call(el.files||[]);el.value='';
 for(const f of files){try{S.reqPend.push({id:uid(),name:f.name.replace(/\.[^.]+$/,'').slice(0,40)||'사진',src:await shrink(f,1600)})}catch(e){toast('이 파일은 열 수 없어요. 사진(JPG, PNG)을 골라 주세요')}}
 renderReqPend();
};
FORMS.req=async(fd,f)=>{
 const g=k=>String(fd.get(k)||'').trim(),id=f.dataset.id,data={cat:g('cat'),title:g('title'),body:g('body')};
 if(!data.title){toast('제목을 적어 주세요');return}
 if(id){const r=req(id);if(r)Object.assign(r,data);closeSheet();commit('저장했어요');if(r)openReq(r.id);return}
 if(BUSY)return;
 const pend=S.reqPend.slice();let files=[];
 if(LIVE&&pend.length){
  const btn=f.querySelector('[type=submit]');BUSY=true;if(btn){btn.disabled=true;btn.textContent='올리는 중…'}
  try{for(const x of pend){const url=await upload(dataBlob(x.src),'jpg','image/jpeg'),th=await upload(dataBlob(await scaleURL(x.src,520,.72)),'jpg','image/jpeg');files.push({id:x.id,kind:'photo',name:x.name,url,th})}}
  catch(e){BUSY=false;if(btn){btn.disabled=false;btn.textContent='올리기'}toast(e.bad?'접속코드를 다시 확인해 주세요':'올리지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요');return}
  BUSY=false;
 }else files=pend.map(x=>({id:x.id,kind:'photo',name:x.name,src:x.src}));
 const r=Object.assign({id:uid(),by:DB.me,at:nowT(),status:'new',files},data);DB.reqs.push(r);S.reqPend=[];
 const hs=handlers();note({to:hs.length?hs:'all',title:'새 요청 · '+r.cat,body:me().name+' · '+r.title,url:'q-'+r.id,tag:'q-'+r.id});
 S.rf.st='open';S.rf.cat='전체';closeSheet();commit('올렸어요. 처리 상황은 여기에서 볼 수 있어요');
};
FORMS.reqReply=(fd,f)=>{
 const r=req(f.dataset.id),text=String(fd.get('reply')||'').trim();if(!r)return;
 if(!text){toast('답글을 적어 주세요');return}
 r['r_'+uid()]={by:DB.me,at:nowT(),text};
 reqNote(r,text.replace(/\s+/g,' ').slice(0,80));commit('답글을 남겼어요');openReq(r.id);
};

/* 등록 폼: '기타 (직접 입력)'을 고르면 적는 칸이 나온다 */
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.id)return;
 if(t.id==='pf-item'){const b=$('#pf-item-etc');if(b){b.hidden=t.value!=='기타';if(!b.hidden){const i=$('#pf-itemEtc');if(i)i.focus()}}}
 if(t.id==='pf-color'||t.id==='pf-mat'){const b=$('#pf-color-etc'),c=$('#pf-color');if(b&&c){b.hidden=c.value!=='__etc';if(!b.hidden&&t.id==='pf-color'){const i=$('#pf-colorEtc');if(i)i.focus()}}}
});

/* ═════════ 재고·가격: 컬러마다 남은 장수, 원자재 값, 파는 값 ═════════
   컬러 문서에 칸을 더해서 둔다. 서버(표·함수)는 그대로다.
   · 재고: stock(장), stockNote(메모), stockBy·stockAt(마지막으로 고친 사람·때), sl_<id>(고친 기록, 최근 10개)
   · 가격: cost(원자재 값), priceRetail·priceTrade·priceHigh·priceLow·priceMin, priceUnit(기준), priceNote, priceBy·priceAt
   계산은 하지 않는다. 적어 둔 값을 보여 주기만 한다. */
const PRICES=[['cost','원자재 값','LX 하우시스에서 들여오는 값'],['priceRetail','소비자 가격',''],['priceTrade','업자 가격',''],['priceHigh','비싸게 팔 때',''],['priceLow','싸게 팔 때',''],['priceMin','최소 가격','이 아래로는 안 팔아요']];
const PLIST=['cost','priceRetail','priceTrade','priceMin'];
const PUNITS=[['장당','장당 (1장 값)'],['m당','m당 (길이 1m 값)'],['㎡당','㎡당 (넓이 1㎡ 값)']];
const isNum=v=>typeof v==='number'&&isFinite(v);
const won=v=>isNum(v)?v.toLocaleString('ko-KR'):'';
const digits=v=>String(v==null?'':v).replace(/[^0-9]/g,'');
const hasStk=c=>!!c&&isNum(c.stock);
const hasPrice=c=>PRICES.some(p=>isNum(c[p[0]]));
const cname=c=>c.name+(c.thick?' '+c.thick:'');
const stkState=c=>!hasStk(c)?'none':c.stock>0?'in':'out';
const stkTxt=c=>hasStk(c)?(c.stock>0?'재고 '+c.stock+'장':'재고 없음'):'';
const stkLabel=c=>c.stock>0?`<span class="st"><i class="dot d-done"></i>바로 가능</span>`:`<span class="st"><i class="dot d-inquiry"></i>없음</span>`;
const stkLogs=c=>Object.keys(c).filter(k=>k.indexOf('sl_')===0&&c[k]).map(k=>Object.assign({k},c[k])).sort((a,b)=>cmp(b.at,a.at)||cmp(b.k,a.k));
S.sf={tab:'stock',mat:'전체',st:'all',q:''};

const stockRow=c=>`<li><button class="row" data-a="openStock" data-id="${c.id}">${sw(c.id)}<span class="row-b"><b>${esc(cname(c))}</b><span class="meta num">${esc([c.code,c.mat].filter(Boolean).join(' · '))}</span>${c.stockNote?`<span class="meta">${esc(c.stockNote)}</span>`:''}</span><span class="stk">${hasStk(c)?`<b class="num">${c.stock}장</b>${stkLabel(c)}`:'<span class="tbd">안 적음</span>'}</span>${ic('chev',18)}</button></li>`;
const priceRow=c=>`<li><button class="row prow" data-a="openStock" data-id="${c.id}">${sw(c.id)}<span class="row-b"><b>${esc(cname(c))}</b><span class="meta num">${esc([c.code,c.mat,hasPrice(c)?(c.priceUnit||'장당'):''].filter(Boolean).join(' · '))}</span></span>${hasPrice(c)?'':'<span class="stk"><span class="tbd">안 적음</span></span>'}${ic('chev',18)}${hasPrice(c)?`<span class="pcs">${PLIST.map(k=>`<span class="pc"><span class="meta">${PRICES.find(p=>p[0]===k)[1]}</span>${isNum(c[k])?`<b class="num">${won(c[k])}</b>`:'<span class="tbd">–</span>'}</span>`).join('')}</span>`:''}</button></li>`;
function stockList(){
 const f=S.sf,q=f.q.trim().toLowerCase(),price=f.tab==='price';
 let a=DB.colors.filter(c=>(f.mat==='전체'||c.mat===f.mat)&&(!q||[c.name,c.code,c.en,c.mat,c.tone,c.stockNote].join(' ').toLowerCase().includes(q)));
 if(!price&&f.st!=='all')a=a.filter(c=>stkState(c)===f.st);
 const rank=price?(c=>hasPrice(c)?0:1):(c=>({in:0,out:1,none:2}[stkState(c)]));
 a=a.map((c,i)=>[c,i]).sort((x,y)=>rank(x[0])-rank(y[0])||x[1]-y[1]).map(x=>x[0]);
 if(!a.length)return `<p class="empty box">조건에 맞는 컬러가 없어요.</p>`;
 return `<ul class="list">${a.map(price?priceRow:stockRow).join('')}</ul>`;
}
V.stock=()=>{
 const f=S.sf,price=f.tab==='price',inMat=DB.colors.filter(c=>f.mat==='전체'||c.mat===f.mat),cnt=k=>inMat.filter(c=>stkState(c)===k).length;
 const none=price?!DB.colors.some(hasPrice):!DB.colors.some(hasStk);
 return `<header class="pg-h"><div><h1>재고·가격</h1><p class="sub">컬러마다 남은 장수와 가격을 봅니다. 가격은 회사 밖으로 보여 주지 마세요.</p></div></header>
 <div class="tools stk-tools"><div class="seg" role="group" aria-label="보는 내용"><button class="${price?'':'on'}" data-a="stockTab" data-k="stock">남은 장수</button><button class="${price?'on':''}" data-a="stockTab" data-k="price">가격</button></div>
  <label class="search" for="q-stock">${ic('search',18)}<input id="q-stock" type="search" data-i="qStock" value="${esc(f.q)}" placeholder="컬러 이름, 코드로 찾기" aria-label="컬러 찾기"></label></div>
 <div class="chips" role="group" aria-label="소재 고르기">${['전체'].concat(MATS).map(m=>`<button class="chip ${f.mat===m?'on':''}" data-a="stockMat" data-k="${m}">${m==='전체'?'소재 전체':m}</button>`).join('')}</div>
 ${price?'':`<div class="chips" role="group" aria-label="재고 상태 고르기">${[['all','전체'],['in','바로 가능'],['out','없음'],['none','안 적음']].map(c=>`<button class="chip ${f.st===c[0]?'on':''}" data-a="stockSt" data-k="${c[0]}">${c[1]}${c[0]==='all'?'':` <span class="num">${cnt(c[0])}</span>`}</button>`).join('')}</div>`}
 ${none?`<p class="note">${price?'아직 가격을 적은 컬러가 없어요.\n컬러를 누르고 \'가격 적기\'에서 원자재 값과 파는 값을 적어 주세요.':'아직 장수를 적은 컬러가 없어요.\n컬러를 눌러 지금 있는 장수를 적어 주세요. 한 번 적어 두면 쓸 때마다 − 단추만 누르면 됩니다.'}</p>`:''}
 <div id="vlist">${stockList()}</div>
 <p class="meta">찾는 컬러가 없으면 먼저 등록해 주세요. <button class="mini" data-a="newColor">컬러 등록</button></p>`;
};
function openStock(id){
 const c=color(id);if(!c)return;
 const logs=stkLogs(c).slice(0,5),ps=DB.projects.filter(p=>p.color===id&&p.status!=='done').sort(siteSort);
 openSheet('재고·가격',`<div class="who">${sw(c.id,'lg')}<div><h1>${esc(cname(c))}</h1><p class="sub num">${esc([c.code,c.mat,c.size?c.size+' mm':''].filter(Boolean).join(' · '))}</p></div></div>
  <div class="f"><span>남은 장수</span><div class="stepper"><button type="button" class="btn" data-a="stkStep" data-n="-1" aria-label="한 장 줄이기">−</button><input id="sk-n" name="n" type="text" inputmode="numeric" autocomplete="off" value="${hasStk(c)?c.stock:''}" placeholder="0" aria-label="남은 장수"><b>장</b><button type="button" class="btn" data-a="stkStep" data-n="1" aria-label="한 장 늘리기">+</button></div>
   <span class="meta num">${hasStk(c)?(c.stockAt?esc(staff(c.stockBy).name)+' · '+fmtDT(c.stockAt)+'에 고침':''):'아직 적은 적이 없어요. 지금 있는 장수를 적어 주세요.'}</span></div>
  ${inp('sk-stockNote','메모',c.stockNote,{ph:'예) 12/15에 5장 더 들어옴 · 주문하면 3일 걸림'})}
  <div><div class="sec-h"><h3>가격 <small>${esc(c.priceUnit||'장당')}</small></h3><button type="button" class="link" data-a="editPrice" data-id="${c.id}">${hasPrice(c)?'가격 고치기':'가격 적기'} ${ic('chev',16)}</button></div>
   ${hasPrice(c)?`<dl class="kv wide">${PRICES.filter(p=>isNum(c[p[0]])).map(p=>`<dt>${p[1]}</dt><dd class="num"><b>${won(c[p[0]])}</b>원</dd>`).join('')}</dl>${c.priceNote?`<p class="note">${esc(c.priceNote)}</p>`:''}${c.priceAt?`<p class="meta num pby">${esc(staff(c.priceBy).name)} · ${fmtDT(c.priceAt)}에 고침</p>`:''}`:`<p class="empty">아직 가격을 적지 않았어요.</p>`}</div>
  ${ps.length?`<div><h3 class="mini-h">이 컬러로 진행 중인 현장 <span class="num">${ps.length}</span></h3><div class="list">${ps.map(p=>`<button type="button" class="row" data-a="openSite" data-id="${p.id}"><span class="row-b"><b>${esc(p.title)}</b><span class="meta num">${esc(keyDate(p))}</span></span>${stl(p.status)}</button>`).join('')}</div></div>`:''}
  ${logs.length?`<div><h3 class="mini-h">장수를 고친 기록</h3><ul class="slog">${logs.map(l=>`<li><span class="num">${fmtDT(l.at)}</span><span>${esc(staff(l.by).name)}</span><b class="num">${l.first?'처음 적음 · '+l.n+'장':l.d?(l.d>0?'+':'−')+Math.abs(l.d)+'장 · 남은 '+l.n+'장':'다시 세어 봄 · '+l.n+'장'}</b></li>`).join('')}</ul></div>`:''}`,
  {form:'stock',id:c.id});
}
function priceForm(id){
 const c=color(id);if(!c)return;
 const m=k=>{const p=PRICES.find(x=>x[0]===k);return fld('pr-'+k,p[1]+(p[2]?` <small>${p[2]}</small>`:''),`<input id="pr-${k}" name="${k}" type="text" inputmode="numeric" autocomplete="off" data-i="money" value="${won(c[k])}" placeholder="원">`)};
 openSheet(hasPrice(c)?'가격 고치기':'가격 적기',`<p class="sub">${esc(cname(c))} · ${esc(c.mat)}</p>
  ${sel('pr-priceUnit','가격 기준',PUNITS,c.priceUnit||'장당')}
  ${m('cost')}
  <div class="row2">${m('priceRetail')}${m('priceTrade')}</div>
  <div class="row2">${m('priceHigh')}${m('priceLow')}</div>
  ${m('priceMin')}
  ${area('pr-priceNote','가격 메모',c.priceNote,{rows:3,ph:'예) 부가세 따로 · 시공비는 따로 · 20T는 값이 다름'})}
  <p class="meta">안 정한 칸은 비워 두세요. 여기 적은 가격은 은성 워크에 들어온 직원 모두가 봅니다.</p>`,{form:'price',id:c.id});
}
A.stockTab=el=>{S.sf.tab=el.dataset.k;renderView()};
A.stockMat=el=>{S.sf.mat=el.dataset.k;renderView()};
A.stockSt=el=>{S.sf.st=el.dataset.k;renderView()};
A.openStock=el=>openStock(el.dataset.id);
A.editPrice=el=>priceForm(el.dataset.id);
A.stkStep=el=>{const i=$('#sk-n');if(!i)return;i.value=Math.max(0,Math.min(9999,(Number(digits(i.value))||0)+Number(el.dataset.n)))};
I.qStock=v=>{S.sf.q=v;$('#vlist').innerHTML=stockList()};
I.money=(v,el)=>{const d=digits(v).slice(0,11);el.value=d?Number(d).toLocaleString('ko-KR'):''};
FORMS.stock=(fd,f)=>{
 const c=color(f.dataset.id);if(!c)return;
 const raw=digits(fd.get('n')),note=String(fd.get('stockNote')||'').trim(),noteCh=note!==(c.stockNote||'');
 if(raw===''&&!noteCh){toast(hasStk(c)?'바뀐 내용이 없어요':'남은 장수를 적어 주세요');return}
 let msg='저장했어요';
 if(raw!==''){
  const n=Math.min(9999,Number(raw)),first=!hasStk(c),d=first?n:n-c.stock,t=nowT();
  if(first||d||!noteCh){
   msg=first?n+'장으로 적었어요':d?c.stock+'장 → '+n+'장으로 고쳤어요':'지금 장수가 맞다고 남겼어요';
   c.stock=n;c.stockBy=DB.me;c.stockAt=t;
   c['sl_'+uid()]=first?{by:DB.me,at:t,d:n,n,first:true}:{by:DB.me,at:t,d,n};
   stkLogs(c).slice(10).forEach(l=>{delete c[l.k]});
  }
 }
 if(note)c.stockNote=note;else delete c.stockNote;
 closeSheet();commit(msg);
};
FORMS.price=(fd,f)=>{
 const c=color(f.dataset.id);if(!c)return;let ch=0;
 PRICES.forEach(p=>{const raw=digits(fd.get(p[0])),v=raw===''?null:Number(raw),old=isNum(c[p[0]])?c[p[0]]:null;if(v!==old){ch++;if(v===null)delete c[p[0]];else c[p[0]]=v}});
 const unit=String(fd.get('priceUnit')||'장당'),note=String(fd.get('priceNote')||'').trim();
 if(unit!==(c.priceUnit||'장당')){ch++;c.priceUnit=unit}
 if(note!==(c.priceNote||'')){ch++;if(note)c.priceNote=note;else delete c.priceNote}
 if(!ch){openStock(c.id);toast('바뀐 내용이 없어요');return}
 c.priceBy=DB.me;c.priceAt=nowT();
 commit('가격을 저장했어요');openStock(c.id);
};

/* ═════════ 조직도: 연락처에 적어 둔 팀과 직급으로 그린다 (따로 입력하지 않는다) ═════════
   맨 위에 대표·임원, 그 아래 팀마다 한 묶음. 팀 안에서는 직급이 높은 순서, 같으면 이름 순서.
   직급은 '직급·직책' 칸에 적은 글자에서 알아본다. 아래 목록에 없는 말은 맨 뒤로 간다. */
const RANKS=['회장','대표','부사장','사장','전무','상무','이사','본부장','공장장','실장','부장','팀장','차장','과장','반장','소장','대리','주임','기사','매니저','사원','인턴'];
const rankOf=s=>{const r=String(s.role||'');for(let i=0;i<RANKS.length;i++)if(r.includes(RANKS[i]))return i;return 99};
const isExec=s=>rankOf(s)<7;
const orgSort=(a,b)=>rankOf(a)-rankOf(b)||String(a.name).localeCompare(String(b.name),'ko');
const orgP=(s,cls)=>`<button class="org-p ${cls||''}" data-a="openStaff" data-id="${s.id}"><b>${esc(s.name)}</b><span class="meta">${esc(s.role||'')}</span></button>`;
function orgGroups(){
 const top=DB.staff.filter(isExec).sort(orgSort),rest=DB.staff.filter(s=>!isExec(s));
 const teams=TEAMS.map(t=>[t,rest.filter(s=>s.team===t).sort(orgSort)]).filter(g=>g[1].length);
 const etc=rest.filter(s=>!TEAMS.includes(s.team)).sort(orgSort);if(etc.length)teams.push(['그 밖',etc]);
 return {top,teams};
}
function orgChart(){
 if(!DB.staff.length)return `<p class="empty box">아직 등록된 직원이 없어요. '직원 등록'으로 이름과 팀, 직급을 적으면 조직도가 그려집니다.</p>`;
 const g=orgGroups();
 return `<div class="org">${g.top.length?`<div class="org-top">${g.top.map(s=>orgP(s,'top')).join('')}</div><i class="org-stem"></i>`:''}
  <div class="org-teams">${g.teams.map(t=>`<section class="org-t"><h3 class="grp-h">${esc(t[0])}<span class="num">${t[1].length}</span></h3><div class="list">${t[1].map(s=>orgP(s)).join('')}</div></section>`).join('')}</div></div>`;
}
S.tf.mode='list';
V.contacts=()=>{
 const org=S.tf.mode==='org';
 return `<header class="pg-h"><div><h1>연락처·조직도</h1><p class="sub">직원 <span class="num">${DB.staff.length}</span>명. 이름을 누르면 전화번호와 맡은 일, 맡은 현장이 보여요.</p></div><button class="btn primary" data-a="newStaff">${ic('plus',18)} 직원 등록</button></header>
 <div class="tools stk-tools"><div class="seg" role="group" aria-label="보는 방식"><button class="${org?'':'on'}" data-a="staffMode" data-m="list">목록</button><button class="${org?'on':''}" data-a="staffMode" data-m="org">조직도</button></div>${org?'':`<label class="search" for="q-staff">${ic('search',18)}<input id="q-staff" type="search" data-i="qStaff" value="${esc(S.tf.q)}" placeholder="이름, 팀, 전화번호" aria-label="직원 찾기"></label>`}</div>
 ${org?orgChart():`<div class="chips" role="group" aria-label="팀 고르기">${['전체'].concat(TEAMS).map(m=>`<button class="chip ${S.tf.team===m?'on':''}" data-a="staffTeam" data-k="${m}">${m}</button>`).join('')}</div>
 <div id="vlist">${staffList()}</div>`}`;
};
A.staffMode=el=>{S.tf.mode=el.dataset.m;renderView()};

/* ═════════ 시작 ═════════ */
function boot(){
 /* 아이폰은 '홈 화면에 추가'할 때 지금 주소(접속코드 포함)가 그대로 올라가도록 시작 주소 없는 설정을 쓴다 */
 if(IOS){const l=document.querySelector('link[rel=manifest]');if(l)l.href='manifest-ios.webmanifest'}
 if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.go){try{location.hash=e.data.go}catch(x){}}})}
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL=e});
 window.addEventListener('online',()=>sync());
 window.addEventListener('offline',()=>setNet('off'));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});
 setInterval(()=>{if(document.visibilityState==='visible')sync()},30000);
 if(DB.code){keepCode();sync().then(pushRefresh)}
}
DB=load();
DB.projects.forEach(fixStatus);
if(LIVE){try{const k=(new URLSearchParams(location.search).get('k')||'').trim();if(k&&k!==DB.code)DB.code=k;}catch(e){}}
snapInit();
applyFs();shell();texRules();
{const r=parseHash();if(r){S.view=r[0];if(r[1])S.pf.status=r[1]}}
if(!LIVE&&autoAll())save(true);
renderAll();
if(LIVE)boot();
deepLink();
})();
