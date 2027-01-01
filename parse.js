// Çekdən oxunan mətndən məbləği, tarixi, mağazanı və kateqoriyanı tapır.
const norm=s=>s.toLocaleLowerCase('az').replace(/[əıöüşçğ]/g,c=>({ə:'e',ı:'i',ö:'o',ü:'u',ş:'s',ç:'c',ğ:'g'})[c]).replace(/i̇/g,'i');
const DATE=/(?<!\d)(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(20\d{2})(?!\d)|(?<!\d)(20\d{2})-(\d{2})-(\d{2})(?!\d)/g;
const AMT=/(?<![\d.,])(\d{1,3}(?: \d{3})+|\d{1,6})\s?[.,]\s?(\d{2})(?![\d%]|[.,]\d)/g;
const KINDS=[['Sağlamlıq',/aptek|pharm|klinik|hospital/],['Nəqliyyat',/azpetrol|socar|yanacaq|benzin|ai-?9\d|taksi|taxi|bolt|uber|lukoil/],['Kafe və restoran',/restoran|kafe|cafe|coffee|kofe|mcdonald|kfc|pizza|doner/],['Geyim',/geyim|zara|lc waikiki|defacto|ayaqqabi|koton/],['Kommunal',/azerisiq|azeriqaz|azersu|kommunal/],['Yemək',/market|bravo|araz|bazarstore|\boba\b|rahat|corek|\bsud\b|pendir|erzaq/]];
function parseReceipt(text,today){
  const L=text.split('\n').map(s=>s.trim()).filter(Boolean),W=L.map(norm);
  const nums=i=>[...(L[i]||'').replace(DATE,' ').matchAll(AMT)].map(m=>+m[1].replace(/ /g,'')*100+ +m[2]).filter(v=>v>0);
  const bad=/edv|vergi|nagd(?!s)|qaliq|qaytar|endirim|bonus|avans|cash|change/;
  let total=0,rank=0,guess=false;
  W.forEach((w,i)=>{
    if(bad.test(w))return;
    const r=/yekun|odenilecek|total|itogo/.test(w)?3:/\bc[eoa]m[il1]|toplam/.test(w)?2:/nagds[il1]z|odenilen|mebleg/.test(w)?1:0;
    if(!r||r<rank)return;
    const n=nums(i);if(!n.length&&W[i+1]&&!bad.test(W[i+1]))n.push(...nums(i+1));
    if(n.length){total=n.at(-1);rank=r}
  });
  if(!total){const all=L.flatMap((_,i)=>bad.test(W[i])?[]:nums(i));if(all.length){total=Math.max(...all);guess=true}}
  let date='';
  for(const m of text.matchAll(DATE)){
    const[y,mo,d]=(m[3]?[m[3],m[2],m[1]]:[m[4],m[5],m[6]]).map(Number),t=new Date(y,mo-1,d);
    const s=y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    if(t.getMonth()===mo-1&&t.getDate()===d&&s<=today){date=s;break}
  }
  const named=L.find((_,i)=>/obyekt.{0,12}ad/.test(W[i])&&/[:;]/.test(L[i]));
  const letters=s=>(s.match(/\p{L}/gu)||[]).length;
  let store=named?named.split(/[:;]/).slice(1).join(' '):L.slice(0,6).find((s,i)=>letters(s)>=4&&letters(s)/s.length>.6&&!/unvan|voen|cek|kassa|satis|tarix|vergi/.test(W[i]))||'';
  store=store.replace(/[^\p{L}\p{N}&'. -]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60);
  const all=W.join(' ');
  return{total,guess,date,store,cat:KINDS.find(k=>k[1].test(all))?.[0]||'Digər'};
}
