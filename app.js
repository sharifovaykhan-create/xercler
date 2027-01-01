{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=q=>{const a=Math.abs(Math.round(q)),w=String(Math.floor(a/100)).replace(/\B(?=(\d{3})+$)/g,'\u00a0');return(q<0?'−':'')+w+(a%100?','+p2(a%100):'')+'\u00a0₼'};
const parse=s=>{s=String(s).replace(/[\s₼]/g,'').replace(',','.');return/^\d{1,9}(\.\d{1,2})?$/.test(s)?Math.round(+s*100):0};
const plain=q=>q?String(q/100).replace('.',','):'';
const W=['bazar','bazar ertəsi','çərşənbə axşamı','çərşənbə','cümə axşamı','cümə','şənbə'];
const C={x:['Yemək','Kafe və restoran','Nəqliyyat','Ev','Kommunal','Geyim','Sağlamlıq','Əyləncə','Digər'],g:['Maaş','Biznes','Trade','YouTube','Digər']};
const I={plan:'M4 19l5-6 4 3 7-9M15 7h5v5',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',debts:'M3 7h18v11H3zM3 11h18M7 15h4',dues:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',log:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',save:'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',out:'M12 5v14M6 13l6 6 6-6',in:'M12 19V5M6 11l6-6 6 6',loan:'M8 7h12l-3-3M16 17H4l3 3',shot:'M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const TABS=[['home','Əsas'],['plan','Plan'],['debts','Borclar'],['dues','Ödəniş'],['log','Xərclər'],['save','Ehtiyat']],TITLE={home:'Xərclərim',plan:'Planım',debts:'Borclarım',dues:'Aylıq ödənişlər',log:'Gəlir və xərc',save:'Ehtiyat'};
const SIGN={g:1,d:1,w:1};
const label=e=>e.t==='d'?'Borc aldım':e.t==='s'?'Ehtiyata ayrıldı':e.t==='w'?'Ehtiyatdan götürüldü':e.c==='Borc'?inLimit(e)?'Aylıq ödəniş':'Keçmiş borc ödənişi':e.c;
let v='home',m=nowM(),part='list',kind='all',q='',ready=false,cur=null,busy=false,undoF,tt,img;

const fail=e=>{console.error(e);toast(e?.name==='QuotaExceededError'?'Telefonda yer qalmayıb, yazı saxlanmadı.':'Saxlanmadı. Yenidən yoxla.')};
function toast(s,undo,stay){undoF=undo;$('tT').textContent=s;$('undo').hidden=!undo;$('toast').hidden=false;clearTimeout(tt);if(!stay)tt=setTimeout(()=>$('toast').hidden=true,undo?7000:4000)}
// Hər yazma əməliyyatı geri qaytarıla bilir
const write=async(w,msg)=>{const prev=w.map(([k])=>[k,DB.map.get(k)??null]);await DB.put(w);toast(msg,()=>DB.put(prev))};
$('undo').onclick=async()=>{const f=undoF;$('toast').hidden=true;try{await f?.()}catch(e){fail(e)}};

/* ---------- Alt pəncərə: bütün formalar buradan keçir ---------- */
function sheet(s){
  cur=s;s.pick={};const ks=(s.fields||[]).map(f=>f.k);if(new Set(ks).size!==ks.length)throw Error('Təkrar sahə: '+ks);
  $('sf').innerHTML=`<div class="row"><h2>${E(s.title)}</h2><button type="button" class="round" data-act="close" aria-label="Bağla"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${s.top||''}`+(s.fields||[]).map(f=>{
    const id='f_'+f.k;if(f.t==='chips'){s.pick[f.k]=f.v;return`<div class="chips" id="w_${f.k}" role="group" aria-label="${E(f.l)}">${f.o.map(o=>`<button type="button" data-chip="${f.k}" aria-pressed="${o===f.v}">${E(o)}</button>`).join('')}</div>`}
    if(f.t==='check')return`<label class="chk" id="w_${f.k}"><input type="checkbox" id="${id}" ${f.v?'checked':''}>${E(f.l)}</label>`;
    if(f.t==='select')return`<label id="w_${f.k}">${E(f.l)}<select id="${id}">${f.o.map(([a,b])=>`<option value="${E(a)}" ${String(a)===String(f.v??'')?'selected':''}>${E(b)}</option>`).join('')}</select></label>`;
    return`<label id="w_${f.k}">${E(f.l)}<input id="${id}" autocomplete="off" value="${E(f.v)}" placeholder="${E(f.ph||'')}" ${f.t==='money'?'class="money" inputmode="decimal"':f.t==='date'?`type="date"${f.max?` max="${f.max}"`:''}`:'maxlength="80"'}></label>`}).join('')
    +`<p class="soft sm" id="live" ${s.note?'':'hidden'}>${E(s.note||'')}</p><p id="err" role="alert" hidden></p>`+(s.ok?`<div class="act"><button class="btn main grow" id="go">${E(s.save||'Saxla')}</button>${s.del?'<button type="button" class="btn" data-act="del">Sil</button>':''}</div>`:'');
  if(!$('sheet').open)$('sheet').showModal();
  sync();$('sheet').scrollTop=0;
  const f=s.fields?.find(f=>(f.t==='money'||!f.t)&&!f.v);(f?$('f_'+f.k):$('sf').querySelector('h2')).focus?.({preventScroll:true});
}
const vals=()=>{const o={...cur.pick};for(const f of cur.fields||[])if(f.t!=='chips'){const e=$('f_'+f.k);o[f.k]=f.t==='check'?e.checked:f.t==='money'?parse(e.value):e.value.trim()}return o};
function sync(){if(!cur)return;const x=vals();for(const f of cur.fields||[])if(f.when)$('w_'+f.k).hidden=!f.when(x);if(cur.live){const t=cur.live(x);$('live').textContent=t;$('live').hidden=!t}}
const close=()=>$('sheet').close();
$('sheet').addEventListener('close',()=>{if($('sheet').open)return;cur=null;$('sf').innerHTML='';if(img){URL.revokeObjectURL(img);img=''}});
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))close()});
$('sf').addEventListener('input',sync);
$('sf').onsubmit=async e=>{e.preventDefault();const s=cur;if(!s?.ok||$('go').disabled)return;const x=vals(),bad=s.check?.(x);
  $('err').hidden=!bad;$('err').textContent=bad||'';if(bad)return;
  $('go').disabled=true;try{await s.ok(x);if(cur===s)close()}catch(z){fail(z);if(cur===s)$('go').disabled=false}};

const BADM='Məbləği rəqəmlə yaz, məsələn 12,50.';
const dateOf=x=>x.d&&x.d!==cur.opened?x.d:iso(); // tarixə toxunulmayıbsa, saxlanan anın günü
const dateF=(d,future)=>({k:'d',l:future?'Tarix (gələcək gün də ola bilər)':'Tarix',t:'date',v:d||iso(),max:future?iso(366):iso()});
const okDate=x=>x.d>iso()?'Gələcək tarix seçmə.':'';
const MONTHS=[1,2,3,4,5,6,8,10,12,18,24,36,48,60];
const tillF=(till,l='Neçə aya bağlamaq istəyirsən')=>{const n=till?Math.max(1,diffM(nowM(),till)+1):'',o=[...new Set([...MONTHS,...(n?[n]:[])])].sort((a,b)=>a-b);return{k:'mo',l,t:'select',v:n,o:[['','Hələ bilmirəm'],...o.map(k=>[k,k+' aya'])]}};
const tillOf=x=>+x.mo?{till:addM(nowM(),x.mo-1)}:{};

/* ---------- Formalar ---------- */
function entry(t,k={},extra={}){
  const ser=t==='g'&&k.i&&DB.map.get('i/'+k.i);
  const debtPay=t==='x'&&k.c==='Borc',flow=t==='s'||t==='w',{id,...old}=k;
  sheet({title:id?'Yazını düzəlt':t==='g'?'Gəlir əlavə et':'Xərc əlavə et',top:extra.top,note:extra.note||(ser?'Bu gəlir hər ay təkrarlanır. Dəyişsən və ya silsən, sonrakı aylara da aid olacaq.':debtPay?label(k)+'. Silsən, borc yenidən artacaq.':''),
    fields:[{k:'a',l:'Məbləğ, ₼',t:'money',v:plain(k.a),ph:'0'},...(C[t]&&!debtPay?[{k:'c',l:'Kateqoriya',t:'chips',v:k.c||C[t][0],o:C[t].includes(k.c)||!k.c?C[t]:[...C[t],k.c]}]:[]),{k:'n',l:'Qeyd',v:k.n||'',ph:'İstəyə bağlı'},dateF(k.d,t==='g'),...(t==='g'?[{k:'r',l:'Hər ay təkrarlanır',t:'check',v:!!ser}]:[])],
    check:x=>!x.a?BADM:t==='w'&&x.a-(k.a||0)>reserve()?'Ehtiyatda bu qədər pul yoxdur.':t==='s'&&reserve()-k.a+x.a<0?'Bu puldan artıq götürmüsən.':t==='g'?x.d>iso(366)?'Bir ildən uzaq tarix seçmə.':ser&&x.d&&x.d.slice(0,7)!==k.m?'Təkrarlanan gəlirin yalnız gününü dəyişə bilərsən.':'':okDate(x),
    ok:async x=>{const d=k.d?x.d||iso():dateOf(x);const eid=id||DB.id(),e={...old,t,a:x.a,c:x.c||k.c||'',n:x.n,d,m:d.slice(0,7),s:k.s||Date.now()};await write(t==='g'?series(eid,e,x.r,k):[['e/'+eid,e]],id?'Yazı dəyişdirildi.':t==='g'&&d>iso()?`${money(x.a)} gözlənilir, ${dayName(d)} günü gəlirə düşəcək.`:`${money(x.a)} yazıldı.`)},
    del:id&&(()=>t==='s'&&reserve()<k.a?toast('Bu puldan artıq götürmüsən, silmək olmaz.'):write([['e/'+id,null],...(ser?[['i/'+k.i,null],...later(k).map(e=>['e/'+e.id,null])]:[])],ser?'Gəlir və sonrakı təkrarları silindi.':'Yazı silindi.'))});
  cur.opened=iso();
}
// Təkrarlanan gəlirin hələ gəlməmiş sonrakı yazıları
const later=k=>k.i?entries().filter(e=>e.i===k.i&&e.id!==k.id&&e.m>k.m&&isFuture(e)):[];
// Gəlir yazısını təkrarı ilə birlikdə saxlamaq üçün yazılacaqlar
function series(eid,e,rep,old={}){
  const s0=old.i&&DB.map.get('i/'+old.i),next=later(old);
  if(!rep){const{i,...x}=e;return[['e/'+eid,x],...(s0?[['i/'+old.i,null],...next.map(n=>['e/'+n.id,null])]:[])]}
  const sid=s0?old.i:DB.id(),day=s0&&e.d===old.d?s0.day:+e.d.slice(8),s={n:e.n,c:e.c,a:e.a,day,s:e.s,last:s0?.last||e.m};
  const g=grow(sid,s,!s0);
  return[['e/'+eid,{...e,i:sid}],...next.map(({id,...n})=>['e/'+id,{...n,a:e.a,c:e.c,n:e.n,d:dueOn(n.m,day)}]),...(g.length?g:[['i/'+sid,s]])];
}
function loan(k){ // borc aldım
  const D=debts(),{id,...old}=k||{};
  sheet({title:id?'Borclanmanı düzəlt':'Borc aldım',note:'Aldığın pul bu ayın qalığına əlavə olunur. Nisyə mal almısansa, onu ayrıca xərc kimi də yaz.',
    fields:[{k:'a',l:'Məbləğ, ₼',t:'money',v:plain(k?.a),ph:'0'},...(id?[]:[{k:'b',l:'Hansı borca əlavə olunsun',t:'select',v:'',o:[['','Yeni borc'],...D.map(d=>[d.id,d.n])]},{k:'n',l:'Kimdən',ph:'Məsələn, dost və ya bank',when:x=>!x.b},{...tillF(''),when:x=>!x.b}]),dateF(k?.d)],
    check:x=>{if(!x.a)return BADM;if(!id&&!x.b&&!x.n)return'Kimdən borc aldığını yaz.';const d=id&&D.find(d=>d.id===k.b);return d&&d.total-k.a+x.a<d.paid?`Bu borca artıq ${money(d.paid)} ödəmisən.`:okDate(x)},
    ok:async x=>{const d=id?x.d||iso():dateOf(x),b=id?k.b:x.b||DB.id(),n=id?k.n:x.b?D.find(q=>q.id===x.b).n:x.n,w=[['e/'+(id||DB.id()),{...old,t:'d',a:x.a,c:'Borc',n,b,d,m:d.slice(0,7),s:k?.s||Date.now()}]];
      if(!id&&!x.b)w.push(['b/'+b,{n,a:0,s:Date.now(),...tillOf(x)}]);await write(w,id?'Yazı dəyişdirildi.':`${money(x.a)} borc yazıldı.`)},
    del:id&&(()=>{const d=D.find(d=>d.id===k.b);return d&&d.total-k.a<d.paid?toast(`Bu borca ${money(d.paid)} ödəmisən, silmək olmaz.`):write([['e/'+id,null],...(d&&d.total===k.a&&!d.paid?[['b/'+d.id,null]]:[])],'Borclanma silindi.')})});
  cur.opened=iso();
}
function debt(d){
  const live=x=>{const left=Math.max(0,x.a-(d?d.paid:0)),open=left+(d?sum(entries().filter(e=>e.b===d.id&&e.t==='x'&&e.m===nowM())):0);return d?.due?`Aylıq ödənişi ${money(d.due.a)}. Onu "Ödəniş" bölməsində dəyişə bilərsən.`:left&&+x.mo?`Ayda ${money(Math.ceil(open/x.mo))} ödəməlisən.`:left?'Müddət seç, ayda nə qədər ödəməli olduğunu hesablayım.':''};
  sheet({title:d?'Borcu düzəlt':'Keçmiş borc əlavə et',live,note:' ',
    fields:[{k:'n',l:'Kimə və ya nəyə',v:d?.n||'',ph:'Məsələn, bank krediti'},{k:'a',l:d?'Ümumi borc (ödənilənlə birlikdə), ₼':'İndi nə qədər qalıb, ₼',t:'money',v:plain(d?.total),ph:'0'},...(d?.due?[]:[tillF(d?.till)])],
    check:x=>!x.n?'Borcun adını yaz.':!x.a?BADM:d&&x.a<d.paid?`Artıq ${money(d.paid)} ödəmisən, ümumi borc bundan az ola bilməz.`:d&&x.a<d.took?`Sonradan ${money(d.took)} borc almısan, ümumi borc bundan az ola bilməz.`:'',
    ok:x=>write([['b/'+(d?.id||DB.id()),{n:x.n,a:x.a-(d?.took||0),s:d?.s||Date.now(),...(d?.due?d.till?{till:d.till}:{}:tillOf(x))}]],'Borc saxlandı.'),
    del:d&&(()=>write([['b/'+d.id,null]],'Borc silindi, ödənişləri yazılarda qaldı.'))});
}
function payDebt(d){
  sheet({title:d.n+': ödəniş',note:d.due?'Bu borc aylıq ödənişlərdədir, ona görə bu ayın ödənişi sayılacaq.':'Bu ödəniş aylıq limitə düşmür, yalnız qalıqdan çıxılır.',fields:[{k:'a',l:`Məbləğ, ₼ (qalıb ${money(d.left)})`,t:'money',v:'',ph:'0'},dateF()],
    check:x=>!x.a?BADM:x.a>d.left?`Bu borcdan ${money(d.left)} qalıb, ondan çox yazma.`:okDate(x),
    ok:async x=>{const t=dateOf(x);await write([['e/'+DB.id(),{t:'x',a:x.a,c:'Borc',n:d.n,d:t,m:t.slice(0,7),s:Date.now(),b:d.id}]],x.a===d.left?'Borc bağlandı!':`${money(x.a)} ödəniş yazıldı.`)}});
  cur.opened=iso();
}
function due(o,pre={}){
  const D=debts().filter(d=>d.left||d.id===o?.b),k=o||pre;
  sheet({title:o?'Ödənişi düzəlt':'Aylıq ödəniş əlavə et',note:'Məbləğ aylıq limitdən əvvəlcədən ayrılır.',
    fields:[{k:'n',l:'Nəyi ödəməlisən',v:k.n||'',ph:'Məsələn, kredit və ya kirayə'},{k:'a',l:'Məbləğ, ₼',t:'money',v:plain(k.a),ph:'0'},{k:'d',l:'Son tarix',t:'date',v:k.d||''},{k:'r',l:'Hər ay təkrarlanır',t:'check',v:k.rep},...(D.length?[{k:'b',l:'Hansı borcdan çıxılsın',t:'select',v:o?o.debt?o.b:'':pre.b||'',o:[['','Heç birindən'],...D.map(d=>[d.id,d.n])]}]:[])],
    check:x=>!x.n?'Nəyi ödəməli olduğunu yaz.':!x.a?BADM:!x.d?'Son tarixi seç.':x.b&&x.r&&table('p/').some(p=>p.b===x.b&&p.rep&&p.id!==o?.id)?'Bu borcun aylıq ödənişi artıq var, onu düzəlt.':'',
    ok:x=>{const mm=x.d.slice(0,7),same=o&&o.m===mm,day=o&&o.d===x.d?o.day:+x.d.slice(8);
      // Köhnə ödənilməmiş aylar itməsin, tam ödənilənlər yeni məbləğlə yenidən açılmasın
      const from=same&&o.rep&&x.r?dues().filter(z=>z.id===o.id&&z.need).map(z=>z.m).concat(o.m).sort()[0]:mm,id=o?.id||DB.id();
      const w=[['p/'+id,{n:x.n,a:x.a,m:from,day,rep:x.r,s:o?.s||Date.now(),...(x.b?{b:x.b}:{})}]];
      if(o&&!same)for(const[z,e]of DB.map)if(z.startsWith('e/')&&e.p===id&&e.pm===o.m)w.push([z,{...e,pm:mm}]);
      return write(w,'Ödəniş saxlandı.')},
    del:o&&(()=>write([['p/'+o.id,null]],'Siyahıdan silindi, ödədiklərin yazılarda qaldı.'))});
}
function payDue(o){
  sheet({title:o.n+': ödədim',note:o.need<o.a?`Bu ödənişdən ${money(o.need)} qalıb.`:'Az ödəmisənsə, məbləği dəyiş, qalanı siyahıda qalacaq.',save:'Ödədim',fields:[{k:'a',l:'Məbləğ, ₼',t:'money',v:plain(o.need)},dateF()],
    check:x=>!x.a?BADM:x.a>o.need?`Bu ödənişdən ${money(o.need)} qalıb.`:okDate(x),
    ok:async x=>{const t=dateOf(x);await write([['e/'+DB.id(),{t:'x',a:x.a,c:'Borc',n:o.n,d:t,m:t.slice(0,7),s:Date.now(),p:o.id,pm:o.m,...(o.debt?{b:o.b}:{})}]],`${money(x.a)} ödənildi.`)}});
  cur.opened=iso();
}
const one=(title,l,key,note)=>sheet({title,note,fields:[{k:'a',l,t:'money',v:plain(settings()[key]),ph:'0'}],check:x=>x.a?'':BADM,ok:x=>{const{auto,...s}=settings();return write([['settings',{...(key==='limit'?s:settings()),[key]:x.a}]],'Saxlandı.')},del:key==='goal'&&settings().goal&&(()=>{const{goal,...s}=settings();return write([['settings',s]],'Hədəf silindi.')})});
function opts(){
  let t=0;try{t=+localStorage.bak||0}catch{}const n=Math.floor((Date.now()-t)/864e5);
  sheet({title:'Ayarlar',top:`<div class="list"><button type="button" class="item" data-act="limit"><span>Aylıq limit</span><b class="num">${settings().auto?'Plana görə':settings().limit?money(settings().limit):'Yaz'}</b></button>
<button type="button" class="item" data-act="copy"><span>Claude üçün hesabatı kopyala<small>Sonra Claude söhbətinə yapışdır</small></span></button>
<button type="button" class="item" data-act="exp"><span>Ehtiyat nüsxə çıxar<small>${t?`Son nüsxə: ${n?n+' gün əvvəl':'bu gün'}`:'Hələ çıxarmamısan'}</small></span></button>
<button type="button" class="item" data-act="imp"><span>Nüsxədən yüklə</span></button></div><p class="soft sm">Yazılar yalnız bu telefonda saxlanır. Ayda bir dəfə nüsxə çıxar.</p><p class="soft sm">${E(offline)}</p>`});
}

/* ---------- Bölmələr ---------- */
const bar=(a,b=0)=>`<div class="bar"><i style="width:${Math.min(100,a*100)}%"></i><i style="width:${Math.max(0,Math.min(100-Math.min(100,a*100),b*100))}%"></i></div>`;
const btn=(act,t,i='',main)=>`<button type="button" class="btn${main?' main':''}" data-act="${act}" data-i="${E(i)}">${t}</button>`;
const V={
  home(){
    const r=monthOf(nowM()),D=debts(),U=dues().filter(o=>o.m<=nowM()),left=sum(D,d=>d.left),plan=sum(D,d=>d.plan),need=sum(U,o=>o.need),late=U.filter(o=>o.need&&daysTo(o.d)<0).length,res=reserve(),next=upcoming()[0];
    let over=false,h='Bu gün xərcləyə bilərsən',b=money(r.left),s=`Bu günə ${money(r.share)} düşür, ${money(r.evToday)} xərcləmisən.`;
    if(!r.limit){h='Ayda ən çox nə qədər xərcləmək istəyirsən?';b='Limit yaz';s='Gündə nə qədər xərcləyə biləcəyini hesablayım.'}
    else if(r.fix>=r.limit){over=true;h='Ödənişlər limiti tam tutur';b=money(0);s=`Bu ayın ödənişləri ${money(r.fix)}, limitin ${money(r.limit)}. Limiti artır.`}
    else if(r.share<=0){over=true;h='Aylıq limit bitib';b=money(0);s=r.ev+r.fix>r.limit?`Ödənişlərlə birlikdə limiti ${money(r.ev+r.fix-r.limit)} aşırsan.`:'Ayın sonuna qədər yeni xərcdən çəkin.'}
    else if(r.left<0){over=true;h='Bu günün həddini aşmısan';b=money(-r.left);s=`Bu günə ${money(r.share)} düşürdü, ${money(r.evToday)} xərcləmisən.`}
    const line=(t,a,sg)=>a?`<div class="item"><span>${t}</span><b class="num">${sg}${money(Math.abs(a))}</b></div>`:'';
    return`<section class="hero${over?' over':''}"><p>${h}</p><p class="big">${b}</p><p>${s}</p>${r.limit?bar(r.spent/r.limit,r.need/r.limit)+`<p class="sm">${money(r.spent)} / ${money(r.limit)}${r.need?`, ödənişlərə ayrılıb ${money(r.need)}`:''}</p>`:''}${settings().auto?btn('go','Limit plana görədir','plan'):btn('limit',r.limit?'Limiti dəyiş':'Limit yaz')}</section>
<div class="quick">${[['addx','out','Xərc'],['addg','in','Gəlir'],['loan','loan','Borc'],['shot','shot','Çek']].map(([a,i,t])=>`<button type="button" class="glass" data-act="${a}">${ic(i)}${t}</button>`).join('')}</div>
<div class="tiles">${[['debts','Ümumi borc',left,left?plan?`ayda ${money(plan)} ödə`:'müddət seç':'borcun yoxdur'],['dues','Bu ay ödəməliyəm',need,late?`<span class="red">${late} ödəniş gecikib</span>`:U.length?need?'qalıb':'hamısı ödənilib':'ödəniş əlavə et'],['inc','Bu ayın gəliri',r.income,next?`${dayName(next.d)}: ${money(next.a)} gözlənilir`:r.income?monthName(r.m):'gəlir əlavə et'],['save','Ehtiyat',res,settings().goal?`hədəf ${money(settings().goal)}`:'pul ayır']].map(([a,t,n,x])=>`<button type="button" class="tile glass" data-act="go" data-i="${a}"><span class="sm soft">${t}</span><b>${money(n)}</b><span class="sm soft">${x}</span></button>`).join('')}</div>
<section class="glass pad"><div class="row"><h2>Bu ayın qalığı</h2><b class="num ${r.balance<0?'red':''}">${money(r.balance)}</b></div><div class="list" style="margin-top:6px">${line('Gəlir',r.income,'+')}${line('Alınan borc',r.took,'+')}${line('Xərc və aylıq ödənişlər',r.spent,'−')}${line('Keçmiş borc ödənişi',r.old,'−')}${line(r.saved<0?'Ehtiyatdan götürülən':'Ehtiyata ayrılan',r.saved,r.saved<0?'+':'−')}</div></section>`},
  plan(){
    const p=plan(),s=p.steady,auto=settings().auto,now=nowM(),line=(t,a,sg='')=>`<div class="item"><span>${t}</span><b class="num">${sg}${money(a)}</b></div>`;
    const ones=[...entries().filter(e=>e.t==='g'&&!e.i&&e.m>=now).map(e=>['repg',e.id,e.n||e.c,e.a,e.d,1]),...dues().filter(o=>!o.rep&&o.m>=now).map(o=>['repp',o.id,o.n,o.a,o.d])];
    const small=debts().filter(d=>d.left).sort((a,b)=>a.left-b.left)[0],months=s?.toRes?Math.ceil((p.goal-p.res)/s.toRes):0;
    return`<section class="hero${p.short?' over':''}">${p.short?`<p>Pul çatmır</p><p class="big">${money(p.short.a)}</p><p>${dayName(p.short.d)} gününə qədər ödənişlər gəlirdən çoxdur. Bir ödənişi bölməyə və ya gecikdirməyə razılaş, ya da əlavə gəlir tap.</p>`:`<p>${p.capped?'Plana görə gündə':`${dayName(p.until)} gününə qədər gündə`}</p><p class="big">${money(p.rate)}</p><p>Bundan çox xərcləməsən, bütün ödənişlərə pul çatacaq.</p>`}${auto?'<p class="sm">Aylıq limit hər gün plana görə özü hesablanır.</p>'+btn('autooff','Limiti özüm yazım'):btn('auto','Limiti plana uyğunlaşdır: '+money(p.limit))}</section>
<section class="glass pad card"><div class="row"><h2>Əlində olan pul</h2><b class="num ${p.cash<0?'red':''}">${money(p.cash)}</b></div><p class="soft sm">${p.noCash?`${dayName(p.first)} gününə qədər əlində pul görünmür. Varsa, yaz ki, plan düzgün olsun.`:'Yazılarından hesablanıb. Uyğun gəlmirsə, düzəlt.'}</p><div class="act">${btn('cash','Düzəlt')}</div></section>
${s?`<section class="glass pad card"><h2>Adi ayda</h2><div class="list">${line('Daimi gəlir',s.income,'+')}${line('Aylıq ödənişlər',s.pay,'−')}${line(`Gündəlik xərc<small>gündə ${money(s.day)}</small>`,s.daily)}${s.toRes?line(`Ehtiyata ayır<small>hədəf ${money(p.goal)}, təxminən ${monthName(addM(now,months))} ayında dolur</small>`,s.toRes):''}${s.toDebt?line(`Krediti tez bağlamağa<small>${small?`əvvəl ${E(small.n)}, qalıb ${money(small.left)}`:'qalığını Borclar bölməsinə yaz'}</small>`,s.toDebt):''}</div>${s.free<=0?'<p class="red">Daimi gəlir aylıq ödənişlərə çatmır. Ödənişi azaltmaq və ya əlavə gəlir tapmaq lazımdır.</p>':''}${!settings().goal&&s.toRes?`<div class="act">${btn('goalset','Ehtiyat hədəfi qoy: '+money(p.goal),p.goal)}</div>`:''}</section>`:'<section class="glass pad card"><h2>Adi ayda</h2><p class="soft">Hər ay gələn gəlirini aşağıda seç, aylıq bölgünü hesablayım.</p></section>'}
${p.days.length?`<section class="glass pad"><h2>Nə vaxt nə etməli</h2><p class="soft sm">Qalan məbləğdən gündəlik xərc çıxılıb.</p><div class="list">${p.days.map(d=>`<div style="padding:12px 0"><div class="row"><b>${dayName(d.d)}</b><span class="soft sm">qalır ${money(d.left)}</span></div>${d.in.map(e=>`<div class="row"><span>${E(e.n)}</span><span class="num red">+${money(e.a)}</span></div>`).join('')}${d.out.map(e=>`<div class="row"><span>${E(e.n)} ödə</span><span class="num">−${money(e.a)}</span></div>`).join('')}${d.hold?`<p class="sm soft">Növbəti gəlirə qədər ödənişlər üçün ${money(d.hold)} saxla.</p>`:''}</div>`).join('')}</div></section>`:''}
${ones.length?`<section class="glass pad"><h2>Hansılar hər ay olur?</h2><p class="soft sm">Bir dəfəlikdirsə, toxunma.</p><div class="list">${ones.map(([a,i,n,x,d,g])=>`<div class="item"><span>${E(n)}<small>${g?'Gəlir':'Ödəniş'}, ${dayName(d)}, ${money(x)}</small></span>${btn(a,'Hər ay',i)}</div>`).join('')}</div></section>`:''}`},
  debts(){
    const D=debts(),left=sum(D,d=>d.left),plan=sum(D,d=>d.plan),none=D.filter(d=>d.left&&!d.plan).length,end=D.filter(d=>d.left&&d.end).map(d=>d.end).sort().at(-1),tot=sum(D,d=>d.total),paid=sum(D,d=>d.paid);
    return`<section class="hero"><p>Ümumi borcum</p><p class="big">${money(left)}</p>${tot?bar(paid/tot)+`<p class="sm">${money(tot)} borcdan ${money(paid)} ödənilib</p>`:''}${left?plan?`<p style="margin-top:8px">Ayda ödəməliyəm</p><p class="mid">${money(plan)}</p><p class="sm">${none?`${none} borcun müddəti seçilməyib, bura daxil deyil.`:`Belə ödəsən, ${monthName(end)} ayında borcun bitir.`}</p>`:'<p>Borclarına müddət seç, ayda nə qədər ödəməli olduğunu görəcəksən.</p>':''}</section>
<div class="act">${btn('debt','Keçmiş borc əlavə et','',1)}${btn('loan','Borc aldım')}</div>
${D.map(d=>`<section class="glass pad card"><div class="row"><h3>${E(d.n)}</h3>${d.left?`<b class="num">${money(d.left)}</b>`:'<span class="tag ok">Bağlandı</span>'}</div>${bar(d.total?d.paid/d.total:0)}<p class="soft sm">${money(d.total)} borcdan ${money(d.paid)} ödənilib</p>${d.left?d.plan?`<p>Ayda <b>${money(d.plan)}</b>${d.late?' <span class="tag late">müddəti keçib</span>':`, ${monthName(d.end)} ayında bitir`}</p>`:'<p class="soft">Aylıq məbləğ üçün müddət seç.</p>':''}<div class="act">${d.left?btn('paydebt','Ödəniş yaz',d.id,1):''}${d.left&&!d.due&&d.plan?btn('plan','Aylıq ödənişə sal',d.id):''}${btn('debt',d.left&&!d.plan?'Müddət seç':'Düzəlt',d.id)}</div></section>`).join('')||'<p class="soft pad glass">Hələ borc yazmamısan. Borclarını əlavə et, ümumi məbləği və aylıq ödənişi burada görəcəksən.</p>'}`},
  dues(){
    const all=dues(),now=nowM(),U=all.filter(o=>o.m<=now),F=all.filter(o=>o.m>now),need=sum(U,o=>o.need),paid=sum(entries().filter(e=>e.m===now&&e.c==='Borc'&&inLimit(e))),card=o=>{const n=daysTo(o.d),s=!o.need?['ok','Ödənilib']:n<0?['late',-n+' gün gecikib']:n===0?['late','Son gün bu gündür']:['',n===1?'Sabah son gündür':n+' gün qalıb'];
      return`<section class="glass pad card"><div class="row"><h3>${E(o.n)}</h3><b class="num">${money(o.need||o.paid)}</b></div><div class="row"><span class="soft sm">${dayName(o.d)}${o.rep?', hər ay':''}${o.need&&o.paid?`, ${money(o.paid)} ödənilib`:''}</span><span class="tag ${s[0]}">${s[1]}</span></div><div class="act">${o.need&&o.m<=now?btn('paydue','Ödədim',o.id+'|'+o.m,1):''}${btn('due','Düzəlt',o.id+'|'+o.m)}</div></section>`};
    return`<section class="hero"><p>Bu ay ödəməliyəm</p><p class="big">${money(need+paid)}</p>${bar(need+paid?paid/(need+paid):0)}<div class="row"><p>Ödənilib <b>${money(paid)}</b></p><p>Qalıb <b>${money(need)}</b></p></div></section>${btn('due','Aylıq ödəniş əlavə et','',1)}
${U.map(card).join('')||'<p class="soft pad glass">Kredit, kirayə və digər aylıq ödənişlərini son tarixi ilə əlavə et.</p>'}${F.length?'<h2 style="margin-top:6px">Gələn aylar</h2>'+F.map(card).join(''):''}`},
  log(){
    const r=monthOf(m);
    return`<div class="month glass"><button type="button" data-act="month" data-i="-1" aria-label="Əvvəlki ay">‹</button><h2>${M[+m.slice(5)-1]} ${m.slice(0,4)}</h2><button type="button" data-act="month" data-i="1" aria-label="Növbəti ay" ${m>=lastM()?'disabled':''}>›</button></div>
<section class="glass pad three"><div class="sm soft">Gəlir<b class="red">${money(r.income)}</b></div><div class="sm soft">Xərc<b style="color:var(--ink)">${money(r.spent+r.old)}</b></div><div class="sm soft">Qalıq<b style="color:var(--ink)">${money(r.balance)}</b></div>${r.expected?`<p class="sm soft" style="grid-column:1/-1">Gözlənilən gəlir ${money(r.expected)}, günü çatanda qalığa düşəcək.</p>`:''}</section>
<div class="act">${btn('addx','Xərc yaz','',1)}${btn('addg','Gəlir yaz')}${btn('loan','Borc aldım')}</div>
<div class="seg glass">${[['list','Yazılar'],['rep','Hesabat']].map(([a,t])=>`<button type="button" data-act="part" data-i="${a}" aria-pressed="${a===part}">${t}</button>`).join('')}</div>${part==='list'?`<section class="glass pad"><input id="q" type="search" aria-label="Yazılarda axtar" placeholder="Axtar" value="${E(q)}"><div class="chips" style="margin-top:10px">${[['all','Hamısı'],['x','Xərc'],['g','Gəlir'],['d','Borc']].map(([a,t])=>`<button type="button" data-act="kind" data-i="${a}" aria-pressed="${a===kind}">${t}</button>`).join('')}</div><div id="rows" class="list">${rows(r)}</div></section>`:report(r)}`},
  save(){
    const res=reserve(),g=settings().goal||0,r=monthOf(nowM()),free=r.limit?r.income-r.limit-r.old-r.saved:0,H=entries().filter(e=>e.t==='s'||e.t==='w').sort((a,b)=>b.d.localeCompare(a.d)||b.s-a.s).slice(0,60);
    return`<section class="hero"><p>Ehtiyatda olan pulum</p><p class="big">${money(res)}</p>${g?bar(res/g)+`<p class="sm">${res>=g?'Hədəfə çatmısan!':`Hədəf ${money(g)}, ${money(g-res)} qalıb`}</p>`:''}${btn('goal',g?'Hədəfi dəyiş':'Hədəf qoy')}</section>
<div class="act">${btn('adds','Pul ayır','',1)}${res>0?btn('addw','Pul götür'):''}</div>
<section class="glass pad card"><div class="row"><h2>Bu ay ayrılıb</h2><b class="num">${money(r.saved)}</b></div>${free>0?`<p class="soft sm">Bu ayın gəlirindən limiti çıxandan sonra ${money(free)} boş qalır. Onu ehtiyata ayıra bilərsən.</p>`:'<p class="soft sm">Gəlir gələn kimi kiçik bir hissəni ayır. Ayrılan pul qalıqdan çıxılır, limitə toxunmur.</p>'}</section>
${H.length?`<section class="glass pad"><h2>Tarixçə</h2><div class="list">${H.map(e=>item(e,dayName(e.d),e.t==='s')).join('')}</div></section>`:''}`}
};
const item=(e,sub,plus=SIGN[e.t])=>{const l=label(e),t=e.n||l,x=[e.n?l:'',e.r?'çek':'',isFuture(e)?'gözlənilir':'',sub].filter(Boolean).join(', ');return`<button type="button" class="item" data-act="edit" data-i="${E(e.id)}"><span>${E(t)}${x?`<small>${E(x)}</small>`:''}</span><b class="num ${plus?'red':''}">${plus?'+':'−'}${money(e.a)}</b></button>`};
function rows(r){
  const s=q.trim().toLocaleLowerCase('az'),L=r.E.filter(e=>(kind==='all'||(kind==='d'?e.t==='d'||e.c==='Borc':e.t===kind))&&(!s||(label(e)+' '+(e.n||'')).toLocaleLowerCase('az').includes(s))).sort((a,b)=>b.d.localeCompare(a.d)||b.s-a.s);
  let h='',d='';for(const e of L){if(e.d!==d){d=e.d;const t=sum(L.filter(k=>k.d===d&&k.t==='x'));h+=`<div class="day"><span>${d===iso()?'Bu gün':d===iso(-1)?'Dünən':dayName(d)+', '+W[new Date(d+'T12:00').getDay()]}</span><span>${t?'−'+money(t):''}</span></div>`}h+=item(e)}
  return h||`<p class="soft" style="padding-top:16px">${s||kind!=='all'?'Heç nə tapılmadı.':'Bu ay hələ yazı yoxdur.'}</p>`;
}
function report(r){
  const n=dimOf(r.m),by=Array(n).fill(0);r.V.forEach(e=>by[+e.d.slice(8)-1]+=e.a);const avg=Math.max(0,r.limit-r.fix)/n,top=Math.max(...by,avg*1.3,1),g={};
  for(const e of r.X){const l=e.c==='Borc'?'Aylıq ödənişlər':e.c;g[l]=(g[l]||0)+e.a}if(r.old)g['Keçmiş borclar']=r.old;
  const G=Object.entries(g).sort((a,b)=>b[1]-a[1]),all=r.spent+r.old;
  return`<section class="glass pad"><h2>Günlük xərclər</h2><p class="soft sm">Aylıq ödənişlər bura daxil deyil.</p><div class="days">${by.map((x,i)=>`<i class="${avg&&x>avg?'hi':''}" style="height:${x?Math.max(2,x/top*100):0}%" title="${i+1}: ${money(x)}"></i>`).join('')}${avg?`<s style="bottom:${avg/top*100}%"><span>gündə orta ${money(Math.floor(avg/100)*100)}</span></s>`:''}</div><div class="row soft sm"><span>1</span><span>15</span><span>${n}</span></div></section>
<section class="glass pad card"><h2>Pul hara gedir</h2>${G.map(([c,x])=>`<div><div class="row" style="margin-bottom:5px"><span>${E(c)}</span><span class="num">${money(x)} <span class="soft">${Math.round(x/all*100)}%</span></span></div>${bar(x/G[0][1])}</div>`).join('')||'<p class="soft">Bu ay hələ xərc yoxdur.</p>'}</section>`;
}
function render(){
  $('title').textContent=TITLE[v];
  $('tabs').innerHTML=TABS.map(([a,t])=>`<button type="button" data-act="go" data-i="${a}" ${a===v?'aria-current="page"':''}>${ic(a)}${t}</button>`).join('');
  if(ready)$('view').innerHTML=V[v]();
}

/* ---------- Əməllər ---------- */
const findDue=i=>{const[id,mm]=i.split('|');return dues().find(o=>o.id===id&&o.m===mm)},findDebt=i=>debts().find(d=>d.id===i);
const A={
  go(i){if(i==='inc'){v='log';m=nowM();part='list';kind='g';q='';render();scrollTo(0,0);if(!monthOf(m).income&&!upcoming().length)entry('g');return}if(i==='log'&&v!=='log'){m=nowM();kind='all';q=''}v=i;render();scrollTo(0,0)},
  settings:opts,close,limit:()=>one('Aylıq limit','Ayda ən çox, ₼','limit','Limitə həm gündəlik xərclər, həm də aylıq ödənişlər daxildir.'),goal:()=>one('Ehtiyat hədəfi','Nə qədər yığmaq istəyirsən, ₼','goal'),
  addx:()=>entry('x'),addg:()=>entry('g'),loan:()=>loan(),shot:()=>busy||$('file').click(),
  adds(){entry('s');$('sf').querySelector('h2').textContent='Ehtiyata pul ayır'},addw(){entry('w');$('sf').querySelector('h2').textContent='Ehtiyatdan götür'},
  debt:i=>debt(i&&findDebt(i)),paydebt:i=>payDebt(findDebt(i)),plan(i){const d=findDebt(i);due(null,{n:d.n,a:d.plan,rep:true,b:d.id,d:dueOn(nowM(),31)})},
  due:i=>due(i&&findDue(i)),paydue:i=>payDue(findDue(i)),
  edit(i){const e=entries().find(e=>e.id===i);if(e)e.t==='d'?loan(e):entry(e.t,e)},
  month(i){m=addM(m,+i);render()},part(i){part=i;render()},kind(i){kind=i;render()},
  auto:()=>write([['settings',{...settings(),auto:1}]],'Limit indi plana görə hesablanır.').catch(fail),
  autooff:()=>A.limit(),goalset:i=>write([['settings',{...settings(),goal:+i}]],'Ehtiyat hədəfi qoyuldu.').catch(fail),
  repg(i){const{id,...e}=entries().find(e=>e.id===i);write(series(id,e,true),`${e.n||e.c} hər ay təkrarlanacaq.`).catch(fail)},
  repp(i){const p=DB.map.get('p/'+i);write([['p/'+i,{...p,rep:true}]],`${p.n} hər ay təkrarlanacaq.`).catch(fail)},
  cash(){sheet({title:'Əlində olan pul',note:'Nağd və kartdakı pulu birlikdə yaz. Ehtiyata ayırdığını əlavə etmə.',fields:[{k:'a',l:'İndi cəmi, ₼',t:'money',v:plain(Math.max(0,plan().cash)),ph:'0'}],check:x=>x.a||/^0+([.,]0*)?$/.test($('f_a').value.trim())?'':BADM,ok:x=>write([['settings',{...settings(),adj:(settings().adj||0)+x.a-plan().cash}]],'Saxlandı.')})},
  async del(){const s=cur;try{await s.del();if(cur===s)close()}catch(e){fail(e)}},
  exp:()=>backup(),async copy(){try{await navigator.clipboard.writeText(summary());close();toast('Hesabat kopyalandı. Claude söhbətinə yapışdır.')}catch(e){console.error(e);close();toast('Kopyalanmadı. Yenidən yoxla.')}},imp:()=>$('impF').click()
};
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-chip]');if(c){cur.pick[c.dataset.chip]=c.textContent;for(const k of c.parentNode.children)k.setAttribute('aria-pressed',k===c);return sync()}
  const b=e.target.closest('[data-act]');if(b&&ready)A[b.dataset.act](b.dataset.i)});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('rows').innerHTML=rows(monthOf(m))}});

/* ---------- Çek ---------- */
$('file').onchange=async()=>{
  const f=$('file').files[0];$('file').value='';if(busy||!f?.type.startsWith('image/'))return;
  busy=true;toast('Çek oxunur…',null,true);const url=URL.createObjectURL(f);let p={total:0,date:'',store:'',cat:'Digər'},bad=false;
  try{p=parseReceipt(await readText(url,n=>toast(`Çek oxunur, ${n}%`,null,true)),iso())}catch(e){console.error(e);bad=true}
  busy=false;$('toast').hidden=true;
  const d=p.date||iso(),same=p.total&&entries().some(e=>e.r&&e.a===p.total&&e.d===d);if($('sheet').open)close();
  // "close" hadisəsi sonra gəlir, şəkil onunla birlikdə silinməsin
  await new Promise(r=>setTimeout(r));img=url;
  entry('x',{a:p.total,c:p.cat,n:p.store,d,r:1},{top:`<div class="shot"><img src="${url}" alt="Çekin şəkli"></div>`,note:[same?'Diqqət: bu məbləğ və tarixlə çek artıq yazılıb.':'',bad?'Çek oxunmadı. Məbləği şəkildən baxıb yaz.':!p.total?'Məbləğ oxunmadı. Şəkildən baxıb yaz.':p.guess?'"Yekun" sözü tapılmadı, ən böyük məbləğ götürüldü. Mütləq yoxla.':'Çek oxundu. Məbləği tutuşdur və saxla.',p.date?'':'Tarix oxunmadı, bu gün qoyuldu.'].filter(Boolean).join(' ')});
};

/* ---------- Claude üçün mətn hesabat: yalnız istifadəçi özü kopyalayıb göndərir ---------- */
function summary(){
  const now=nowM(),all=entries(),L=['Bu mənim xərc appımın hesabatıdır. Təhlil et: pulum hara gedir, harada qənaət edə bilərəm, borcu necə tez bağlayım.',`Tarix: ${iso()}`,`Aylıq limit: ${monthOf(now).limit?money(monthOf(now).limit):'yoxdur'}`,`Ehtiyat: ${money(reserve())}${settings().goal?', hədəf '+money(settings().goal):''}`];
  {const p=plan(),s=p.steady;L.push(`Əldə olan pul: ${money(p.cash)}`,p.short?`Plan: ${p.short.d} tarixinə qədər ${money(p.short.a)} çatmır`:`Plan: gündə ${money(p.rate)}${settings().auto?', limit plana görədir':''}`);if(s)L.push(`Adi ay: daimi gəlir ${money(s.income)}, ödənişlər ${money(s.pay)}, gündəlik ${money(s.daily)}, ehtiyata ${money(s.toRes)}, kreditə ${money(s.toDebt)}`)}
  L.push('','AYLAR');for(const k of[...new Set([now,...all.map(e=>e.m)])].filter(k=>k<=now).sort().slice(-12)){const r=monthOf(k);L.push(`${k}: gəlir ${money(r.income)}, alınan borc ${money(r.took)}, gündəlik xərc ${money(r.ev)}, aylıq ödənişlər ${money(r.spent-r.ev)}, keçmiş borc ödənişi ${money(r.old)}, ehtiyata ${money(r.saved)}, qalıq ${money(r.balance)}`)}
  L.push('','BORCLAR',...debts().map(d=>`${d.n}: cəmi ${money(d.total)}, ödənilib ${money(d.paid)}, qalıb ${money(d.left)}${d.plan?`, ayda ${money(d.plan)}, bitir ${d.end}`:''}`));
  L.push('','AYLIQ ÖDƏNİŞLƏR',...dues().map(o=>`${o.n}: ${money(o.a)}, son tarix ${o.d}, ${o.need?'qalıb '+money(o.need):'ödənilib'}${o.rep?', hər ay':''}`));
  L.push('','YAZILAR (son 3 ay)',...all.filter(e=>e.m>=addM(now,-2)).sort((a,b)=>a.d.localeCompare(b.d)||a.s-b.s).map(e=>`${e.d} ${SIGN[e.t]?'+':'−'}${money(e.a)} ${label(e)}${e.n?' ('+e.n+')':''}${e.i?' hər ay':''}${isFuture(e)?' [gözlənilir]':''}`));
  return L.join('\n').replace(/\u00a0/g,' ');
}

/* ---------- Ehtiyat nüsxə ---------- */
async function backup(){
  const f=new File([JSON.stringify({app:'xerc',v:3,settings:settings(),incomes:table('i/'),debts:table('b/'),dues:table('p/'),entries:entries()})],`xercler-${iso()}.json`,{type:'application/json'});
  try{
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
    try{localStorage.bak=Date.now()}catch{}if($('sheet').open)opts();
  }catch(e){if(e.name!=='AbortError')toast('Nüsxə çıxarılmadı. Yenidən yoxla.')}
}
$('impF').onchange=async()=>{
  const f=$('impF').files[0];$('impF').value='';if(!f)return;let j;try{j=JSON.parse(await f.text())}catch{}
  if(j?.app!=='xerc'||!Array.isArray(j.entries))return toast('Bu fayl appın nüsxəsi deyil.');
  const id=x=>x&&/^[\w-]{1,64}$/.test(x.id),n=x=>Number.isSafeInteger(x)&&x>0,ym=/^20\d\d-(0[1-9]|1[0-2])$/,s=(x,k)=>String(x??'').slice(0,k),arr=x=>Array.isArray(x)?x:[],ref=x=>typeof x==='string'&&/^[\w-]{1,64}$/.test(x);
  const w=j.entries.filter(e=>id(e)&&'xgdsw'.includes(e.t)&&e.t?.length===1&&n(e.a)&&/^\d{4}-\d\d-\d\d$/.test(e.d)).map(e=>['e/'+e.id,{t:e.t,a:e.a,c:s(e.c,60),n:s(e.n,120),d:e.d,m:e.d.slice(0,7),s:+e.s||0,...(e.r?{r:1}:{}),...(ref(e.b)?{b:e.b}:{}),...(ref(e.i)?{i:e.i}:{}),...(ref(e.p)&&ym.test(e.pm)?{p:e.p,pm:e.pm}:{})}]),count=w.length;
  for(const b of arr(j.debts))if(id(b)&&(n(b.a)||b.a===0))w.push(['b/'+b.id,{n:s(b.n,80),a:b.a,s:+b.s||0,...(ym.test(b.till)?{till:b.till}:{})}]);
  for(const p of arr(j.dues))if(id(p)&&n(p.a)&&ym.test(p.m)&&p.day>=1&&p.day<=31)w.push(['p/'+p.id,{n:s(p.n,80),a:p.a,m:p.m,day:Math.floor(p.day),rep:!!p.rep,s:+p.s||0,...(ref(p.b)?{b:p.b}:{})}]);
  for(const g of arr(j.incomes))if(id(g)&&n(g.a)&&ym.test(g.last)&&g.day>=1&&g.day<=31)w.push(['i/'+g.id,{n:s(g.n,120),c:s(g.c,60),a:g.a,day:Math.floor(g.day),s:+g.s||0,last:g.last}]);
  const old=settings(),set={...(j.settings?.auto?{auto:1}:{}),...(Number.isSafeInteger(j.settings?.adj)?{adj:j.settings.adj}:{}),...(n(j.settings?.limit)?{limit:j.settings.limit}:{}),...(n(j.settings?.goal)?{goal:j.settings.goal}:{}),...old};if(Object.keys(set).length)w.push(['settings',set]);
  try{await write(w,`${count} yazı yükləndi.`);close();await more()}catch(e){fail(e)}
};

/* ---------- Başlanğıc ---------- */
let offline='İnternetsiz rejim hazırlanır…',seen=iso();
// Yeni ay gələndə təkrarlanan gəlirlərin növbəti yazılarını yarat
const more=async()=>{const w=table('i/').flatMap(({id,...s})=>grow(id,s));if(w.length)await DB.put(w)};
const tick=()=>{if(iso()===seen)return;more().catch(fail);if(m===seen.slice(0,7))m=nowM();seen=iso();render()};setInterval(tick,60000);document.addEventListener('visibilitychange',tick);
const note=s=>{$('note').hidden=!s;$('note').textContent=s};
(async()=>{
  render();
  try{await DB.load()}catch(e){console.error(e);return note('Yaddaş açılmadı. Gizli (private) rejimdə app işləmir.')}
  await more().catch(e=>console.error(e));ready=true;DB.onchange(render);render();navigator.storage?.persist?.().catch(()=>{});
  // Safari ilə ikonun yaddaşı ayrıdır, ona görə əvvəl ikon qoyulmalıdır
  if(!matchMedia('(display-mode:standalone)').matches&&!navigator.standalone&&/iPhone|iPad|Android/.test(navigator.userAgent))note('Xərc yazmazdan əvvəl appı ekrana qoy: Paylaş menyusundan "Ana ekrana əlavə et" seç, sonra ikondan aç.');
  if(!('serviceWorker'in navigator))return offline='Bu brauzerdə internetsiz rejim yoxdur.';
  // Yeni variant hazır olanda, heç nə yazılmırsa, səhifə özü yenilənir
  if(navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!cur&&!busy)location.reload()},{once:true});
  navigator.serviceWorker.register('sw.js').catch(e=>{console.error(e);offline='İnternetsiz rejim hazırlanmadı. İnternetlə yenidən aç.'});
  navigator.serviceWorker.ready.then(()=>offline='İnternetsiz işləməyə hazırdır.');
})();
}
