"""Exports courses, fonts and interface art for the native game. Needs the dev server: npx vite --port 5190, then python3 native/tools/bake.py"""
import sys, os, json, base64, gzip
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); OUT = R + '/assets'; os.makedirs(OUT, exist_ok=True)
JS = r"""async([id,mirror])=>{
const T=await import('/node_modules/.vite/deps/three.js'),{World,THEMES}=await import('/src/view/world.js'),{MAT}=await import('/src/view/kit.js'),{Race}=await import('/src/sim/race.js'),{TRACKS}=await import('/src/sim/tracks.js'),{ARENAS}=await import('/src/sim/modes.js'),R=await import('/src/sim/roster.js');
const f=new FontFace('Lilita One','url(/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2)');await f.load();document.fonts.add(f);
const race=new Race({def:[...TRACKS,...ARENAS].find(t=>t.id===id),cls:R.CLASSES[1],entries:[{kart:R.KARTS[0],driver:R.DRIVERS[0],human:-1}],mirror,seed:1}),s=new T.Scene(),w=new World(s,race.track,'high');s.updateMatrixWorld(true);
const chunks=[];let size=0;const put=(a)=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o=size;chunks.push(u);size+=u.length;const p=(4-size%4)%4;if(p){chunks.push(new Uint8Array(p));size+=p}return [o,a.length]};
const skip=new Set([w.boxes,w.glass,w.coins,...w.haz.flatMap(h=>{const l=[];h.traverse(o=>l.push(o));return l})]),geos=new Map(),texs=[],tmap=new Map(),items=[],bal=new Set(w.balloons.flatMap(b=>{const l=[];b.traverse(o=>l.push([o,b]));return l.map(q=>q[0])}));
const tex=async(t)=>{if(tmap.has(t))return tmap.get(t);const b=await new Promise(r=>t.image.toBlob(r,'image/png')),i=texs.length;tmap.set(t,i);texs.push(put(new Uint8Array(await b.arrayBuffer())));return i};
const list=[];s.traverse(o=>{if(o.isMesh&&!skip.has(o))list.push(o)});const log={};
/* things too small to matter to the rules: rocks, ferns, shells and flowers, thickest near the road and always resting on the ground */
const G=w.landGeo.attributes.position,cc=w.center(),LW=cc.w+420,LD=cc.d+420,nx=Math.round(LW/7),nz=Math.round(LD/7),gy=(x,z)=>{const u=(x-cc.x+LW/2)/LW*nx,v=(z-cc.z+LD/2)/LD*nz,i=Math.min(nx-1,Math.max(0,Math.floor(u))),j=Math.min(nz-1,Math.max(0,Math.floor(v))),a=u-i,b=v-j,H=(p,q)=>G.getY(q*(nx+1)+p),A=H(i,j),B=H(i,j+1),C=H(i+1,j+1),D=H(i+1,j);return a+b<1?A+(D-A)*a+(B-A)*b:C+(B-C)*(1-a)+(D-C)*(1-b)};
let sd=77;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};const TH=race.track.def.theme,SET={snow:[['a',.30,1.1],['a',.22,.5],['b',.12,.9],['c',.12,1]],beach:[['a',.2,1],['a',.12,.45],['b',.42,1],['c',.1,.9],['d',.04,.9],['e',.14,.9]],jungle:[['a',.14,1],['a',.08,.5],['b',.36,1.2],['c',.06,1],['d',.08,1],['e',.05,1.1],['f',.24,1.1]],robot:[['a',1,.75]],night:[['a',.2,1],['a',.1,.45],['b',.08,1],['c',.34,1.1],['d',.3,1]]}[TH],extra=[],near=(x,z)=>{let n=1e9;for(const [px,pz,,l] of w.pts)n=Math.min(n,Math.hypot(px-x,pz-z)-l);return n};
for(let t=0;t<9000&&extra.length<950;t++){const P=w.roads[Math.floor(rnd()*w.roads.length)],p=P.point(rnd()*P.length,(rnd()<.5?-1:1)*(P.limit+1.2+rnd()*rnd()*46));let q=rnd()*SET.reduce((a,k)=>a+k[1],0),k=SET[0];for(const o of SET){if((q-=o[1])<0){k=o;break}}const big=k[0]==='a'&&k[2]>.7,n=near(p.x,p.z);if(n<(big?3.4:1.1))continue;const y=gy(p.x,p.z);if(w.th.ocean&&y<(k[0]==='a'?-1.5:1))continue;if(w.taken.some(o=>Math.hypot(o[0]-p.x,o[1]-p.z)<(big?2.4:1.3)*(o[2]>3?2.6:1)))continue;if(big)w.taken.push([p.x,p.z,1]);const gr=(gy(p.x+1.5,p.z)-gy(p.x-1.5,p.z))/3,gz=(gy(p.x,p.z+1.5)-gy(p.x,p.z-1.5))/3;extra.push([k[0],+p.x.toFixed(2),+(y-.06-Math.hypot(gr,gz)*(big?.5:.15)).toFixed(2),+p.z.toFixed(2),+(rnd()*6.283).toFixed(2),+(k[2]*(.7+rnd()*.7)).toFixed(2),Math.floor(rnd()*60),+gr.toFixed(2),+gz.toFixed(2)])}
for(let t=0;t<2600&&extra.length<1500;t++){const x=cc.x+(rnd()-.5)*(cc.w+190),z=cc.z+(rnd()-.5)*(cc.d+190),n=near(x,z);if(n<12)continue;const y=gy(x,z);if(w.th.ocean&&y<-2.2)continue;if(w.taken.some(o=>Math.hypot(o[0]-x,o[1]-z)<3))continue;const k=w.th.ocean&&y<1?'a':['a',SET.length>2?'b':'a','a',SET.length>3?SET[3][0]:'a'][Math.floor(rnd()*4)];w.taken.push([x,z,1]);extra.push([k,+x.toFixed(2),+(y-.25).toFixed(2),+z.toFixed(2),+(rnd()*6.283).toFixed(2),+(.9+rnd()*rnd()*2.2).toFixed(2),Math.floor(rnd()*60),0,0])}
const AR=race.track.def.arena?null:{p:(()=>{const p=race.track.point(0,0);return [p.x,p.y,p.z,p.a]})(),w:race.track.limit+.8,st:[-2,-1,0,1,2].flatMap(i=>[-1,1].map(s=>{const q=race.track.point(-22+i*6.8,s*(race.track.limit+3));return [q.x,q.y0??race.track.point(0,0).y,q.z,q.a,s]}))};
for(const o of list){const tag=o.userData.tag;const m=o.material,g=o.geometry;let kind=null,rough=.85,metal=0,em=0,base=[1,1,1],t=-1,anim=0,av=[0,0,0,0];
 if(o.renderOrder===-10)continue;
 if(m===MAT.matte)kind='lit';else if(m===MAT.toy){kind='lit';rough=.42}else if(m===MAT.metal){kind='lit';rough=.22;metal=.85}else if(m===MAT.glow){kind='glow';em=1}
 else if(m===w.padMat)kind='pad';else if(m.isShaderMaterial)kind='pool';
 else if(m.map){t=await tex(m.map);if(m.isMeshBasicMaterial)kind='sign';else{kind=m.map===w.beltTex||(m.map.image.width===256)?'belt':'road';rough=m.roughness}}
 else if(m.isMeshStandardMaterial){kind='sea';base=m.color.toArray()}
 else if(m.fog===false&&o.isInstancedMesh)kind='cloud';else if(m.fog===false)kind='ridge';else if(m.customProgramCacheKey&&/^bo/.test(m.customProgramCacheKey()))kind='board';else if((w.cogs??[]).some(c=>c[0]===o)){kind='lit';anim=1;av[0]=w.cogs.find(c=>c[0]===o)[1]}else kind='lit';
 if(g.attributes.color&&w.landGeo&&g.attributes.position===w.landGeo.attributes.position)kind=kind==='board'?'board':'ground';
 if(g.attributes.cut&&kind==='lit')kind='verge';
 if(o===w.crowd){anim=2}else if(bal.has(o)){anim=3;let p=o;while(!w.balloons.includes(p))p=p.parent;av=[w.balloons.indexOf(p),0,0,0]}
 log[kind]=(log[kind]??0)+1;
 let gi=tag||anim===2||(anim===3&&!w.th.indoor)?null:geos.get(g);if(gi===undefined){let pos=g.attributes.position,nor=g.attributes.normal,col=g.attributes.color,uv=g.attributes.uv,cut=g.attributes.cut,idx=g.index;
  /* keep only the corners this piece uses (land tiles share one big list) */
  const n=pos.count;let remap=null,ids;if(idx){const used=new Int32Array(n).fill(-1);let c=0;ids=new Uint32Array(idx.count);for(let i=0;i<idx.count;i++){const v=idx.getX(i);if(used[v]<0)used[v]=c++;ids[i]=used[v]}remap=new Uint32Array(c);for(let i=0;i<n;i++)if(used[i]>=0)remap[used[i]]=i}
  else{/* weld identical corners */const key=new Map(),q=[];ids=new Uint32Array(n);for(let i=0;i<n;i++){const k=[pos.getX(i).toFixed(3),pos.getY(i).toFixed(3),pos.getZ(i).toFixed(3),nor.getX(i).toFixed(2),nor.getY(i).toFixed(2),nor.getZ(i).toFixed(2),col?[col.getX(i).toFixed(3),col.getY(i).toFixed(3),col.getZ(i).toFixed(3)].join():'' ,uv?uv.getX(i).toFixed(4)+','+uv.getY(i).toFixed(4):''].join();let j=key.get(k);if(j===undefined){j=q.length;key.set(k,j);q.push(i)}ids[i]=j}remap=new Uint32Array(q)}
  const c=remap.length,P=new Float32Array(c*3),N=new Int8Array(c*4),C=new Uint8Array(c*4),U=uv?new Float32Array(c*2):null,K=cut?new Float32Array(c):null;
  for(let i=0;i<c;i++){const v=remap[i];P[i*3]=pos.getX(v);P[i*3+1]=pos.getY(v);P[i*3+2]=pos.getZ(v);const nx=nor?nor.getX(v):0,ny=nor?nor.getY(v):1,nz=nor?nor.getZ(v):0;N[i*4]=nx*127;N[i*4+1]=ny*127;N[i*4+2]=nz*127;for(let q=0;q<3;q++)C[i*4+q]=Math.round(Math.sqrt(Math.min(1,Math.max(0,col?col.array[v*col.itemSize+q]:1)))*255);C[i*4+3]=Math.round(rough*255);if(U){U[i*2]=uv.getX(v);U[i*2+1]=uv.getY(v)}if(K)K[i]=cut.getX(v)}
  gi={p:put(P),n:put(N),c:put(C),i:put(ids),u:U&&put(U),k:K&&put(K)};geos.set(g,gi)}
 const cnt=o.isInstancedMesh?o.count:1,M=new Float32Array(cnt*12),I=o.isInstancedMesh&&o.instanceColor?new Uint8Array(cnt*4):null,A=new T.Matrix4(),B=new T.Matrix4();for(let i=0;i<cnt;i++){if(o.isInstancedMesh){o.getMatrixAt(i,A);B.multiplyMatrices(o.matrixWorld,A)}else B.copy(o.matrixWorld);const e=B.elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)M[i*12+r*4+c]=e[c*4+r];if(I){for(let q=0;q<3;q++)I[i*4+q]=Math.round(Math.sqrt(o.instanceColor.array[i*3+q])*255);I[i*4+3]=255}}
 if(tag==='ridge'||tag==='arch'||tag==='stands')continue;if(anim===3&&!w.th.indoor){if(o!==av.b&&w.balloons[av[0]].seen)continue;w.balloons[av[0]].seen=1}items.push({g:gi,tag,kind,rough,metal,em,base,t,anim,av,cast:o.castShadow?1:0,m:put(M),ic:I&&put(I)})}
const seats=w.seats.map(q=>q.map(v=>+v.toFixed(3))),lamps=[];if(w.th.night)for(const it of items)if(it.kind==='pool'){const f=new Float32Array(it.m[1]);const u=new Uint8Array(f.buffer);let off=it.m[0],o=0;for(const c of chunks){if(o===off){u.set(c.subarray(0,u.length));break}o+=c.length}for(let i=0;i<f.length;i+=12)lamps.push(+f[i+3].toFixed(2),+f[i+7].toFixed(2),+f[i+11].toFixed(2))}
const c=w.center(),head={id,mirror,items,texs,seats,lamps,center:[c.x,c.z,c.w,c.d,c.minY],theme:race.track.def.theme,extra,arch:AR,th:{...w.th,dir:w.sunDir.toArray()}};
const h=new TextEncoder().encode(JSON.stringify(head)),pad=(4-h.length%4)%4,all=new Uint8Array(4+h.length+pad+size);new DataView(all.buffer).setUint32(0,h.length+pad,true);all.set(h,4);all.fill(32,4+h.length,4+h.length+pad);let o=4+h.length+pad;for(const q of chunks){all.set(q,o);o+=q.length}
let str='';for(let i=0;i<all.length;i+=32768)str+=String.fromCharCode(...all.subarray(i,i+32768));return [btoa(str),log,lamps.length/3]}"""
ART = r"""async()=>{ // icons, buttons and course maps drawn once into one picture
const {ICON,btn}=await import('/src/icons.js'),{TRACKS}=await import('/src/sim/tracks.js');const css=await (await fetch('/src/style.css?raw')).text();
const cv=document.createElement('canvas');cv.width=2048;cv.height=1536;const g=cv.getContext('2d'),at={};let x=0,y=0;const S=256;
const im=(svg)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('svg'));i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
for(const [k,v] of Object.entries(ICON)){if(!/^<svg/.test(v))continue;let q=v.includes('xmlns')?v:v.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');q=q.replace('<svg',`<svg width="${S-16}" height="${S-16}"`).replace(/currentColor/g,'#ffffff');try{const i=await im(q);g.drawImage(i,x+8,y+8,S-16,S-16);at[k]=[x,y,S,S];x+=S;if(x>=2048){x=0;y+=S}}catch(e){console.log('skip',k)}}
return [cv.toDataURL('image/png').split(',')[1],at,Object.keys(ICON),btn('A'),Object.values(ICON)[0].slice(0,400)]}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('ERR', str(e)[:400])); pg.on('console', lambda m: print(m.text[:300]) if m.type in ('error', 'log') else None)
    pg.route('**/blank.html', lambda r: r.fulfill(body='<!doctype html><body></body>', content_type='text/html')); pg.goto('http://localhost:5190/blank.html'); want = sys.argv[1:]
    for t in ('yeti', 'surf', 'jungle', 'dragon', 'robot', 'arenaS', 'arenaB', 'arenaR'):
        for m in (False, True):
            if m and t.startswith('arena'): continue
            n = t + ('_m' if m else '')
            if want and n not in want: continue
            d, log, lamps = pg.evaluate(JS, [t, m]); d = base64.b64decode(d); open(f'{OUT}/course_{n}.bin', 'wb').write(d); print(n, len(d) // 1024, 'KB', log, 'lamps', lamps, flush=True)
    if not want or 'art' in want:
        d, at, keys, a, s = pg.evaluate(ART); open(f'{OUT}/icons.png', 'wb').write(base64.b64decode(d)); json.dump(at, open(f'{OUT}/icons.json', 'w')); print('icons', keys, a, s)
    b.close()
open(OUT + '/models.bin', 'wb').write(gzip.open(R + '/../src/assets/models.bin').read())
