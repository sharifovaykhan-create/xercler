// Çekin şəklini telefonun özündə oxuyur. Şəkil heç yerə göndərilmir.
async function prep(src){
  const im=new Image();im.src=src;await im.decode();
  const w0=im.naturalWidth,h0=im.naturalHeight,k=Math.min(Math.max(1,1100/w0),Math.sqrt(4e6/(w0*h0))),w=Math.round(w0*k),h=Math.round(h0*k);
  const mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return[c,c.getContext('2d',{willReadFrequently:true})]};
  const[c,x]=mk(w,h);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
  // Kölgəni təmizlə: hər nöqtəni ətrafındakı kağızın parlaqlığına böl
  const B=24,bw=Math.ceil(w/B),bh=Math.ceil(h/B),d=x.getImageData(0,0,w,h),p=d.data,g=new Uint8Array(w*h),top=new Uint8ClampedArray(bw*bh*4).fill(255);
  for(let i=0;i<g.length;i++)g[i]=.3*p[i*4]+.59*p[i*4+1]+.11*p[i*4+2];
  const mx=new Uint8Array(bw*bh);for(let y=0;y<h;y++)for(let q=0;q<w;q++){const b=(y/B|0)*bw+(q/B|0);if(g[y*w+q]>mx[b])mx[b]=g[y*w+q]}
  for(let i=0;i<mx.length;i++)top[i*4]=top[i*4+1]=top[i*4+2]=mx[i];
  const[s,sx]=mk(bw,bh);sx.putImageData(new ImageData(top,bw,bh),0,0);const[l,lx]=mk(w,h);lx.drawImage(s,0,0,w,h);const t=lx.getImageData(0,0,w,h).data;
  for(let i=0;i<g.length;i++){const v=Math.min(255,Math.max(0,(g[i]/Math.max(60,t[i*4])-.35)*420));p[i*4]=p[i*4+1]=p[i*4+2]=v}
  x.putImageData(d,0,0);return c;
}
const needOcr=()=>window.Tesseract?0:new Promise((ok,no)=>{const s=document.createElement('script');s.src='ocr/tesseract.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
async function readText(url,progress){
  const c=await prep(url);await needOcr();const at=f=>new URL('ocr/'+f,location.href).href;
  const w=await Tesseract.createWorker('aze',1,{workerPath:at('worker.min.js'),corePath:at('tesseract-core-simd-lstm.wasm.js'),langPath:new URL('ocr',location.href).href,workerBlobURL:false,cacheMethod:'none',errorHandler(){},logger:m=>{if(m.status==='recognizing text')progress(Math.round(m.progress*100))}});
  try{await w.setParameters({tessedit_pageseg_mode:'6'});return(await w.recognize(c)).data.text}finally{w.terminate()}
}
