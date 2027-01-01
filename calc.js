// Bütün hesablamalar. DB.map-dan oxuyur, heç nə yazmır.
const M='Yanvar Fevral Mart Aprel May İyun İyul Avqust Sentyabr Oktyabr Noyabr Dekabr'.split(' ');
const p2=n=>String(n).padStart(2,'0');
const iso=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const nowM=()=>iso().slice(0,7);
const addM=(m,k=1)=>{const[y,n]=m.split('-').map(Number),d=new Date(y,n-1+k,1);return d.getFullYear()+'-'+p2(d.getMonth()+1)};
const diffM=(a,b)=>{const[y,m]=a.split('-').map(Number),[Y,N]=b.split('-').map(Number);return(Y-y)*12+N-m};
const dimOf=m=>{const[y,n]=m.split('-').map(Number);return new Date(y,n,0).getDate()};
const monthName=m=>{const[y,n]=m.split('-').map(Number);return M[n-1].toLocaleLowerCase('az')+(y===+iso().slice(0,4)?'':' '+y)};
const dayName=d=>+d.slice(8)+' '+monthName(d.slice(0,7));
const daysTo=d=>Math.round((new Date(d+'T12:00')-new Date(iso()+'T12:00'))/864e5);
const sum=(l,f=e=>e.a)=>l.reduce((s,e)=>s+f(e),0);
const table=p=>[...DB.map].filter(([k])=>k.startsWith(p)).map(([k,v])=>({...v,id:k.slice(2)}));
const entries=()=>table('e/');
const settings=()=>DB.map.get('settings')||{};

// Borclar: ümumi = ilkin məbləğ + sonradan alınan; plan = bitirmək üçün ayda lazım olan məbləğ
function debts(E=entries()){
  const now=nowM(),P=table('p/');
  return table('b/').map(b=>{
    const mine=E.filter(e=>e.b===b.id),took=sum(mine.filter(e=>e.t==='d')),pays=mine.filter(e=>e.t==='x'),paid=sum(pays),total=b.a+took,left=Math.max(0,total-paid);
    const paidNow=sum(pays.filter(e=>e.m===now)),due=P.find(p=>p.b===b.id&&p.rep),open=left+paidNow;
    let plan=0,end='',late=false;
    if(left&&due){plan=Math.min(due.a,open);const rest=Math.max(0,left-Math.max(0,due.a-paidNow)),first=due.m>now?due.m:now;end=addM(first,Math.ceil((first>now?Math.max(0,left-due.a):rest)/due.a))}
    else if(left&&b.till){late=b.till<now;plan=Math.ceil(open/Math.max(1,diffM(now,b.till)+1));end=late?now:b.till}
    return{...b,took,paid,total,left,due,plan,end,late};
  }).sort((a,b)=>!a.left-!b.left||a.s-b.s);
}

// Aylıq ödənişlər: hər ay üçün ayrıca sətir, ödənilməmiş köhnə aylar da qalır
const dueOn=(m,day)=>m+'-'+p2(Math.min(day,dimOf(m)));
function dues(E=entries(),D=debts(E)){
  const now=nowM(),pays=E.filter(e=>e.t==='x'&&e.c==='Borc'),out=[];
  for(const v of table('p/')){
    const debt=v.b&&D.find(d=>d.id===v.b),ms=[];
    if(!v.rep||v.m>now)ms.push(v.m);else for(let m=v.m<addM(now,-24)?addM(now,-24):v.m;m<=now;m=addM(m))ms.push(m);
    // Bağlı borcda qalan məbləğ aylara bölünür ki, borcdan artıq tələb görünməsin
    let rest=debt?debt.left:Infinity;
    for(const m of ms){
      const paid=sum(pays.filter(e=>e.p?e.p===v.id&&e.pm===m:debt&&e.b===v.b&&e.m===m)),need=Math.min(Math.max(0,v.a-paid),rest);rest-=need;
      if(!need&&(m!==now||!paid))continue;
      out.push({...v,m,start:v.m,d:dueOn(m,v.day),paid,need,debt});
    }}
  return out.sort((a,b)=>(a.m>now)-(b.m>now)||!a.need-!b.need||a.d.localeCompare(b.d)||a.s-b.s);
}

// Limitə düşənlər: adi xərclər və aylıq ödəniş siyahısındakılar. Yalnız keçmiş borca yazılan ödəniş düşmür.
const inLimit=(e,P=table('p/'))=>e.t==='x'&&(e.c!=='Borc'||!!e.p||!!(e.b&&P.some(v=>v.b===e.b&&(v.rep?v.m<=e.m:v.m===e.m))));

// Günü çatmamış gəlir: siyahıda görünür, amma qalığa günü çatanda düşür
const isFuture=e=>e.t==='g'&&e.d>iso();
const upcoming=()=>entries().filter(isFuture).sort((a,b)=>a.d.localeCompare(b.d));
const lastM=()=>upcoming().at(-1)?.m||nowM();

function monthOf(m){
  const all=entries(),E=all.filter(e=>e.m===m),P=table('p/'),by=t=>sum(E.filter(e=>e.t===t)),now=nowM(),cur=m===now,today=iso(),limit=settings().limit||0;
  const X=E.filter(e=>inLimit(e,P)),V=X.filter(e=>e.c!=='Borc'),spent=sum(X),ev=sum(V),old=by('x')-spent,evToday=sum(V.filter(e=>e.d===today));
  const need=cur?sum(dues(all).filter(o=>o.m<=now),o=>o.need):0,fix=spent-ev+need,daysLeft=dimOf(m)-(+today.slice(8))+1;
  const share=Math.floor((limit-fix-(ev-evToday))/daysLeft);
  const r={m,cur,limit,E,X,V,spent,ev,evToday,need,fix,share,left:share-evToday,income:sum(E.filter(e=>e.t==='g'&&e.d<=today)),expected:sum(E.filter(isFuture)),took:by('d'),old,saved:by('s')-by('w')};
  r.balance=r.income+r.took-spent-old-r.saved;return r;
}
const reserve=()=>{const E=entries();return sum(E.filter(e=>e.t==='s'))-sum(E.filter(e=>e.t==='w'))};
