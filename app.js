const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let db,S,P,img,off,z=1,ox=0,oy=0,pt,panMode=false,sel=0,cmp=null,parts=true;
const starter=[['Titanium White','#F4F4F0',2],['Burnt Sienna','#8A3B1E',1],['Cobalt Blue Hue','#1F4E9C',1],['Scarlet Lake','#D52B1E',1]];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const store=m=>db.transaction('s',m).objectStore('s');
const req=r=>new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const save=()=>req(store('readwrite').put(S,'state')).catch(e=>alert('Could not save: '+e.message));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lab=h=>new spectral.Color(h).OKLab;
function cie(h){const[r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]}
function dE([L1,a1,b1],[L2,a2,b2]){const R=Math.PI/180,p7=c=>Math.sqrt(c**7/(c**7+25**7)),G=.5*(1-p7((Math.hypot(a1,b1)+Math.hypot(a2,b2))/2)),x1=a1*(1+G),x2=a2*(1+G),C1=Math.hypot(x1,b1),C2=Math.hypot(x2,b2),H=(b,a)=>(Math.atan2(b,a)/R+360)%360,h1=H(b1,x1),h2=H(b2,x2);let dh=h2-h1,m=h1+h2;if(!(C1*C2))dh=0;else{if(dh>180)dh-=360;if(dh<-180)dh+=360}if(C1*C2&&Math.abs(h1-h2)>180)m+=m<360?360:-360;m=C1*C2?m/2:h1+h2;
const L=(L1+L2)/2,C=(C1+C2)/2,dH=2*Math.sqrt(C1*C2)*Math.sin(dh*R/2),T=1-.17*Math.cos((m-30)*R)+.24*Math.cos(2*m*R)+.32*Math.cos((3*m+6)*R)-.2*Math.cos((4*m-63)*R),SL=1+.015*(L-50)**2/Math.sqrt(20+(L-50)**2),SC=1+.045*C,SH=1+.015*C*T,RT=-2*p7(C)*Math.sin(60*R*Math.exp(-(((m-275)/25)**2))),l=(L2-L1)/SL,c=(C2-C1)/SC,d=dH/SH;return Math.sqrt(l*l+c*c+d*d+RT*c*d)}
function mix(ps,w){const a=ps.map((p,i)=>{const c=new spectral.Color(p.hex);c.tintingStrength=p.ts;return[c,Math.sqrt(w[i]/Math.max(c.luminance,.01))]});return a.length==1?ps[0].hex:spectral.mix(...a).toString()}
const owned=()=>S.paints.filter(p=>p.on&&p.set==S.set),sig=()=>JSON.stringify(owned().map(p=>[p.name,p.brand,p.hex,p.ts]));
// Every whole-number ratio of up to 10 total parts is tested, so the shown colour matches the shown ratio.
function solve(hex){const all=owned(),T=cie(hex),best=new Map(),max=all.length>10?3:4;
 const ratios=(n,t)=>n==0?[[]]:Array.from({length:Math.max(0,t-n+1)},(_,i)=>ratios(n-1,t-i-1).map(r=>[i+1,...r])).flat();
 const go=(start,ps)=>{if(ps.length){const key=ps.map(p=>p.id).join();for(const w of ratios(ps.length,10)){if(w.reduce(gcd)>1)continue;const h=mix(ps,w),d=dE(T,cie(h)),t=w.reduce((a,b)=>a+b),o=best.get(key);if(!o||d<o.d-.05||(d<o.d+.05&&t<o.t))best.set(key,{ps,w,h,d,t})}}if(ps.length<max)for(let i=start;i<all.length;i++)go(i+1,[...ps,all[i]])};
 go(0,[]);const list=[...best.values()].sort((a,b)=>a.d-b.d);if(!list.length)return[];
 const top=list.filter(r=>r.d<=list[0].d+.8).sort((a,b)=>a.ps.length-b.ps.length||a.t-b.t||a.d-b.d)[0];
 return[top,...list.filter(r=>r!==top&&r.d<top.d+6).slice(0,2)].map(r=>({h:r.h,d:r.d,u:r.ps.map((p,i)=>({n:(p.brand?p.brand+' ':'')+p.name,hex:p.hex,w:r.w[i]})).sort((a,b)=>b.w-a.w)}))}
const gcd=(a,b)=>b?gcd(b,a%b):a;
function amounts(u){const t=u.reduce((s,x)=>s+x.w,0);if(!parts)return u.map(x=>(100*x.w/t).toFixed(1).replace('.0','')+'%');const g=u.reduce((g,x)=>gcd(g,x.w),0);return u.map(x=>x.w/g+(x.w/g==1?' part':' parts'))}
const tips=['Too dark: add white a little at a time.','Too light: add more of the darkest paint in the recipe, or a touch of Burnt Umber.','Too warm: add a speck of blue.','Too cool: add a touch of Yellow Ochre or Burnt Sienna.','Too saturated: add a little of the complement (green calms red, blue calms orange).','Too dull: add more of the cleanest, brightest paint, or remix with less brown and black.'];
const regions=['Unlabelled','Base skin','Highlight','Midtone','Warm shadow','Cool shadow','Reflected light'];
function side(){const k=P.picks[sel],s=$('#side');$('#now').style.background=k?k.hex:'';$('#vals').textContent=k?k.hex.toUpperCase()+'  RGB '+rgb(k.hex).join(', '):'No colour picked';if(!k){s.innerHTML='<p>'+(img?'Click or drag on the image to pick a colour. Scroll or pinch to zoom.':'Upload a photo to start.')+'</p>';return}
 if(k.sig!=sig()){k.res=solve(k.hex);k.alt=0;k.sig=sig();save()}
 const r=k.res[k.alt]||k.res[0],c=cmp!=null&&P.picks[cmp];
 s.innerHTML=`<div class="sw"><div style="background:${k.hex}"></div>${r?`<div style="background:${r.h}"></div>`:''}</div><div class="row">Target ${k.hex.toUpperCase()}, RGB ${rgb(k.hex).join(', ')}</div>
 ${r?`<div>Predicted ${r.h.toUpperCase()}. Difference ${r.d.toFixed(1)} (${r.d<2?'very close':r.d<5?'close':r.d<10?'noticeably off':'your paints cannot reach this well'})</div><h3>Mix ${r.u.map(x=>x.w).join(' : ')}</h3>${amounts(r.u).map((a,i)=>`<div class="row"><span class="dot" style="background:${r.u[i].hex}"></span><b>${a}</b> ${esc(r.u[i].n)}</div>`).join('')}
 <p>${r.u.map(x=>{const[L,a,b]=lab(x.hex);return esc(x.n)+(L>.9?' lightens':L<.35?' deepens':Math.hypot(a,b)<.08?' mutes':b<-.05?' cools':a>.1?' adds red warmth':b>.08?' adds yellow warmth':' shifts the hue')}).join('; ')}.</p>
 <div class="row">${k.res.map((x,i)=>`<button data-alt="${i}">${i?'Alternative '+i:'Best'}${i==(k.res[k.alt]?k.alt:0)?' ✓':''}</button>`).join('')}</div>`:'<p>Turn on at least one paint in My paints.</p>'}
 <div class="row"><select id="reg">${regions.map(x=>`<option ${x==k.reg?'selected':''}>${x}</option>`).join('')}</select><button id="del">Delete</button></div>
 <p>This is an estimate. Paint a test swatch and let it dry, as acrylics often dry darker.</p><details><summary>Adjust the mix</summary>${tips.map(t=>`<p>${t}</p>`).join('')}</details>
 <h3>Saved colours</h3><div class="row">${P.picks.map((p,i)=>`<button data-sel="${i}" title="${p.reg}" style="background:${p.hex};width:36px;height:36px;border-width:${i==sel?3:1}px"></button>`).join('')}</div>
 <div class="row"><select id="cmp"><option value="">Compare with…</option>${P.picks.map((p,i)=>`<option value="${i}" ${i===cmp?'selected':''}>${i+1}. ${p.hex} ${p.reg}</option>`).join('')}</select></div>${c?`<div class="sw"><div style="background:${k.hex}"></div><div style="background:${c.hex}"></div></div>`:''}
 <h3>Project notes</h3><textarea id="notes" rows="3">${esc(P.notes)}</textarea>`}
function library(){const s=$('#dlg');if(!s.open)s.showModal();const sets=[...new Set([S.set,...S.paints.map(p=>p.set)])];
 s.innerHTML=`<div class="row"><b>${S.setup?'My paints':'Set up your paints'}</b><button id="back">${S.setup?'Done':'These are my paints'}</button><select id="set">${sets.map(x=>`<option ${x==S.set?'selected':''}>${esc(x)}</option>`).join('')}</select><button id="newSet">New collection</button></div>
 <p>Recipes use only ticked paints. HEX values are estimates: edit them to match your tubes, and add your brand.</p><input type="hidden" id="id"><div class="row"><input id="brand" placeholder="Brand"><input id="name" placeholder="Paint name"><input id="hex" placeholder="#RRGGBB" value="#888888"><input type="color" id="col" value="#888888"><span id="rv">RGB 136, 136, 136</span><input id="pig" placeholder="Pigment code"><input id="note" placeholder="Notes"><label>Tinting strength <input id="ts" type="number" step="0.1" min="0.1" max="4" value="1"></label>
 <button id="usePick">Use picked colour</button><button id="add">Save paint</button></div><input id="q" placeholder="Search name or brand">
 ${S.paints.filter(p=>p.set==S.set).sort((a,b)=>(a.brand+a.name).localeCompare(b.brand+b.name)).map(p=>`<div class="row p" data-t="${esc((p.brand+' '+p.name).toLowerCase())}"><input type="checkbox" data-on="${p.id}" ${p.on?'checked':''}><span class="dot" style="background:${p.hex}"></span><span style="flex:1">${esc(p.brand)} ${esc(p.name)}</span><button data-ed="${p.id}">Edit</button><button data-rm="${p.id}">✕</button></div>`).join('')}`}
const setHex=h=>{$('#hex').value=h;$('#col').value=h;$('#rv').textContent='RGB '+rgb(h).join(', ')};
$('#side').oninput=e=>{const t=e.target;if(t.id=='col')setHex(t.value);if(t.id=='hex'&&/^#[\da-f]{6}$/i.test(t.value))setHex(t.value);if(t.id=='q')document.querySelectorAll('.p').forEach(d=>d.style.display=d.dataset.t.includes(t.value.toLowerCase())?'':'none');if(t.id=='notes'){P.notes=t.value;save()}};
$('#side').onchange=e=>{const t=e.target,k=P.picks[sel];if(t.dataset.on){S.paints.find(p=>p.id==t.dataset.on).on=t.checked;save()}if(t.id=='set'){S.set=t.value;save();library()}if(t.id=='reg'){k.reg=t.value;save()}if(t.id=='cmp'){cmp=t.value===''?null:+t.value;side()}};
$('#side').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,k=P.picks[sel],v=i=>$('#'+i).value.trim();
 if(d.sel){sel=+d.sel;const q=P.picks[sel];pt={x:q.x,y:q.y};side();draw()}else if(d.alt){k.alt=+d.alt;save();side()}else if(b.id=='units'){parts=!parts;side()}else if(b.id=='re'){k.res=solve(k.hex);k.alt=0;save();side()}else if(b.id=='del'){P.picks.splice(sel,1);sel=0;cmp=null;save();side();draw()}
 else if(b.id=='back')$('#dlg').close();else if(b.id=='newSet'){const n=prompt('Collection name');if(n){S.set=n;save();library()}}
 else if(d.rm){if(confirm('Delete this paint?')){S.paints=S.paints.filter(p=>p.id!=d.rm);save();library()}}
 else if(d.ed){const p=S.paints.find(p=>p.id==d.ed);for(const[i,f]of[['id','id'],['brand','brand'],['name','name'],['pig','pig'],['note','note'],['ts','ts']])$('#'+i).value=p[f]||'';setHex(p.hex);s0()}
 else if(b.id=='usePick'){if(k)setHex(k.hex)}
 else if(b.id=='add'){if(!v('name')||!/^#[\da-f]{6}$/i.test(v('hex')))return alert('Enter a name and a HEX code like #AA5533');const p={id:v('id')||uid(),brand:v('brand'),name:v('name'),hex:v('hex'),pig:v('pig'),note:v('note'),ts:+v('ts')||1,on:true,set:S.set},i=S.paints.findIndex(x=>x.id==p.id);i<0?S.paints.push(p):S.paints[i]=p;save();library()}};
const s0=()=>$('#dlg').scrollTop=0;
for(const e of['oninput','onchange','onclick'])$('#dlg')[e]=$('#side')[e];
$('#dlg').onclose=()=>{S.setup=true;save();side()};
const full=on=>{document.body.classList.toggle('full',on);$('#full').textContent=on?'Exit full screen':'Full screen';
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen();setTimeout(fit,150)};
$('#full').onclick=()=>full(!document.body.classList.contains('full'));
document.onfullscreenchange=()=>{if(!document.fullscreenElement&&document.body.classList.contains('full'))full(false)};
$('#zin').onclick=()=>zoom(1.4,cv.clientWidth/2,cv.clientHeight/2);$('#zout').onclick=()=>zoom(1/1.4,cv.clientWidth/2,cv.clientHeight/2);
const cv=$('#view'),g=cv.getContext('2d'),loupe=$('#loupe'),lg=loupe.getContext('2d');
function draw(){const d=devicePixelRatio,w=cv.clientWidth,h=cv.clientHeight;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);loupe.hidden=!(img&&pt);if(!img)return;g.imageSmoothingEnabled=z<3;g.drawImage(img,ox,oy,img.width*z,img.height*z);
 if(pt){const x=ox+pt.x*z,y=oy+pt.y*z,arc=(r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,7);g.stroke()};
  arc(30,18,'#fff');arc(30,13,sample()||'#fff');arc(39.5,1,'#000');
  for(const[c,w]of[['#000',4],['#fff',2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-12,y);g.lineTo(x+12,y);g.moveTo(x,y-12);g.lineTo(x,y+12);g.stroke()}
  lg.imageSmoothingEnabled=false;lg.clearRect(0,0,150,150);lg.drawImage(off.canvas,pt.x-7,pt.y-7,15,15,0,0,150,150);lg.strokeStyle='#fff';lg.strokeRect(70,70,10,10)}}
const fit=()=>{if(img){z=Math.min(cv.clientWidth/img.width,cv.clientHeight/img.height);ox=(cv.clientWidth-img.width*z)/2;oy=(cv.clientHeight-img.height*z)/2}draw()};
function zoom(f,x,y){const n=Math.min(40,Math.max(.02,z*f));ox=x-(x-ox)*n/z;oy=y-(y-oy)*n/z;z=n;draw()}
function aim(x,y){pt={x:Math.min(img.width-1,Math.max(0,Math.floor((x-ox)/z))),y:Math.min(img.height-1,Math.max(0,Math.floor((y-oy)/z)))};draw()}
function sample(){const n=+$('#avg').value,h=n>>1,x=Math.max(0,pt.x-h),y=Math.max(0,pt.y-h),d=off.getImageData(x,y,Math.min(n,img.width-x),Math.min(n,img.height-y)).data,c=[0,0,0];let m=0;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;m++;for(let j=0;j<3;j++)c[j]+=(d[i+j]/255)**2.2}return m?'#'+c.map(v=>Math.round(255*(v/m)**(1/2.2)).toString(16).padStart(2,'0')).join(''):null}
const ptr=new Map();let mode,grab={x:0,y:0},moving=false;
const live=()=>{const h=sample();if(h){$('#now').style.background=h;$('#vals').textContent=h.toUpperCase()+'  RGB '+rgb(h).join(', ')}};
const at=e=>({x:e.offsetX,y:e.offsetY,b:e.buttons});
cv.onpointerdown=e=>{if(!img)return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,at(e));mode=ptr.size>1?'two':panMode||e.button>0?'pan':'pick';if(mode=='pick'){const k=P.picks[sel],dx=pt?ox+pt.x*z-e.offsetX:99,dy=pt?oy+pt.y*z-e.offsetY:99;
 moving=Math.hypot(dx,dy)<45;grab=moving?{x:dx,y:dy}:{x:0,y:e.pointerType=='touch'?-60:0};moving=moving&&k&&k.x==pt.x&&k.y==pt.y;aim(e.offsetX+grab.x,e.offsetY+grab.y);live()}};
cv.onpointermove=e=>{const o=ptr.get(e.pointerId);if(!o)return;const n=at(e);if(ptr.size==2){const q=[...ptr].find(([i])=>i!=e.pointerId)[1],f=Math.hypot(n.x-q.x,n.y-q.y)/(Math.hypot(o.x-q.x,o.y-q.y)||1);ox+=(n.x-o.x)/2;oy+=(n.y-o.y)/2;zoom(f,(n.x+q.x)/2,(n.y+q.y)/2)}else if(mode=='pan'){ox+=n.x-o.x;oy+=n.y-o.y;draw()}else if(mode=='pick'){aim(n.x+grab.x,n.y+grab.y);live()}ptr.set(e.pointerId,n)};
cv.onpointerup=cv.onpointercancel=e=>{if(!ptr.delete(e.pointerId))return;if(mode=='pick'&&e.type=='pointerup'){const hex=sample();if(hex){const q={hex,x:pt.x,y:pt.y,reg:moving?P.picks[sel].reg:'Unlabelled',res:solve(hex),sig:sig(),alt:0};if(moving)P.picks[sel]=q;else sel=P.picks.push(q)-1;save();side()}}if(ptr.size)mode='none'};
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)};cv.oncontextmenu=e=>e.preventDefault();
async function open(id){P=S.projects.find(p=>p.id==id);S.cur=id;img=null;pt=null;sel=0;cmp=null;const blob=await req(store('readonly').get('img:'+id));
 if(blob){img=await createImageBitmap(blob);off=Object.assign(document.createElement('canvas'),{width:img.width,height:img.height}).getContext('2d',{willReadFrequently:true});off.drawImage(img,0,0)}
 $('#proj').innerHTML=S.projects.map(p=>`<option value="${p.id}" ${p.id==id?'selected':''}>${esc(p.name)}</option>`).join('');fit();side();save()}
function create(){const p={id:uid(),name:prompt('Project name','Portrait')||'Portrait',picks:[],notes:''};S.projects.push(p);return open(p.id)}
$('#newP').onclick=create;$('#proj').onchange=e=>open(e.target.value);$('#lib').onclick=library;$('#fit').onclick=fit;
$('#pan').onclick=e=>{panMode=!panMode;e.target.textContent='Pan: '+(panMode?'on':'off')};
document.querySelectorAll('.img').forEach(i=>i.onchange=async()=>{const f=i.files[0];i.value='';if(!f)return;if(P.picks.length&&!confirm('Replace the photo? Saved colours are kept.'))return;await req(store('readwrite').put(f,'img:'+P.id));open(P.id)});
const url=b=>new Promise(y=>{const r=new FileReader();r.onload=()=>y(r.result);r.readAsDataURL(b)});
$('#exp').onclick=async()=>{const images={};for(const p of S.projects){const b=await req(store('readonly').get('img:'+p.id));if(b)images[p.id]=await url(b)}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({S,images})]));a.download='mixbench-backup.json';a.click()};
$('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.S?.projects?.length)throw 0;if(!confirm('Replace all current data with this backup?'))return;S=d.S;for(const id in d.images){const b=await(await fetch(d.images[id])).blob();await req(store('readwrite').put(b,'img:'+id))}await save();open(S.cur)}catch{alert('That file is not a valid backup.')}};
new ResizeObserver(()=>draw()).observe($('#stage'));
(async()=>{const o=indexedDB.open('mixbench',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');db=await req(o);S=await req(store('readonly').get('state'));
 const fresh=!S;if(fresh)S={set:'My paints',projects:[{id:uid(),name:'Portrait',picks:[],notes:''}],paints:[]};
 if(!S.setup){S.set='My paints';S.paints.forEach(p=>p.on=false);for(const[name,hex,ts]of starter){const p=S.paints.find(p=>p.name==name&&p.set==S.set);p?p.on=true:S.paints.push({id:uid(),brand:'',name,hex,ts,on:true,set:S.set})}}
 await open(S.cur||S.projects[0].id);if(!S.setup)library()})();
