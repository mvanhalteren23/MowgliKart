(()=>{var La=(...s)=>N.log(s.map(t=>t instanceof Error?t.message+`
`+t.stack:typeof t=="object"?JSON.stringify(t):String(t)).join(" "));globalThis.console={log:La,warn:La,error:La,info:La,debug(){}};globalThis.performance??={now:()=>N.now()};globalThis.self=globalThis;globalThis.localStorage={getItem:()=>N.load()||null,setItem:(s,t)=>N.save(t)};var Na=[];globalThis.after=(s,t)=>{Na.push([N.now()+s,t])};globalThis.setTimeout??=(s,t)=>after(t,s);globalThis.clearTimeout??=()=>{};globalThis.timers=()=>{let s=N.now();for(let t=Na.length;t-- >0;)if(Na[t][0]<=s){let[[,e]]=Na.splice(t,1);e()}};var Wt=(s,t,e)=>s<t?t:s>e?e:s,he=(s,t,e)=>s+(t-s)*e,gn=s=>(s=(s+Math.PI)%(2*Math.PI),s<0?s+Math.PI:s-Math.PI);function bp(s,t,e,n,i){let r=i*i,a=r*i;return .5*(2*t+(e-s)*i+(2*s-5*t+4*e-n)*r+(3*t-s-3*e+n)*a)}var Sp=s=>(s=Wt(s,0,1),s*s*(3-2*s)),Da=class{constructor(t,e,n,i,r=[]){this.closed=e,this.hw=n,this.limit=n+i,this.ramps=[];let a=t.length,o=[],l=p=>e?t[(p+a)%a]:p<0?t[0].map((v,S)=>2*v-t[1][S]):p>=a?t[a-1].map((v,S)=>2*v-t[a-2][S]):t[p];for(let p=0;p<(e?a:a-1);p++)for(let v=0;v<40;v++){let S=l(p-1),_=l(p),b=l(p+1),w=l(p+2),x=v/40;o.push([0,1,2].map(M=>bp(S[M],_[M],b[M],w[M],x)))}o.push(e?o[0]:t[a-1]);let c=[0];for(let p=1;p<o.length;p++)c.push(c[p-1]+Math.hypot(o[p][0]-o[p-1][0],o[p][1]-o[p-1][1]));this.length=c.at(-1);let h=Math.round(this.length/2),f=this.n=e?h:h+1;this.ds=this.length/h;let u=()=>new Float64Array(f);this.F=u;for(let p of["x","z","y","tx","tz","ang","k","bank","line"])this[p]=u();for(let p=0,v=0;p<f;p++){let S=p*this.ds;for(;v<o.length-2&&c[v+1]<S;)v++;let _=(S-c[v])/(c[v+1]-c[v]),b=o[v],w=o[v+1];this.x[p]=he(b[0],w[0],_),this.z[p]=he(b[1],w[1],_),this.y[p]=he(b[2],w[2],_)}for(let p of r){let v=p.t*this.length,S=p.n*p.len;for(let _=0;_<f;_++){let b=this.wrap(_*this.ds-v);b<S&&(this.y[_]+=p.h*.5*(1-Math.cos(b/p.len*2*Math.PI)))}}for(let p=0;p<f;p++){let v=this.x[this.I(p+1)]-this.x[this.I(p-1)],S=this.z[this.I(p+1)]-this.z[this.I(p-1)],_=Math.hypot(v,S);this.tx[p]=v/_,this.tz[p]=S/_,this.ang[p]=Math.atan2(v,S)}let d=u();for(let p=0;p<f;p++)d[p]=-gn(this.ang[this.I(p+1)]-this.ang[this.I(p-1)])/(2*this.ds);let m=p=>{let v=u();for(let S=0;S<f;S++){let _=0,b=0;for(let w=-p;w<=p;w++){let x=p+1-Math.abs(w);_+=d[this.I(S+w)]*x,b+=x}v[S]=_/b}return v};this.k=m(3);let y=m(9),g=m(12);for(let p=0;p<f;p++)this.bank[p]=Wt(y[p]*5.5,-.16,.16),this.line[p]=Wt(g[p]*260,-1,1)*n*.55}I(t){return this.closed?(t%this.n+this.n)%this.n:Wt(t,0,this.n-1)}wrap(t){return this.closed?(t%=this.length,t<0?t+this.length:t):Wt(t,0,this.length)}delta(t,e){if(!this.closed)return e-t;let n=(e-t)%this.length;return n>this.length/2&&(n-=this.length),n<-this.length/2&&(n+=this.length),n}sample(t,e){let n=this.wrap(e)/this.ds,i=Math.floor(n),r=n-i;return he(t[this.I(i)],t[this.I(i+1)],r)}heading(t){let e=this.wrap(t)/this.ds,n=Math.floor(e),i=this.ang[this.I(n)];return i+gn(this.ang[this.I(n+1)]-i)*(e-n)}ramp(t){for(let e of this.ramps){let n=this.delta(e.s,t)/e.len;if(n>=0&&n<=1)return e.h*n*n*(1.5-.5*n)}return 0}height(t,e){return this.sample(this.y,t)-e*this.sample(this.bank,t)+this.ramp(t)}crest(t){let n=this.y;return-(this.sample(n,t+5)+this.sample(n,t-5)-2*this.sample(n,t))/25}point(t,e,n={}){let i=this.heading(t);if(n.x=this.sample(this.x,t)-Math.cos(i)*e,n.z=this.sample(this.z,t)+Math.sin(i)*e,n.y=this.height(t,e),n.a=i,!this.closed){let r=t<0?t:t>this.length?t-this.length:0;n.x+=Math.sin(i)*r,n.z+=Math.cos(i)*r}return n}locate(t,e,n,i){let r=1/0,a=0,o=0,l=this.closed?1/0:this.n-2;for(let d=-6;d<=8;d++){let m=Math.min(this.I(n+d),l),y=this.I(m+1),g=this.x[y]-this.x[m],p=this.z[y]-this.z[m],v=Wt(((t-this.x[m])*g+(e-this.z[m])*p)/(g*g+p*p),0,1),S=t-this.x[m]-g*v,_=e-this.z[m]-p*v,b=S*S+_*_;b<r&&(r=b,a=m,o=v)}i.i=a,i.s=(a+o)*this.ds;let c=this.I(a+1),h=this.heading(i.s),f=he(this.x[a],this.x[c],o),u=he(this.z[a],this.z[c],o);return i.lat=-(t-f)*Math.cos(h)+(e-u)*Math.sin(h),i.a=h,i}nearest(t,e,n=0,i=this.n){let r=0,a=1/0;for(let o=n;o<i;o++){let l=this.I(o),c=(this.x[l]-t)**2+(this.z[l]-e)**2;c<a&&(a=c,r=l)}return[r,Math.sqrt(a)]}},Ua=class extends Da{constructor(t,e=!1){let n=e?-1:1,i=a=>a.map(o=>[o[0]*n,o[1],o[2]]);super(i(t.points),!0,t.hw,t.verge??6,t.waves),this.def=t;let r=a=>a*this.length;this.ramps=(t.ramps??[]).map(a=>({s:r(a.t),len:a.len,h:a.h})),this.pads=(t.pads??[]).map(a=>({path:this,s:r(a.t),lat:a.lat*n})),this.rows=t.boxes.map(a=>this.row(this,r(a),4)),this.coins=t.coins.flatMap(a=>Array.from({length:a.n},(o,l)=>({path:this,s:(r(a.t)+l*4)%this.length,lat:a.lat*n,off:0}))),this.hazards=(t.hazards??[]).map((a,o)=>({...a,s:r(a.t),phase:o*1.7,lat:0})),this.near=Array.from({length:this.n},()=>[]),this.branches=(t.branches??[]).map((a,o)=>this.join(a,o,i(a.points),n)),this.boxes=this.rows.flatMap(a=>a.boxes);for(let a of[...this.boxes,...this.coins,...this.pads]){let o=a.path.point(a.s,a.lat);a.x=o.x,a.z=o.z,a.y=o.y}}row(t,e,n){return{path:t,s:e,boxes:Array.from({length:n},(i,r)=>({path:t,s:e,lat:((r+.5)/n-.5)*1.76*t.hw,off:0}))}}join(t,e,n,i){let r=new Da(n,!1,t.hw,t.kind==="short"?3:4);Object.assign(r,{id:e,def:t,kind:t.kind,rough:!!t.rough,belt:t.belt??0});let a=this,o={};r.mi=new Int32Array(r.n).fill(-1);let l=r.F(),c=(_,b,w)=>{let x=0;for(;_>=0&&_<r.n&&(a.locate(r.x[_],r.z[_],w,o),w=o.i,l[_]=o.lat,!(Math.abs(o.lat)>a.limit+r.limit+16));_+=b,x++){Math.abs(o.lat)<a.limit+r.limit&&(r.mi[_]=o.i);let M=1-Sp((Math.abs(o.lat)-a.limit-r.hw*.5)/15),R=Wt(o.lat,-a.limit-3,a.limit+3),T=r.ang[_]-o.a,I=(a.sample(a.y,o.s+2)-a.sample(a.y,o.s-2))/4;r.y[_]=he(r.y[_],a.height(o.s,R),M),r.bank[_]=he(r.bank[_],a.sample(a.bank,o.s)*Math.cos(T)-I*Math.sin(T),M)}return x},h=a.nearest(r.x[0],r.z[0])[0],f=a.nearest(r.x[r.n-1],r.z[r.n-1])[0];c(0,1,h),c(r.n-1,-1,f);let u=0,d=r.n-1;for(;u<r.n&&r.mi[u]>=0;)u++;for(;d>=0&&r.mi[d]>=0;)d--;for(let _=u;_<=d;_++)r.mi[_]=-1;r.z0=u,r.z1=d,r.from=h*a.ds,r.to=f*a.ds,r.side=Math.sign(l[Math.max(1,u-1)]),r.sideOut=Math.sign(l[Math.min(r.n-2,d+1)]),r.map=r.F();let m=0,y=h,g=_=>a.delta(r.from,r.mi[_]*a.ds),p=g(u-1),v=g(d+1);for(let _=0;_<r.n;_++){let b=_<u||_>d?g(_):he(p,v,(_-u+1)/(d-u+2));m=Math.max(m,b),r.map[_]=m}r.span=r.map[r.n-1],r.saves=r.span-r.length;for(let[_,b]of[[0,u],[d+1,r.n]]){let w=a.I(r.mi[Math.floor((_+b)/2)]);for(let x=-60;x<=60;x++){let M=a.I(w+x),[R,T]=r.nearest(a.x[M],a.z[M],_,b);T<a.limit+r.limit+2&&a.near[M].push({b:r,j:R})}}let S=_=>_*r.length;r.ramps=(t.ramps??[]).map(_=>({s:S(_.t),len:_.len,h:_.h}));for(let _ of t.pads??[])this.pads.push({path:r,s:S(_.t),lat:_.lat*i});for(let _ of t.boxes??[])this.rows.push(this.row(r,S(_),t.kind==="short"?2:3));for(let _ of t.coins??[])for(let b=0;b<_.n;b++)this.coins.push({path:r,s:S(_.t)+b*4,lat:_.lat*i,off:0});return r}lapS(t,e){return t===this?e:this.wrap(t.from+t.sample(t.map,e))}beside(t,e,n,i,r){if(t!==this){let a=t.mi[e];return a<0?null:(this.locate(n,i,a,r),this)}for(let{b:a,j:o}of this.near[e])if(a.locate(n,i,o,r),r.s>.5&&r.s<a.length-.5)return a;return null}hazardLat(t,e){return Math.sin(e*t.speed+t.phase)*t.amp}};var Jn=[{id:"cart",name:"Grocery Rocket",speed:1,accel:1,turn:1,weight:1,color:"#e8432e"},{id:"coop",name:"Chicken Coop",speed:1.03,accel:.9,turn:.95,weight:1.35,color:"#b4622a"},{id:"tub",name:"Bubble Tub",speed:.98,accel:1.08,turn:1.04,weight:.9,color:"#8fd3e8"},{id:"dog",name:"Hot Dog",speed:1.02,accel:.97,turn:.98,weight:1.1,color:"#e79a3c"},{id:"barrel",name:"Pirate Barrel",speed:1.04,accel:.86,turn:.93,weight:1.45,color:"#7a4b28"},{id:"jet",name:"Cardboard Jet",speed:1.01,accel:1.02,turn:1.01,weight:.8,color:"#d3a263"},{id:"skate",name:"Roller Skate",speed:.97,accel:1.1,turn:1.07,weight:.75,color:"#f06ba8"},{id:"taco",name:"Taco Truck",speed:1,accel:.98,turn:1.02,weight:1.15,color:"#f2bf3a"},{id:"truck",name:"Fire Engine",speed:1.03,accel:.93,turn:.96,weight:1.3,color:"#d8262c"},{id:"sub",name:"Tin Submarine",speed:.99,accel:1.04,turn:1.03,weight:.95,color:"#f0a81f"}],Fn=[{id:"mowgli",voice:"mowgli",name:"Mowgli",trait:"Explorer. Loves the side roads",helmet:"#f5b81f",skin:"#f6cfa8",st:{},ai:{split:.75,short:.5}},{id:"mads",voice:"mads",name:"Mads",trait:"Daredevil. Never misses a shortcut",helmet:"#e8752c",skin:"#fbd9bd",st:{accel:.04,turn:.02,speed:-.022,weight:-.2},ai:{short:.85,split:.4,drift:1.2,hold:.7}},{id:"luna",voice:"dog",name:"Luna",trait:"Chaser. Sticks to your tail",helmet:"#5d5a5e",skin:"#3a3638",st:{accel:.06,turn:.02,speed:-.015,weight:-.25},ai:{tail:1,short:.35,split:.3}},{id:"robot",voice:"robot",name:"Robot",trait:"Precise. Drives the perfect line",helmet:"#9fb0c2",skin:"#c9d2dc",st:{speed:.008,accel:-.02,weight:.15},ai:{wob:0,short:.6,split:.2,dodge:1.4}},{id:"trex",voice:"rex",name:"T Rex",trait:"Bully. Shoves anyone alongside",helmet:"#2f9a4a",skin:"#5fa83e",st:{speed:.018,accel:-.07,turn:-.025,weight:.5},ai:{bully:1,short:.3,split:.3,hold:.6,dodge:.7}},{id:"chicken",voice:"hen",name:"Chicken",trait:"Panicker. Weaves all over the road",helmet:"#fff3d6",skin:"#fffaf0",st:{accel:.08,turn:.03,speed:-.006,weight:-.3},ai:{wob:2,short:.4,split:.5,hold:.35,dodge:1.6}},{id:"nick",voice:"nick",name:"Uncle Nick",trait:"Fire fighter. Calm, saves items for defence",helmet:"#d8262c",skin:"#eebf98",st:{speed:.01,accel:-.03,weight:.25},ai:{hold:2,block:.4,short:.4,split:.3,dodge:1.5}},{id:"patrick",voice:"patrick",name:"Uncle Patrick",trait:"Wild card. Nobody knows what\u2019s next",helmet:"#8a5cf0",skin:"#f0c8a4",st:{turn:.02,weight:.05},ai:{wild:1,wob:1.8,short:.7,split:.7,hold:.2,drift:1.35}},{id:"adam",voice:"adam",name:"Uncle Adam",trait:"Muscle. Hard to pass, harder to move",helmet:"#ff5f4a",skin:"#e2a878",st:{speed:.022,accel:-.08,turn:-.02,weight:.6},ai:{block:1,short:.2,split:.3,drift:.8}},{id:"bluejay",voice:"fish",name:"Blue Jay",trait:"Drifter. Slides through every bend",helmet:"#2f6df0",skin:"#2f6df0",st:{turn:.04,accel:.02,speed:-.01,weight:-.2},ai:{drift:1.7,short:.5,split:.5}},{id:"bear",voice:"bear",name:"Bear",trait:"Collector. Can\u2019t resist a coin",helmet:"#a8703c",skin:"#b67c45",st:{weight:.15,accel:-.01},ai:{coin:1,short:.25,split:.55,hold:1.4}}],Fa=(s,t)=>Object.fromEntries(["speed","accel","turn","weight"].map(e=>[e,s[e]+(t.st?.[e]??0)])),On=[{id:"chill",name:"Chill",note:"Gentle speed, easygoing rivals",speed:24,ai:.885,band:[.1,.02],ease:700},{id:"zippy",name:"Zippy",note:"The normal race",speed:30,ai:.94,band:[.13,.03],ease:480},{id:"wild",name:"Wild",note:"Very fast, rivals play to win",speed:35.5,ai:.975,band:[.08,.04],ease:800}],Zi=[{id:"off",name:"Off",note:"You do all the driving"},{id:"smart",name:"Helper",note:"Nudges you away from the edges"},{id:"little",name:"Little Driver",note:"Drives itself and keeps up. Steer if you like, any button uses items"}],gc=[15,12,10,8,7,6,5,4,3,2],$i={soda:{name:"Soda Can",note:"Shake, open, whoosh",w:[2,6,6]},soda3:{name:"Triple Soda",note:"Three small cans, three boosts",w:[0,2,5],uses:3},banana:{name:"Banana",note:"Hold it behind as a shield, let go to drop it, push up to throw",w:[8,3,0]},banana3:{name:"Banana Bunch",note:"Three to leave lying about",w:[4,2,0],uses:3},sling:{name:"Slingshot",note:"Three quick shots. Line them up",w:[3,5,2],uses:3},missile:{name:"Missile",note:"Hunts the kart in front. Hop over it to dodge",w:[0,6,4]},missile3:{name:"Triple Missile",note:"Three of them",w:[0,1,3],uses:3},snow:{name:"Snowball",note:"Bounces off the walls",w:[4,4,1]},bubble:{name:"Bubble",note:"Blocks one hit",w:[6,3,1]},boom:{name:"Boom Box",note:"Blasts everyone near you, missiles too",w:[3,3,1]},hen:{name:"Angry Hen",note:"Flies all the way to the leader",w:[0,.6,2]},roar:{name:"Yeti Roar",note:"Slows everyone in front",w:[0,.8,2.5]},comet:{name:"Comet Ride",note:"Unstoppable, drives itself",w:[0,0,3]}},xs=Object.keys($i);function Oa(s,t,e,n,i=!1){let r=s.track,a=t.path,o=t.loc.s,l=t.ai,c=i?{}:l.per,h=9+Math.max(0,t.v)*.42;if(a===r){let M=l.take;if(M&&r.delta(M.from,o)>M.z0*M.ds+4&&(l.take=null),!i)for(let R of r.branches){let T=r.delta(o,R.from);if(T>0&&T<45&&l.ask[R.id]!==t.lap){l.ask[R.id]=t.lap;let I=R.kind==="short"?(c.short??.4)*(t.item==="soda"||t.item==="soda3"?1.4:R.belt?.5:1):c.split??.4;l.take=s.rnd()<I?R:null}}}let[f,u]=s.ahead(t,h),d=M=>(M.path??r)===f,m=f.sample(f.line,u)+(i?0:(l.off*.55*(f.hw/r.hw)+Math.sin(s.time*(.5+(c.wob??1)*.22)+l.wob)*1.1*Math.min(f.hw/6,1))*(c.wob??1)*(c.wob===0?0:1)),y=34*(c.dodge??1),g=(M,R,T)=>{let I=f.delta(u-h,M.s);I>1&&I<y&&Math.abs(R-m)<T&&(m=R+(Math.abs(R)>1.5?-Math.sign(R):t.loc.lat>=R?1:-1)*T)};if(!i&&t.v>10)for(let M of s.karts){if(M===t||M.path!==a)continue;let R=M.prog-t.prog,T=M.loc.lat-t.loc.lat;c.bully&&Math.abs(R)<3.2&&Math.abs(T)<5&&M.safe<=0?m=M.loc.lat+Math.sign(T)*1.2:c.tail&&R>4&&R<24?m+=(M.loc.lat-m)*.75:c.block&&R<-3&&R>-13&&Math.abs(a.sample(a.k,o+14))<.012&&(m+=(M.loc.lat-m)*.7*c.block)}if(!i&&!t.item&&t.roll<=0){for(let M of r.rows)if(d(M)){let R=f.delta(u-h,M.s);if(R>4&&R<45){let T=M.boxes[t.id*7%M.boxes.length];T.off<=0&&(m=T.lat)}}}if(c.coin&&t.coins<10){let M=40;for(let R of r.coins)if(R.off<=0&&d(R)){let T=f.delta(u-h,R.s);T>3&&T<M&&(M=T,m=R.lat)}}if(f===r)for(let M of r.hazards){let R=r.delta(u-h,M.s);R>1&&R<y+6&&g(M,r.hazardLat(M,s.time+R/Math.max(12,t.v)),M.r+2.4)}for(let M of s.drops)d(M)&&g(M,M.lat,2.6);m=Wt(m,-f.hw+1.6,f.hw-1.6);let p=f.point(u,m,t._p??={}),v=Math.atan2(p.x-t.x,p.z-t.z),S=-gn(v-t.a);if(e.steer=Wt(S*3.2,-1,1),e.gas=1,e.brake=0,e.driftP=!1,e.itemP=!1,e.back=!1,e.fwd=!1,Math.abs(S)>.9&&t.v>14&&(e.gas=.4),i){e.drift=!1;return}let _=M=>{let[R,T]=s.ahead(t,M);return R.sample(R.k,T)},b=_(14),w=_(34),x=c.drift??1;if(t.drift)e.steer=Wt((S*3.4*1.32-t.drift*dr.hold)/dr.play,-1,1),e.drift=!(S*t.drift<-.13||Math.abs(b)<.006&&Math.abs(_(5))<.009);else{let M=Math.sign(b),R=Math.abs(b)>.0125/x&&b*w>0&&Math.abs(w)>.008/x&&t.v>s.cls.speed*.6&&!t.air&&Math.sign(S)===M&&Math.abs(t.loc.lat)<a.hw-1.5&&!t.also&&!t.done;R&&!e.drift?(e.driftP=!0,e.drift=!0):R||(e.drift=!1),e.drift&&(e.steer=M*Math.max(.4,Math.abs(e.steer)))}if(t.air&&!t.trick&&t.airT>.12&&((t.id+s.cls.speed)%3>.5||x>1)&&(e.driftP=!0),t.item&&!t.done&&t.roll<=0&&(l.use-=n,l.use<=0)){let M=(W,k,it)=>s.karts.some(X=>{let tt=X.prog-t.prog;return X!==t&&!X.done&&tt>W&&tt<k&&X.path===a&&Math.abs(X.loc.lat-t.loc.lat)<it}),R=M(5,45,3),T=M(-25,-3,9),I=Math.abs(b)<.008||t.rough||a.belt,D=s.shots.some(W=>(W.tgt===t||W.v>0)&&W.by!==t&&t.prog-W.prog>0&&t.prog-W.prog<40&&(W.tgt===t||W.path===a)),z=t.item,P=-6*(c.hold??1);({soda:I,soda3:I,banana:T||D,banana3:T,sling:M(4,38,2.2),snow:R,missile:t.rank>1,missile3:t.rank>1,hen:t.rank>2,bubble:D||l.use<P,boom:D||M(-9,9,9),roar:t.rank>2,comet:!0}[z]||c.wild&&s.rnd()<.02||l.use<P-4)&&(e.itemP=!0,e.fwd=!!c.wild&&s.rnd()<.5,l.use=(z==="sling"?.35:1.2+s.rnd()*2)*Math.min(1.3,c.hold??1))}}var Ji=1/60,yu=28,xc=1.25,_c=[{t:.7,boost:.75},{t:1.5,boost:1.3},{t:2.6,boost:2.1}],dr={hold:1,play:.86},pr=()=>({steer:0,gas:0,brake:0,drift:!1,driftP:!1,item:!1,itemP:!1,back:!1,fwd:!1}),wp=s=>s.z0*.8,mr=s=>()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},_s=class{constructor({def:t,cls:e,entries:n,seed:i=1,mode:r="race",laps:a,mirror:o=!1}){this.track=new Ua(t,o),this.cls=e,this.mode=r,this.laps=a??t.laps,this.rnd=mr(i),this.time=0,this.clock=-3.6,this.state="count",this.events=[],this.shots=[],this.drops=[],this.finishers=[],this.uid=1,this.countN=4,r==="trial"&&(this.track.boxes=[],this.track.rows=[]),this.karts=n.map((l,c)=>{let h=-7-c*3.3,f=(c%2?1:-1)*3.6,u=this.track.point(h,f),d={id:c,...l,stat:Fa(l.kart,l.driver),human:l.human??-1,assist:l.assist??"off",in:pr(),x:u.x,y:u.y,z:u.z,a:u.a,v:0,vy:0,kx:0,kz:0,loc:{i:this.track.I(Math.round(h/this.track.ds)),s:this.track.wrap(h),lat:f,a:u.a},path:this.track,ms:this.track.wrap(h),prog:h,st:0,air:!1,airT:0,trick:0,hop:0,drift:0,driftT:0,tier:0,lean:0,boost:0,boostMul:1,trail:!1,help:1,spin:0,safe:0,crest:0,bubble:0,slow:0,comet:0,draft:0,pad:0,coins:0,item:null,uses:0,roll:0,rank:c+1,lap:0,lapStart:0,lapTimes:[],done:!1,finish:0,revT:0,wrong:0,off:!1,wall:0,stuck:0,ai:{off:(this.rnd()-.5)*5,wob:this.rnd()*9,skill:e.ai*(1.012-.0065*this.rnd()*c),use:0,take:null,ask:{},per:l.driver.ai??{}}};return r==="trial"&&(d.item="soda3",d.uses=3),d}),this.rankKarts()}emit(t,e,n){this.events.push({type:t,k:e,...n})}step(t){let e=Ji;if(this.clock+=e,this.state==="count"){let n=Math.ceil(-this.clock);n!==this.countN&&n<=3&&n>=1&&(this.countN=n,this.emit("count",null,{n}));for(let i of this.karts)(i.human>=0?t[i.human]:null)?.gas>.3?i.revT+=e:i.revT=0;if(this.clock>=0){this.state="race",this.emit("go");for(let i of this.karts){let r=i.human>=0&&i.assist!=="little"?i.revT:.1+this.rnd()*.9;r>.03&&r<.85?(this.boost(i,1.1,1.32),this.emit("launch",i)):r>2.2&&(i.slow=1.4,this.emit("stall",i))}}return}this.time+=e;for(let n of this.track.hazards)n.lat=this.track.hazardLat(n,this.time);for(let n of this.karts)this.drive(n,n.human>=0&&!n.done?t[n.human]??pr():null,e);this.bump(),this.pickups(e),this.stepShots(e),this.rankKarts(),this.state==="race"&&this.isOver()&&(this.state="over",this.closeOut(),this.emit("over"))}isOver(){let t=this.karts.filter(n=>n.human>=0);return this.karts.every(n=>n.done)?!0:t.length&&t.every(n=>n.done)?this.time>Math.max(...t.map(n=>n.finish))+3:this.finishers.length>=1&&this.time>this.finishers[0].finish+(this.patience??75)}closeOut(){let t=this.time;for(let e of[...this.karts].filter(n=>!n.done).sort((n,i)=>n.rank-i.rank))t=Math.max(t+.4,this.time+(this.laps*this.track.length-e.prog)/(this.cls.speed*.95)),e.done=!0,e.finish=t,e.est=!0,this.finishers.push(e);this.finishers.forEach((e,n)=>e.rank=n+1)}boost(t,e,n=1.35){t.boost=Math.max(t.boost,e),t.boostMul=t.boost>e?Math.max(t.boostMul,n):n,t.spin<=0&&(t.v=Math.max(t.v,Math.min(t.v+5,this.cls.speed*t.stat.speed*1.12)))}hit(t,e,n="hit"){return t.safe>0||t.comet>0||t.done?!1:t.bubble>0?(t.bubble=0,t.safe=.6,this.emit("pop",t),!1):(t.spin=t.assist==="little"?.7:n==="stone"?.75:1,t.trail=!1,t.safe=2.6,t.drift=0,t.driftT=0,t.tier=0,t.boost=0,t.v*=.3,t.coins=Math.max(0,t.coins-2),e&&e!==t&&!e.done&&(e.coins=Math.min(10,e.coins+2),n!=="banana"&&!e.spin&&this.boost(e,.7,1.27)),this.emit("spin",t,{by:e,why:n}),!0)}drive(t,e,n){let i=this.track,r=t.in,a=this.cls.speed*t.stat.speed;e?Object.assign(r,e):Oa(this,t,r,n),t.comet>0?(Oa(this,t,r,n),r.gas=1):e&&t.assist!=="off"&&this.assist(t,r,n);for(let x of["spin","safe","slow","boost","pad","wall","bubble","comet","hop","crest"])t[x]>0&&(t[x]=Math.max(0,t[x]-n));t.roll>0&&(t.roll-=n,t.roll<=0&&this.giveItem(t));let o=t.boost>0||t.comet>0;t.off=!t.air&&Math.abs(t.loc.lat)>t.path.hw+.6&&!t.alsoOn,t.rough=t.path.rough&&!t.alsoOn&&!t.air;let l=a*(1+.006*t.coins);t.human<0||t.done?l*=t.ai.skill*t.ai.band:t.assist==="little"&&(l*=t.help),t.slow>0&&(l*=this.time<1.5?.15:.6),t.comet>0?l*=1.38:t.boost>0?l*=t.boostMul:t.off?l*=.58:t.path.belt&&!t.alsoOn&&!t.air?l*=t.assist==="little"?.85:t.path.belt:t.rough&&(l*=.96),t.done&&(l*=.7);let c=21*t.stat.accel*(o?3.4:1);if(t.spin>0)t.v*=Math.exp(-1.2*n);else if(t.air)t.v-=t.v*.05*n;else{if(r.gas>.05||o){let T=l*(o?1:.35+.65*r.gas);t.v<T&&(t.v=Math.min(T,t.v+c*(1.15-.85*Math.max(0,t.v/T))*n))}else t.v-=Math.sign(t.v)*Math.min(Math.abs(t.v),7*n);t.v>l&&(t.v-=(t.v-l)*(t.off?3.6:1.5)*n),r.brake>.1&&!o&&(t.v>.5?t.v-=34*r.brake*n:t.v=Math.max(-8,t.v-10*r.brake*n));let x=t.loc.i,M=t.path,R=(M.y[M.I(x+2)]-M.y[M.I(x-2)])/(4*M.ds);t.v-=7*R*Math.cos(t.a-t.loc.a)*n}let h=Math.abs(t.v)/this.cls.speed,f=t.spin>0?0:Wt(r.steer,-1,1);t.st+=Wt(f-t.st,-9.5*n,9.5*n);let u=t.st;if(r.driftP&&!t.spin&&(t.air?!t.trick&&t.airT>.02&&(t.trick=1,this.emit("trick",t)):!t.drift&&t.hop<=0&&(t.hop=.24,this.emit("hop",t))),r.drift&&!t.drift&&!t.air&&t.hop<=.06&&Math.abs(u)>.25&&t.v>this.cls.speed*.42&&!t.spin&&!t.off&&(t.drift=Math.sign(u),t.driftT=0,t.slide=1,t.tier=0,this.emit("drift",t)),t.drift){t.air||(t.driftT+=n*(.7+.6*Math.max(0,u*t.drift)));let x=_c.filter(M=>t.driftT>=M.t).length;if(x>t.tier&&(t.tier=x,this.emit("tier",t,{tier:x})),!r.drift||t.v<this.cls.speed*.3||t.off&&t.boost<=0){if(t.tier&&!t.off){let M=t.driftT-_c[t.tier-1].t<.24;this.boost(t,_c[t.tier-1].boost*(M?1.35:1),M?1.36:1.3),this.emit("mini",t,{tier:t.tier,perfect:M})}t.drift=0,t.tier=0,t.driftT=0}}let d;t.drift?d=t.drift*dr.hold+u*dr.play:(d=u*he(2.3,1.3,Wt(h,0,1))*Wt(h*5,0,1),!t.air&&!o&&h>.8&&Math.abs(u)>.75&&(t.v-=2.4*n)),d*=t.stat.turn*Math.sqrt(this.cls.speed/30)*(t.air?.5:1),t.a=gn(t.a-d*n*(t.v<0?-1:1)),t.lean+=((t.drift?t.drift*.5+u*.16:u*.1*Math.min(1,h))-t.lean)*Math.min(1,9*n);let m=t.x,y=t.z;t.slide=(t.slide??0)*Math.exp(-3.5*n);let g=t.drift&&!t.air?t.drift*t.slide*3.2:0;t.x+=(Math.sin(t.a)*t.v+Math.cos(t.a)*g+t.kx)*n,t.z+=(Math.cos(t.a)*t.v-Math.sin(t.a)*g+t.kz)*n;let p=Math.exp(-4.5*n);t.kx*=p,t.kz*=p,t.path.locate(t.x,t.z,t.loc.i,t.loc),this.roads(t);let v=t.path,S=v.limit-1.1;if(Math.abs(t.loc.lat)>S&&!t.also){let x=Math.sign(t.loc.lat),M=v.point(t.loc.s,x*S),R=gn(t.a-t.loc.a),T=Math.max(0,-Math.sin(R)*x*Math.sign(t.v||1));if(t.x=M.x,t.z=M.z,t.loc.lat=x*S,T>.05){t.wall<=0&&Math.abs(t.v)>6&&this.emit("wall",t,{f:T}),t.wall=.4,t.v*=1-Math.min(.5,T*.7)*(t.assist==="off"?1:.4),Math.abs(R)<1.7&&(t.a=gn(t.a-R*Math.min(1,7*n)));let I=5*T*x;t.kx+=Math.cos(t.loc.a)*I,t.kz-=Math.sin(t.loc.a)*I,t.drift=0,t.driftT=0,t.tier=0}}let _=i.lapS(t.path,t.loc.s);t.prog+=i.delta(t.ms,_),t.ms=_;let b=v.height(t.loc.s,t.loc.lat);if(t.air)t.airT+=n,t.vy-=yu*n,t.y+=t.vy*n,t.y<=b&&(t.y=b,t.vy=0,t.air=!1,this.emit("land",t,{t:t.airT}),(t.trick||t.assist==="little"&&t.airT>.3)&&(this.boost(t,.9,1.3),this.emit("trickBoost",t)),t.trick=0);else{let x=t.y+t.vy*n,M=t.v>this.cls.speed*.7&&!t.drift&&!t.spin?v.crest(t.loc.s):0;M>.02&&t.v*t.v*M>yu*1.12&&t.crest<=0?(t.crest=.9,t.air=!0,t.airT=0,t.trick=0,t.vy=Math.max(3.4,t.v*((v.sample(v.y,t.loc.s+1)-v.sample(v.y,t.loc.s-1))/2)+3),t.y=b+.02,this.emit("jump",t,{crest:!0})):x-b>.35&&(t.v>8||t.y-b>1.2)?(t.air=!0,t.airT=0,t.trick=0,t.vy=t.v>8?Wt(t.vy,3,11):0,t.y+=t.vy*n,this.emit("jump",t)):(t.vy=he(t.vy,(b-t.y)/n,.5),t.vy=Wt(t.vy,-14,14),t.swap&&Math.abs(t.y-b)>.3&&(t.dy=t.y-b),t.dy=(t.dy??0)*.86,t.y=b+t.dy),t.swap=!1}if(!t.air)for(let x of i.pads)t.pad<=0&&x.path===t.path&&Math.abs(v.delta(x.s,t.loc.s))<3.2&&Math.abs(t.loc.lat-x.lat)<2.6&&(t.pad=.8,this.boost(t,1,1.38),this.emit("pad",t));for(let x of i.hazards)t.path===i&&Math.abs(i.delta(x.s,t.loc.s))<x.r+.7&&Math.abs(t.loc.lat-x.lat)<x.r+.9&&t.y-b<2.5&&this.hit(t,null,x.kind);if(t.v>this.cls.speed*.6&&!t.drift&&!t.done){let x=this.karts.some(M=>{if(M===t)return!1;let R=M.prog-t.prog;return R>2.5&&R<14&&M.path===t.path&&Math.abs(M.loc.lat-t.loc.lat)<2});t.draft=x?t.draft+n:Math.max(0,t.draft-2*n),t.draft>1.2&&(t.draft=0,this.boost(t,1,1.25),this.emit("slip",t))}else t.draft=0;r.itemP&&!t.done?t.human>=0&&t.assist!=="little"&&r.item&&t.item?.startsWith("banana")&&!t.spin?t.trail=!0:this.useItem(t,r.back,r.fwd):t.trail&&(!r.item||!t.item||t.spin>0)&&(t.trail=!1,t.item&&!t.spin&&this.useItem(t,r.back,r.fwd)),t.wrong=Math.cos(t.a-t.loc.a)<-.3&&t.v>3?t.wrong+n:0;let w=Math.floor(t.prog/i.length)+1;w>t.lap&&!t.done&&(t.lap>0&&t.lapTimes.push(this.time-t.lapStart),t.lap=w,t.lapStart=this.time,w>this.laps?(t.done=!0,t.lap=this.laps,t.finish=this.time,t.item=null,this.finishers.push(t),this.emit("finish",t,{rank:this.finishers.length})):w>1&&this.emit("lap",t,{lap:w}))}assist(t,e,n){let i=this.track,r=t.assist==="little",a=t.ai;if(r)for(let c of i.branches){let h=i.delta(t.ms,c.from);t.path===i&&h<26&&h>-c.z0*c.ds*.45&&Math.abs(e.steer)>.3&&(a.take=Math.sign(e.steer)===c.side?c:a.take===c?null:a.take)}let o=t._auto??(t._auto=pr());Oa(this,t,o,n,!0);let l=(c,h)=>{let f=t.path,u=t.loc.lat-Math.sin(gn(t.a-t.loc.a))*Math.max(0,t.v)*.7-f.sample(f.k,t.loc.s+10)*45;return Wt((Math.abs(u)-f.hw*c)/(f.hw*h),0,1)};if(r){let c=Math.abs(e.steer)>.2?Math.max(l(.3,.45),Wt((Math.abs(t.loc.lat)-t.path.hw*.6)/2,0,1)):1;e.steer=he(e.steer*.6+o.steer*.4,o.steer,c),e.gas=1,e.brake=0,e.drift=!1}else{let c=t.also?0:l(.75,.5)*.8;e.steer=he(e.steer,o.steer,c)}}bump(){let t=this.karts;for(let e=0;e<t.length;e++)for(let n=e+1;n<t.length;n++){let i=t[e],r=t[n],a=r.x-i.x,o=r.z-i.z,l=a*a+o*o;if(l>4*xc*xc||Math.abs(i.y-r.y)>2||l<1e-6)continue;let c=Math.sqrt(l),h=a/c,f=o/c,u=i.stat.weight,d=r.stat.weight,m=d/(u+d),y=1-m,g=2*xc-c;i.x-=h*g*m,i.z-=f*g*m,r.x+=h*g*y,r.z+=f*g*y;let p=(Math.sin(i.a)*i.v-Math.sin(r.a)*r.v)*h+(Math.cos(i.a)*i.v-Math.cos(r.a)*r.v)*f,v=Wt(p,0,12)*.55+1.5;i.kx-=h*v*m,i.kz-=f*v*m,r.kx+=h*v*y,r.kz+=f*v*y,p>2.5&&this.emit("bump",i,{o:r}),i.comet>0?this.hit(r,i,"comet"):r.comet>0&&this.hit(i,r,"comet")}}pickups(t){let e=this.track;for(let n of e.boxes)if(n.off>0)n.off-=t;else for(let i of this.karts){let r=i.x-n.x,a=i.z-n.z;if(!(r*r+a*a>5.5||Math.abs(i.y-n.y)>3)){n.off=2.2,this.emit("box",i,{x:n.x,y:n.y,z:n.z}),!i.item&&i.roll<=0&&!i.done&&(i.roll=i.human>=0?1.1:.6);break}}for(let n of e.coins)if(n.off>0)n.off-=t;else for(let i of this.karts){let r=i.x-n.x,a=i.z-n.z;if(!(r*r+a*a>(i.assist==="little"?9:3.6)||Math.abs(i.y-n.y)>3)){n.off=9,i.coins<10&&i.coins++,this.emit("coin",i);break}}}giveItem(t){t.roll=0;let e=this.karts.length,n=e>1?(t.rank-1)/(e-1):.5,i=xs.map(o=>{let l=$i[o].w;return n<.5?he(l[0],l[1],n*2):he(l[1],l[2],n*2-1)}),r=this.rnd()*i.reduce((o,l)=>o+l,0),a=0;for(;(r-=i[a])>0;)a++;t.item=xs[a],t.uses=$i[t.item].uses??1,t.ai.use=(.8+this.rnd()*3)*(t.ai.per.hold??1),this.emit("item",t,{item:t.item})}roads(t){let e=this.track,n=e.beside(t.path,t.loc.i,t.x,t.z,t._o??={});if(t.also=t.alsoOn=!1,!n)return;let i=n===e&&(t.loc.s<1||t.loc.s>t.path.length-1);if(!i&&Math.abs(t._o.lat)>n.limit-1.1)return;let r=Math.abs(t.loc.lat)/t.path.hw,a=Math.abs(t._o.lat)/n.hw;if(t.also=!0,t.alsoOn=Math.abs(t._o.lat)<n.hw+.6,i||a<r-.08){let o=t.loc;t.path=n,t.swap=!0,t.loc=t._o,t._o=o,t.alsoOn=Math.abs(o.lat)<e.hw,n!==e&&!t.onSide&&(t.onSide=!0,this.emit("side",t,{kind:n.kind}))}t.path===e&&t.onSide&&t.loc.i&&Math.abs(e.delta(t.ms,t.loc.s))<60&&(t.onSide=!1)}ahead(t,e){let n=this.track,i=t.path,r=t.loc.s,a=t.ai.take;if(i===n){if(a){let o=n.delta(a.from,r+e);if(o>0&&n.delta(a.from,r)<a.z0*a.ds+4)return[a,Math.min(o,a.length)]}return[n,r+e]}return t.loc.i<wp(i)&&a!==i?[n,n.lapS(i,r)+e]:r+e>i.length?[n,i.to+r+e-i.length]:[i,r+e]}drop(t,e){let[n,i]=e?this.ahead(t,26):[t.path,t.loc.s-3.4],r=Wt(t.loc.lat,1-n.hw,n.hw-1),a=n.point(n.wrap(i),r);this.drops.push({id:this.uid++,by:t,path:n,s:n.wrap(i),lat:r,x:a.x,y:a.y,z:a.z,life:60,arm:.5,fly:e?.55:0,sx:t.x,sy:t.y+1.4,sz:t.z}),this.drops.length>24&&this.drops.shift()}useItem(t,e,n){let i=t.item;if(!i||t.spin>0||t.comet>0)return;--t.uses<=0&&(t.item=null),this.emit("use",t,{item:i});let r=l=>this.shots.push({id:this.uid++,by:t,life:6,path:t.path,s:t.loc.s,ms:t.ms,prog:t.prog,lat:t.loc.lat,vl:0,x:t.x,y:t.y,z:t.z,...l}),a=-Math.sin(gn(t.a-t.loc.a)),o=this.karts.filter(l=>l!==t&&!l.done);switch(i){case"soda":this.boost(t,1.5,1.45);break;case"soda3":this.boost(t,.95,1.4);break;case"banana":case"banana3":this.drop(t,n);break;case"sling":r({kind:"stone",v:e?-34:Math.max(t.v,10)+40,vl:e?0:a*(t.v+40),life:1.6,mark:o.filter(l=>{let c=l.prog-t.prog;return l.path===t.path&&(e?c<-3&&c>-45:c>3&&c<50)&&Math.abs(l.loc.lat-t.loc.lat-(e?0:a*c))<3.2}).sort((l,c)=>Math.abs(l.prog-t.prog)-Math.abs(c.prog-t.prog))[0]});break;case"snow":r({kind:"snow",v:e?-18:Math.max(t.v,10)+24,vl:e?0:a*(t.v+24)});break;case"missile":case"missile3":r({kind:"missile",v:this.cls.speed*1.85,tgt:o.filter(l=>l.rank<t.rank).sort((l,c)=>c.rank-l.rank)[0],life:9});break;case"hen":r({kind:"hen",v:this.cls.speed*2.3,tgt:o.sort((l,c)=>l.rank-c.rank)[0],life:22});break;case"bubble":t.bubble=10,this.boost(t,.5,1.25);break;case"boom":this.boost(t,.7,1.28);for(let l of o)Math.hypot(l.x-t.x,l.z-t.z)<13&&Math.abs(l.y-t.y)<5&&this.hit(l,t,"boom");for(let l of this.shots)l.by!==t&&Math.hypot(l.x-t.x,l.z-t.z)<16&&(l.life=0);for(let l of this.drops)Math.hypot(l.x-t.x,l.z-t.z)<13&&(l.life=0);break;case"comet":t.comet=3.4,t.safe=3.9,t.spin=0;break;case"roar":for(let l of o)l.rank<t.rank&&(l.bubble>0?(l.bubble=0,this.emit("pop",l)):l.comet||(l.slow=l.assist==="little"?.8:2,l.drift=0,l.driftT=0,this.emit("roared",l)));break}}roll(t,e){let n=this.track,i=t.tgt&&t.tgt.path!==n?t.tgt.path:null;if(t.path===n){let a=t.s;if(t.s+=e,i){let o=n.delta(i.from,t.s);o>=0&&n.delta(i.from,a)<0&&(t.path=i,t.s=o,t.lat=0)}t.s=t.path.wrap(t.s)}else if(t.s+=e,t.s>t.path.length){let a=t.path;t.path=n,t.s=n.wrap(a.to+t.s-a.length),t.lat+=a.sideOut*(n.hw-a.hw-.4)}else if(t.s<0){let a=t.path;t.path=n,t.s=n.wrap(a.from+t.s),t.lat+=a.side*(n.hw-a.hw-.4)}let r=n.lapS(t.path,t.s);t.prog+=n.delta(t.ms,r),t.ms=r}stepShots(t){for(let e of this.shots){e.life-=t,e.age=(e.age??0)+t;let n=e.kind==="hen"?e.tgt:null;if(e.dive&&n.done){e.life=0;continue}if(n&&!n.done&&(e.dive||e.age>.4&&n.prog-e.prog<34&&Math.hypot(n.x-e.x,n.z-e.z)<60)){e.dive=!0;let o=n.x-e.x,l=n.z-e.z,c=Math.hypot(o,l)||1,h=Math.min(c,e.v*t);if(e.x+=o/c*h,e.z+=l/c*h,e.y+=(n.y-e.y)*Math.min(1,6*t),e.up=(e.up??0)*Math.exp(-4*t),e.a=Math.atan2(o,l),e.prog=n.prog-c,c<2.4){this.hit(n,e.by,"hen");for(let f of this.karts)f!==n&&f!==e.by&&Math.hypot(f.x-n.x,f.z-n.z)<7&&this.hit(f,e.by,"hen");e.life=0,this.emit("burst",n,{kind:"hen"})}continue}this.roll(e,e.v*t);let i=e.path;if(!e.tgt&&e.kind!=="missile"){e.mark&&e.mark.path===i&&(e.lat+=Wt(e.mark.loc.lat-e.lat,-7*t,7*t)),e.lat+=e.vl*t;let o=i.limit-1;Math.abs(e.lat)>o&&(e.lat=Wt(e.lat,-o,o),e.vl*=-.8,e.bounce=(e.bounce??0)+1,(e.kind==="stone"||e.bounce>4)&&(e.life=0))}else if(e.tgt&&!e.tgt.done){let o=e.tgt.prog-e.prog;e.lat+=Wt((o<30&&e.tgt.path===i?e.tgt.loc.lat:i.sample(i.line,e.s))-e.lat,-12*t,12*t),o<-8&&(e.life=0)}else e.lat+=Wt(i.sample(i.line,e.s)-e.lat,-8*t,8*t),e.life=Math.min(e.life,3);let r=i.point(e.s,e.lat);e.x=r.x,e.y=r.y,e.z=r.z,e.a=r.a;let a=e.kind==="hen"&&(!e.tgt||e.tgt.prog-e.prog>26);if(e.up=(e.up??0)+((a?4.5:0)-(e.up??0))*Math.min(1,5*t),!a)for(let o of this.karts){if(e.miss===o||o===e.by&&e.age<(e.kind==="missile"?.8:3)||e.kind==="hen"&&o!==e.tgt)continue;let l=o.x-e.x,c=o.z-e.z;if(l*l+c*c<5.6&&Math.abs(o.y-e.y)<2.4){if(o.trail&&Math.sin(o.a)*l+Math.cos(o.a)*c>0){o.trail=!1,--o.uses<=0&&(o.item=null),o.safe=Math.max(o.safe,.5),e.life=0,this.emit("block",o);break}if(o.hop>0&&o.human>=0&&e.kind!=="hen"){e.life>.25&&(e.life=.25,this.boost(o,.6,1.28),this.emit("dodge",o)),e.miss=o;continue}if(this.hit(o,e.by,e.kind),e.kind==="hen")for(let h of this.karts)h!==o&&h!==e.by&&Math.hypot(h.x-o.x,h.z-o.z)<7&&this.hit(h,e.by,"hen");e.life=0,this.emit("burst",o,{kind:e.kind});break}}if(e.life>0&&e.kind!=="hen"){for(let o of this.drops)if(o.fly<=0&&Math.hypot(o.x-e.x,o.z-e.z)<2&&Math.abs(o.y-e.y)<2){o.life=0,e.life=0;break}}}this.shots=this.shots.filter(e=>e.life>0);for(let e of this.drops){if(e.life-=t,e.arm-=t,e.fly>0){e.fly-=t;continue}for(let n of this.karts)if(!(n===e.by&&e.arm>0)&&!n.air&&!(n.hop>0&&n.human>=0)&&Math.hypot(e.x-n.x,e.z-n.z)<1.75&&Math.abs(e.y-n.y)<2){this.hit(n,e.by,"banana"),e.life=0;break}}this.drops=this.drops.filter(e=>e.life>0)}rankKarts(){let t=[...this.karts].sort((a,o)=>a.done&&o.done?a.finish-o.finish:a.done?-1:o.done?1:o.prog-a.prog);t.forEach((a,o)=>a.rank=o+1),this.order=t;let e=this.karts.filter(a=>a.human>=0&&!a.done),n=e.length?Math.max(...e.map(a=>a.prog)):null;for(let a of this.karts)a.ai.band=n===null?1:1+Wt((n-a.prog)/this.cls.ease,-this.cls.band[0],this.cls.band[1]);let i=t.filter(a=>a.assist!=="little"&&!a.done),r=i[Math.min(2,i.length-1)];for(let a of this.karts)a.assist==="little"&&(a.help=r?Wt(1.05+(r.prog-a.prog)/110,.93,1.24):1)}};var dn=[{id:"yeti",name:"Yeti Peak",place:"Whistler",blurb:"Climb the switchbacks, then hang on for the drop.",theme:"snow",music:0,hw:9,laps:2,stars:1,points:[[0,0,11.7],[-1.9,21.9,11.8],[-3.4,43.9,11.9],[-4.1,65.9,12.1],[-3.7,87.9,12.3],[-1.1,109.8,12.8],[6.9,130.1,13.5],[21.1,146.8,14.6],[36.6,162.5,15.9],[44.7,182.3,17.5],[34.8,201.6,19.3],[19.8,217.8,21.3],[7.2,235.7,23.3],[6.6,257.3,25.4],[13.9,278,27.6],[24.9,297,29.8],[38.7,314.1,31.9],[56,327.7,33.9],[75.7,337.4,35.7],[96.8,343.7,37.4],[118.7,345.7,38.8],[139.8,340,39.9],[158.6,328.7,40.6],[174.7,313.7,40.9],[185,294.5,40.8],[178.2,274,40.3],[165.1,256.3,39.5],[153.1,237.9,38.2],[151.7,216.5,36.8],[160.8,196.6,35],[174.3,179.2,33.2],[192,166.3,31.2],[213.6,163.5,29.4],[235,168.2,27.8],[255.3,176.7,26.6],[274,188.2,25.8],[288,205.1,25.6],[299.7,223.8,25.6],[312.7,241.5,25.8],[331.8,251.3,25.8],[353.7,250,25.4],[374.6,243.3,24.6],[393.3,231.9,23.3],[405.6,213.9,21.5],[410.7,192.6,19.4],[411.6,170.6,17],[408.3,148.9,14.7],[396.8,130.7,12.6],[377.5,120.1,10.9],[357.3,111.5,9.8],[338.7,99.8,9.3],[331,79.7,9.5],[332.5,57.8,10.3],[334.6,35.9,11.5],[329.8,14.6,13],[316.2,-2.7,14.6],[300.1,-17.7,16.1],[282.1,-30.2,17.3],[261.9,-38.9,18.2],[240.5,-36.5,18.5],[222.5,-23.9,18.3],[205.8,-9.5,17.6],[187.6,2.7,16.5],[165.9,5.4,15],[144.4,1.2,13.3],[124.4,-8,11.6],[108.3,-22.7,10.1],[101.8,-43.5,9],[99.7,-65.4,8.3],[96.5,-87.2,8],[83.9,-104.5,8.1],[63.6,-112.5,8.4],[41.7,-114.3,9],[21.6,-106.3,9.6],[11.2,-87.2,10.2],[6.5,-65.7,10.8],[3.8,-43.9,11.2],[1.8,-21.9,11.5]],waves:[{t:.028,len:30,n:3,h:1.5},{t:.4058,len:30,n:3,h:1.5}],ramps:[{t:.2192,len:13,h:2.5},{t:.709,len:13,h:2.7}],pads:[{t:.2052,lat:0},{t:.695,lat:0},{t:.1749,lat:3.6},{t:.1749,lat:-3.6},{t:.674,lat:3.6},{t:.674,lat:-3.6}],boxes:[.1329,.2799,.5177,.7766,.9539],coins:[{t:.0969,lat:5,n:6},{t:.1556,lat:-5,n:6},{t:.2929,lat:-5,n:6},{t:.4889,lat:-5,n:6},{t:.6,lat:-5,n:6},{t:.7478,lat:-5,n:6},{t:.8222,lat:5,n:6},{t:.9333,lat:-5,n:6}],branches:[{kind:"split",hw:6,rough:!1,points:[[414.4,176.1,17.7],[413.4,149.8,17.5],[410.9,128.2,17.2],[406.7,110.4,16.8],[400.8,95.2,16.3],[393.1,81.7,15.9],[383.6,68.9,15.4],[372.2,55.7,14.9],[358.8,41.2,14.6],[343.4,24.3,14.2],[325.9,4.1,14]],ramps:[{t:.499,len:12,h:2.3}],pads:[{t:.45,lat:0},{t:.78,lat:.2}],boxes:[.72]},{kind:"short",hw:4.5,rough:!0,points:[[259.7,-43.3,18.8],[241,-45.6,18.1],[222.1,-49.4,17.1],[203.2,-54.4,16],[184.3,-60.5,14.6],[165.5,-67.3,13.3],[146.8,-74.6,11.9],[128.3,-82.3,10.6],[110.1,-90,9.4],[92.1,-97.7,8.4],[74.6,-105,7.7]],coins:[{t:.439,lat:0,n:4}],pads:[{t:.224,lat:.9},{t:.714,lat:0}]},{kind:"short",hw:4.5,rough:!0,points:[[180,287.8,40],[178.6,261.8,38.6],[189,239.2,36.6],[207.8,221.4,34.2],[231.6,210.1,31.6],[257,206.9,29.3],[280.8,213.4,27.2],[299.6,231.2,25.8]],coins:[{t:.445,lat:0,n:4}],pads:[{t:.256,lat:1.8},{t:.7,lat:1.8}]},{kind:"split",hw:6,rough:!1,points:[[-6.7,73.9,12.5],[-7.3,100.8,13.4],[-8.9,123.9,14.6],[-11,143.8,16.1],[-13,161.4,17.8],[-14.6,177.5,19.6],[-15.1,192.9,21.4],[-14.1,208.4,23.2],[-11.1,224.6,24.9],[-5.5,242.6,26.4],[3.2,263,27.6],[15.4,286.6,28.5]],ramps:[{t:.364,len:12,h:2.3}],boxes:[.629],pads:[{t:.7,lat:-3.3}]}],hazards:[{kind:"yeti",t:.1959,amp:7,speed:.57,r:2},{kind:"yeti",t:.3801,amp:-7,speed:.65,r:2}]},{id:"surf",name:"Surf Town",place:"San Diego",blurb:"Three big hills and a run of rollers beside the ocean.",theme:"beach",music:1,hw:8.5,laps:2,stars:2,points:[[0,0,5],[-1.4,21.9,4.9],[-.4,43.9,5],[1.6,65.8,5],[2.6,87.8,5.2],[-.1,109.6,5.5],[-11.2,128.3,6.1],[-27.8,142.8,6.9],[-44.2,157.4,7.9],[-47.8,178,9.3],[-34.4,195.2,10.8],[-18.6,210.6,12.6],[-6.4,228.6,14.4],[-12.2,248.8,16.2],[-28.5,263.6,18],[-45.4,277.7,19.6],[-58.6,295,21.1],[-58.7,316.8,22.3],[-51.8,337.7,23.1],[-41.4,357,23.5],[-27.4,373.9,23.4],[-8.8,385.4,22.8],[12.5,390.7,21.6],[34.5,391.9,20],[56.3,389.4,18],[76.5,381,15.8],[92.6,366.2,13.6],[105.1,348.1,11.4],[113.3,327.8,9.5],[112.4,306.3,7.9],[98.9,288.9,6.7],[83.1,273.7,5.9],[69,256.8,5.4],[67.6,235.9,5.1],[81,218.6,5],[96.9,203.4,5.1],[111.1,186.6,5.4],[112.3,165.7,5.9],[98.9,148.3,6.7],[83.1,133,7.7],[68.8,116.3,9],[67.3,95.3,10.5],[78.4,76.4,12.2],[93.7,60.6,14],[111.9,48.4,15.8],[133.1,43.2,17.5],[155,45.1,18.9],[176.1,51.4,20],[195.5,61.6,20.8],[208.9,78.7,21.2],[214.6,99.9,21.1],[219.7,121.3,20.6],[230.5,140.2,19.6],[248,153.4,18.2],[267.6,163.3,16.4],[288.6,169.8,14.4],[310.4,169.6,12.4],[329.7,159.3,10.4],[345.7,144.2,8.7],[358.5,126.4,7.3],[364.6,105.5,6.2],[354.3,86.8,5.5],[337.6,72.4,5.2],[320.8,58.2,5.3],[307.2,41.1,5.8],[307.4,19.7,6.8],[317.7,.4,8],[329.8,-18.1,9.4],[339.2,-37.9,11],[336.5,-59.1,12.5],[324.4,-77.4,13.9],[309,-93.1,15.1],[291.2,-106.1,15.7],[271.1,-114.6,15.9],[250,-109.9,15.4],[231.8,-97.6,14.4],[214.2,-84.4,13.1],[194.3,-75.4,11.5],[174,-82.1,9.8],[158.4,-97.5,8.3],[143.3,-113.6,7.1],[124.7,-125,6.1],[103.3,-130.2,5.5],[81.5,-132.9,5.1],[59.6,-131.7,5],[39.4,-123.5,4.9],[25.7,-106.5,4.9],[17.4,-86.2,5],[11.5,-65,5],[7,-43.5,5],[3.3,-21.8,5]],waves:[{t:.024,len:30,n:3,h:1.7},{t:.4564,len:30,n:3,h:1.7},{t:.8627,len:30,n:3,h:1.7}],ramps:[{t:.2442,len:13,h:2.5},{t:.5845,len:13,h:2.7}],pads:[{t:.2322,lat:0},{t:.5724,lat:0},{t:.4223,lat:3.6},{t:.4223,lat:-3.6},{t:.7706,lat:3.6},{t:.7706,lat:-3.6}],boxes:[.1141,.3343,.5144,.7286,.9207],coins:[{t:.0805,lat:-5,n:6},{t:.1691,lat:-5,n:6},{t:.2802,lat:-5,n:6},{t:.3778,lat:4,n:6},{t:.5249,lat:5,n:6},{t:.645,lat:-5,n:6},{t:.7111,lat:5,n:6},{t:.8222,lat:4,n:6},{t:.9333,lat:-5,n:6}],branches:[{kind:"split",hw:6,rough:!1,points:[[355,128.4,7.4],[368.6,103.2,7.8],[378.4,80.5,8.3],[384.3,60,9],[386.6,40.9,9.8],[385.2,22.6,10.6],[380.4,4.7,11.4],[372.1,-13.6,12.2],[360.5,-32.9,12.9],[345.7,-53.7,13.4],[327.8,-76.6,13.8]],ramps:[{t:.513,len:12,h:2.3}],pads:[{t:.469,lat:0},{t:.246,lat:-2.9}],boxes:[.272]},{kind:"short",hw:4.5,rough:!0,points:[[113.7,160.2,6.6],[105,124.6,8.3],[117.3,95.9,10.7],[142.9,77.4,13.6],[174,72.2,16.4],[202.8,83.7,18.9],[221.5,115,20.6]],coins:[{t:.37,lat:0,n:4}],pads:[{t:.2,lat:1.8},{t:.6,lat:1.8}]},{kind:"short",hw:4.5,rough:!0,points:[[-48.2,337,23],[-30.4,355.8,21.3],[-4.3,360,18.9],[24.9,352.4,16],[52.2,336.3,13],[72.5,314.5,10.1],[80.5,290.3,7.7],[71.3,266.7,6]],coins:[{t:.49,lat:0,n:4}],pads:[{t:.255,lat:-1.8},{t:.786,lat:-1.8}]},{kind:"split",hw:6,rough:!1,points:[[274.4,-116.2,16.2],[247.2,-123.2,15.6],[222.8,-131,14.8],[201,-138.9,13.9],[181.1,-146.4,12.8],[162.7,-152.9,11.6],[145.4,-157.8,10.4],[128.7,-160.5,9.2],[112.1,-160.3,8.1],[95.3,-156.8,7],[77.6,-149.2,6],[58.7,-137,5.2],[38.1,-119.7,4.6]],ramps:[{t:.195,len:12,h:2.3}],boxes:[.423],pads:[{t:.766,lat:-3.3}]}],hazards:[{kind:"crab",t:.1581,amp:6.5,speed:.88,r:1.6},{kind:"crab",t:.6345,amp:-6.5,speed:1,r:1.6},{kind:"crab",t:.7886,amp:6.5,speed:1.12,r:1.6},{kind:"crab",t:.9587,amp:-6.5,speed:.88,r:1.6}]},{id:"jungle",name:"Tangle Temple",place:"Deep jungle",blurb:"One long knot of road, over and under three bridges.",theme:"jungle",music:2,hw:8.5,laps:2,stars:2,points:[[86.2,12.8,24.8],[83.8,34.7,23.6],[78.6,56,21.7],[67.9,75.3,19.8],[52.4,90.9,18],[35.4,104.9,16.1],[21.9,122.2,14.2],[15.4,143.2,12.5],[9.9,164.6,11.4],[-1.1,183.5,10.4],[-20.2,193.5,9.7],[-42.1,192.1,9.2],[-62.7,184.5,9.1],[-83.3,176.9,9.3],[-103.6,183.4,10],[-121.3,196.5,11.1],[-141.6,204.6,12.5],[-161.2,197.1,14.3],[-166.8,176.2,16.3],[-162,154.8,18.6],[-167,134.4,20.8],[-180.5,117.2,22.8],[-182.1,95.7,24.5],[-170.6,77.1,25.8],[-155.5,61,26.5],[-140,45.3,26.7],[-123.1,31.3,26.4],[-104.2,19.8,25.7],[-84.5,9.9,24.8],[-64.4,1,23.5],[-43.3,-5.2,21.7],[-21.3,-5.6,19.8],[0,0,18],[20.6,7.8,16.1],[42.4,10.8,14.2],[63.8,6,12.5],[85,.1,11.4],[106.9,.1,10.4],[125.2,11.6,9.7],[134.9,31.2,9.2],[138.7,52.9,9.1],[142.3,74.5,9.3],[158,88.9,10],[178.2,97.7,11],[195.4,111.1,12.5],[198.9,131.9,14.3],[183.7,147.2,16.3],[162.7,153.7,18.5],[147.5,168.2,20.8],[139.3,188.5,22.8],[121.6,200.7,24.5],[99.7,200.1,25.8],[78.2,195.1,26.5],[56.9,189.5,26.7],[36.2,181.9,26.4],[16.9,171.3,25.7],[-1.5,159.2,24.8],[-19.4,146.2,23.6],[-35.2,131,21.7],[-46.6,112.2,19.9],[-52.4,91,18],[-56,69.2,16.1],[-64.3,48.9,14.2],[-79.2,32.7,12.5],[-94.9,17.2,11.4],[-105.8,-1.7,10.4],[-105,-23.2,9.7],[-93,-41.5,9.2],[-76,-55.6,9.1],[-59.1,-69.6,9.3],[-54.5,-90.4,10],[-57,-112.3,11],[-53.9,-133.9,12.5],[-37.6,-147.3,14.3],[-16.8,-141.7,16.3],[-.6,-126.8,18.6],[19.6,-120.9,20.8],[41.3,-124,22.8],[60.6,-114.6,24.5],[71,-95.4,25.8],[77.4,-74.2,26.5],[83.2,-53,26.7],[86.9,-31.3,26.4],[87.4,-9.2,25.7]],waves:[{t:.3642,len:30,n:3,h:1.7},{t:.6959,len:30,n:3,h:1.7}],ramps:[{t:.0369,len:13,h:2.5},{t:.323,len:13,h:2.7},{t:.6568,len:13,h:2.5}],pads:[{t:.0238,lat:0},{t:.31,lat:0},{t:.6438,lat:0},{t:.1713,lat:3.6},{t:.1713,lat:-3.6},{t:.5073,lat:3.6},{t:.5073,lat:-3.6}],boxes:[.0845,.2948,.4704,.6265,.8064],coins:[{t:.0932,lat:5,n:6},{t:.1848,lat:5,n:6},{t:.4266,lat:5,n:6},{t:.4889,lat:-5,n:6},{t:.7599,lat:5,n:6},{t:.8222,lat:-5,n:6}],branches:[{kind:"short",hw:4.5,rough:!0,points:[[-83.2,-54.6,9.2],[-68.1,-64.2,10.6],[-47.5,-74.7,12.6],[-23.7,-84.7,15],[1.3,-93.1,17.6],[25.3,-98.6,20.2],[46.3,-100.1,22.6],[62,-96.2,24.6],[70.5,-85.7,26.1]],coins:[{t:.524,lat:0,n:4}],pads:[{t:.357,lat:.8},{t:.762,lat:1.8}]},{kind:"split",hw:6,rough:!1,points:[[-13.5,193.7,10.2],[-37.3,202.7,10.5],[-56.1,209.1,10.9],[-72,213,11.5],[-87,214.4,12],[-103.3,213.7,12.5],[-122.9,210.8,13],[-147.9,206.1,13.3]],boxes:[.428],coins:[{t:.543,lat:2.5,n:5}],pads:[{t:.29,lat:1.6},{t:.521,lat:3.3},{t:.696,lat:3.3}]},{kind:"short",hw:4.5,rough:!0,points:[[141.2,45.1,9.2],[142.7,63,10.6],[143.3,86,12.5],[142.5,111.6,14.8],[140,137.7,17.2],[135.4,161.6,19.7],[128.5,181.1,22],[118.8,193.8,23.9],[105.9,197.3,25.3]],coins:[{t:.428,lat:0,n:4}],pads:[{t:.381,lat:.7},{t:.548,lat:1.1}]},{kind:"split",hw:6,rough:!1,points:[[-40.7,-7.7,21.6],[-14.8,-11.3,20.7],[6.2,-15,19.3],[23.8,-18,17.7],[39.5,-19.8,16],[54.8,-19.5,14.3],[71.3,-16.4,12.7],[90.5,-10,11.4],[114,.6,10.5]],boxes:[.431],coins:[{t:.531,lat:2.5,n:5}],pads:[{t:.312,lat:.3},{t:.513,lat:3.3},{t:.663,lat:3.3}]}],hazards:[{kind:"boulder",t:.2796,amp:7.5,speed:.79,r:2},{kind:"boulder",t:.6135,amp:-7.5,speed:.9,r:2},{kind:"boulder",t:.9517,amp:7.5,speed:1.01,r:2}]},{id:"dragon",name:"Lantern Wall",place:"Great Wall, night",blurb:"Up the ridge, then down the corkscrew. The hard one.",theme:"night",music:3,hw:8,laps:2,stars:3,points:[[0,0,12.2],[-.8,22.1,12.4],[-2.2,44.1,12.6],[-3.3,66.2,13],[-3.6,88.3,13.6],[-1.9,110.3,14.4],[5.1,131.1,15.4],[20,147.3,16.7],[37.4,161,18.3],[48.1,179.5,20],[40,199.2,21.9],[24.2,214.7,23.8],[9.7,231.3,25.7],[6.1,252.4,27.6],[13.8,273,29.6],[25.5,291.8,31.5],[40.1,308.4,33.5],[57.9,321.4,35.4],[78.9,327.8,37.3],[100.9,329.3,39.2],[123,327.9,40.8],[144.9,325,42.4],[166.4,320,43.7],[187.4,313.2,45],[208.1,305.5,46.2],[228.7,297.3,46.7],[249.4,289.5,45.9],[268.6,279.6,44.5],[275.7,259.1,43.1],[267.6,239,41.6],[248.1,229.4,40.1],[227.2,234.9,38.7],[215.2,252.9,37.1],[217.9,274.3,35],[234,288.6,33.6],[255.6,288.7,32.1],[271.9,274.7,30.7],[274.9,253.3,29.2],[263.2,235.1,27.8],[242.3,228.6,26.3],[220.3,226.3,25.4],[198.3,224.1,24.8],[176.7,219.7,24.1],[156.9,210.1,23.3],[139,197.1,22.6],[123.2,181.7,22],[111.7,163,21.6],[113.5,141.6,21.6],[124.9,122.7,22],[139.9,106.5,22.7],[157.6,93.4,23.4],[178.9,89.8,24.1],[199.7,97.2,24.6],[219.9,106.2,24.6],[241.4,110.3,24.2],[262.2,103.3,23.2],[281,91.7,21.6],[297.4,77,19.8],[309,58.4,17.7],[307.6,36.6,15.8],[298.6,16.5,14.1],[286,-1.6,12.8],[270.1,-16.8,12.2],[249.1,-22.1,12.1],[227.6,-17.2,12.6],[206.4,-11,13.6],[184.6,-9.1,14.8],[165.1,-19,16],[150.2,-35.3,17.2],[136.6,-52.7,18],[121.4,-68.7,18.4],[104.6,-83,18.3],[87.7,-97.3,17.7],[70.1,-110.7,16.9],[51.1,-121.9,15.8],[29.8,-122.4,14.8],[14.3,-107,13.8],[4.4,-87.3,13.1],[-2,-66.2,12.5],[-2.6,-44.1,12.2],[-.9,-22.1,12.1]],waves:[{t:.2127,len:30,n:3,h:1.7},{t:.4768,len:30,n:3,h:1.7}],ramps:[{t:.2865,len:13,h:2.5},{t:.8775,len:13,h:2.7}],pads:[{t:.2731,lat:0},{t:.8641,lat:0},{t:.1321,lat:3.6},{t:.1321,lat:-3.6},{t:.7947,lat:3.6},{t:.7947,lat:-3.6}],boxes:[.0313,.1791,.3447,.5977,.8574],coins:[{t:.0646,lat:-5,n:6},{t:.1556,lat:-5,n:6},{t:.3271,lat:-5,n:6},{t:.3778,lat:-5,n:6},{t:.5594,lat:5,n:6},{t:.6101,lat:5,n:6},{t:.7111,lat:-5,n:6},{t:.8222,lat:5,n:6},{t:.9333,lat:-5,n:6}],branches:[{kind:"split",hw:6,rough:!1,points:[[291.6,8.3,13.3],[279.4,-7.8,13.4],[264.6,-24.5,13.4],[247.7,-41.3,13.4],[229,-57.9,13.4],[208.9,-73.8,13.5],[187.8,-88.7,13.5],[166.1,-102.1,13.5],[144.2,-113.6,13.6],[122.4,-122.8,13.6],[101.2,-129.4,13.6],[80.9,-132.9,13.7],[62,-132.9,13.7],[44.7,-129,13.7],[29.6,-120.8,13.7],[16.9,-107.9,13.8]],ramps:[{t:.235,len:12,h:2.3}],boxes:[.41],pads:[{t:.807,lat:-3.3}]},{kind:"short",hw:4.5,rough:!0,points:[[215.9,229,25.6],[180.8,216.9,25.5],[162.3,192.8,25.3],[159.5,163.6,25.2],[171.2,136,25],[196.5,116.9,24.9],[234.2,113.1,24.8]],coins:[{t:.545,lat:0,n:4}],pads:[{t:.394,lat:1.8},{t:.758,lat:1.8}]},{kind:"short",hw:4.5,rough:!0,points:[[51.2,181.1,20.6],[52.7,201.2,22.3],[58.3,222.8,24.6],[67.4,244.9,27.4],[79.5,266.1,30.5],[94,285.3,33.7],[110.3,301.2,36.8],[127.9,312.7,39.6],[146.1,318.5,41.9],[164.5,317.3,43.6]],coins:[{t:.418,lat:0,n:4}],pads:[{t:.184,lat:-1.8},{t:.714,lat:-1.8}]}],hazards:[{kind:"drum",t:.0515,amp:6.5,speed:1.01,r:1.7},{kind:"drum",t:.197,amp:-6.5,speed:1.15,r:1.7},{kind:"drum",t:.5485,amp:6.5,speed:1.29,r:1.7},{kind:"drum",t:.6917,amp:-6.5,speed:1.01,r:1.7}]},{id:"robot",name:"Robot Works",place:"Inside a toy robot",blurb:"Two loops, a big sweep and a conveyor belt that runs the wrong way.",theme:"robot",music:5,hw:8,verge:4.5,laps:2,stars:3,points:[[0,0,12.7],[19.2,11,13.3],[39,20.8,14.2],[59.4,29.2,15.3],[80.3,36.1,16.6],[102.2,37.9,18.1],[123.6,32.5,19.5],[142.6,21.5,20.8],[155.7,3.9,21.4],[160.2,-17.5,21.6],[155.4,-39,21.4],[143.3,-57.2,20.8],[124.6,-68.7,19.7],[102.9,-72.6,18.4],[81,-73.3,17],[59.5,-68,15.6],[41.5,-55.7,14.4],[38.6,-35.2,13.4],[54.9,-20.7,12.5],[75.5,-12.9,11.8],[97.3,-9.7,11.2],[119.4,-10,10.4],[140.9,-14.6,9.9],[159.8,-25.8,9.9],[174.4,-42.4,9.9],[183.8,-62.1,10],[182.9,-84.1,9.8],[175.9,-105,9.4],[163.4,-123.1,9.6],[147.3,-138.1,10.8],[128.5,-149.6,12.9],[107.1,-154.3,15],[86.7,-146.7,16.8],[79.2,-127.4,18.5],[93.5,-111.3,19.8],[114.9,-106.1,20.9],[136.7,-103.7,21.7],[158.4,-107.9,22],[178.7,-116.6,21.6],[197.8,-127.7,20.6],[213.7,-142.8,18.7],[225.2,-161.6,16.7],[235.1,-181.4,14.7],[243.6,-201.8,12.8],[247.9,-223.4,11.1],[246.1,-245.3,9.5],[236.9,-265.2,8.2],[223.7,-283,7.1],[208.1,-298.5,6.4],[189.8,-310.8,5.8],[169.8,-320.3,5.6],[148.5,-325.9,5.5],[126.6,-324.9,5.7],[105.7,-317.8,6.1],[85.8,-308.4,6.7],[66.1,-298.2,7.4],[47.6,-286.2,8.2],[30.1,-272.7,9.2],[13.7,-257.9,10.2],[-1.2,-241.6,11.4],[-14.7,-224.2,12.6],[-27.2,-206,13.9],[-38.8,-187.2,15.2],[-49.2,-167.6,16.5],[-58.2,-147.5,17.9],[-65.2,-126.6,19.3],[-68.6,-104.8,20.6],[-68.4,-82.7,21.8],[-67.1,-60.6,22.9],[-64.6,-38.7,23.7],[-60.5,-17,24.5],[-52.8,3.6,25.2],[-39.3,21,25.8],[-22.9,35.8,26.4],[-5.5,49.4,26.8],[10.3,64.7,27.1],[20.9,84.1,27.3],[24.5,105.6,27.2],[15.8,125.6,26.9],[-1.7,138.7,26.3],[-23,144.2,25.4],[-44.9,143.2,24.3],[-65.7,135.6,23],[-85,125,21.6],[-102.6,111.7,20.1],[-118,95.8,18.6],[-129.4,77,17.2],[-133.5,55.4,15.8],[-132.8,33.4,14.6],[-128.6,11.7,13.7],[-119.9,-8.5,12.9],[-103.6,-23,12.4],[-82.4,-28.2,12],[-60.5,-25.7,12],[-39.2,-20,12.1],[-18.7,-11.8,12.3]],waves:[{t:.4758,len:30,n:3,h:1.5},{t:.6665,len:30,n:3,h:1.5}],ramps:[{t:.6306,len:13,h:2.5},{t:.859,len:13,h:2.5}],pads:[{t:.6193,lat:0},{t:.8477,lat:0},{t:.0585,lat:3.4},{t:.0585,lat:-3.4},{t:.6098,lat:3.4},{t:.6098,lat:-3.4}],boxes:[.0245,.2926,.4323,.5872,.7646],coins:[{t:.0697,lat:-4.5,n:6},{t:.14,lat:-4.5,n:6},{t:.24,lat:-4.5,n:6},{t:.34,lat:-4.5,n:6},{t:.44,lat:-4.5,n:6},{t:.5952,lat:4,n:6},{t:.774,lat:4.5,n:6},{t:.891,lat:4.5,n:6},{t:.94,lat:4.5,n:6}],hazards:[{kind:"spring",t:.0378,amp:-6,speed:.9,r:1.8},{kind:"gear",t:.202,amp:6,speed:1.02,r:1.8},{kind:"spring",t:.4021,amp:-6,speed:1.14,r:1.8},{kind:"gear",t:.7533,amp:6,speed:1.26,r:1.8}],branches:[{kind:"short",hw:4.5,belt:.27,points:[[146.4,-142.7,11.2],[139.1,-154.9,11],[137.1,-174.5,10.6],[138.3,-199.2,10.1],[140.9,-226.3,9.6],[143,-253.4,9.1],[142.6,-278,8.6],[137.9,-297.7,8],[127,-309.8,7.6],[108,-311.9,7.2],[78.9,-301.5,6.9]],coins:[{t:.456,lat:0,n:5}]}]}];var Mu="mowgli-kart-v2",vu={trophies:{},best:{},ghosts:{},music:6,sfx:8,quality:"auto",safe:4,fps:!1,last:[]},qt=(()=>{try{return{...vu,...JSON.parse(localStorage.getItem(Mu)??"{}")}}catch{return{...vu}}})();qt.rev!==3&&(qt.rev=3,qt.best={},qt.ghosts={},qt.last=[]);var Ki=()=>{try{localStorage.setItem(Mu,JSON.stringify(qt))}catch{}};var ef=0,nh=1,nf=2;var as=1,sf=2,qs=3,Bi=0,Je=1,ln=2,os=0,Ys=1,xi=2,ih=3,sh=4,rf=5;var ls=100,af=101,of=102,lf=103,cf=104,hf=200,uf=201,ff=202,df=203,rh=204,ah=205,pf=206,mf=207,gf=208,xf=209,_f=210,yf=211,vf=212,Mf=213,bf=214,uo=0,fo=1,po=2,Ds=3,mo=4,go=5,xo=6,_o=7,$o=0,Sf=1,wf=2,ei=0,oh=1,lh=2,ch=3,hh=4,uh=5,fh=6,ra=7;var dh=300,cs=301,Zs=302,Jo=303,Ko=304,is=1e3,jn=1001,yo=1002,$e=1003,Ef=1004;var aa=1005;var pn=1006,jo=1007;var _i=1008;var xn=1009,ph=1010,mh=1011,$s=1012,Qo=1013,Xn=1014,Ln=1015,qn=1016,tl=1017,el=1018,hs=1020,gh=35902,xh=35899,_h=1021,yh=1022,Yn=1023,pi=1026,yi=1027,nl=1028,il=1029,zi=1030,sl=1031;var rl=1033,oa=33776,la=33777,ca=33778,ha=33779,al=35840,ol=35841,ll=35842,cl=35843,hl=36196,ul=37492,fl=37496,dl=37488,pl=37489,ua=37490,ml=37491,gl=37808,xl=37809,_l=37810,yl=37811,vl=37812,Ml=37813,bl=37814,Sl=37815,wl=37816,El=37817,Tl=37818,Al=37819,Rl=37820,Cl=37821,Il=36492,Pl=36494,Ll=36495,Nl=36283,Dl=36284,fa=36285,Ul=36286;var Tr=2300,vo=2301,co=2302,Wc=2303,Xc=2400,qc=2401,Yc=2402;var Tf=3200;var da=0,Af=1,vi="",je="srgb",Ar="srgb-linear",Rr="linear",ge="srgb";var ho=7680;var Rf=519,Cf=512,If=513,Pf=514,vh=515,Lf=516,Nf=517,Mh=518,bh=519,Df=35044;var Sh="300 es",Rn=2e3,Us=2001;function Ep(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Tp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Cr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Uf(){let s=Cr("canvas");return s.style.display="block",s}var bu={},Fs=null;function wh(...s){let t="THREE."+s.shift();Fs?Fs("log",t,...s):console.log(t,...s)}function Ff(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ht(...s){s=Ff(s);let t="THREE."+s.shift();if(Fs)Fs("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Gt(...s){s=Ff(s);let t="THREE."+s.shift();if(Fs)Fs("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Sr(...s){let t=s.join(" ");t in bu||(bu[t]=!0,Ht(...s))}function Of(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Bf={[uo]:uo,[po]:xo,[mo]:mo,[Ds]:go,[fo]:fo,[xo]:po,[_o]:_o,[go]:Ds},Qn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},rn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var yc=Math.PI/180,Mo=180/Math.PI;function Js(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(rn[s&255]+rn[s>>8&255]+rn[s>>16&255]+rn[s>>24&255]+"-"+rn[t&255]+rn[t>>8&255]+"-"+rn[t>>16&15|64]+rn[t>>24&255]+"-"+rn[e&63|128]+rn[e>>8&255]+"-"+rn[e>>16&255]+rn[e>>24&255]+rn[n&255]+rn[n>>8&255]+rn[n>>16&255]+rn[n>>24&255]).toLowerCase()}function ee(s,t,e){return Math.max(t,Math.min(e,s))}function Ap(s,t){return(s%t+t)%t}function vc(s,t,e){return(1-e)*s+e*t}function zf(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Eh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Rp(s,t){if(t.constructor===Float32Array)return s;let e=Eh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Cp(s,t){if(t.constructor===Float32Array)return s;let e=Eh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var ot=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},on=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],f=n[i+3],u=r[a+0],d=r[a+1],m=r[a+2],y=r[a+3];if(f!==y||l!==u||c!==d||h!==m){let g=l*u+c*d+h*m+f*y;g<0&&(u=-u,d=-d,m=-m,y=-y,g=-g);let p=1-o;if(g<.9995){let v=Math.acos(g),S=Math.sin(v);p=Math.sin(p*v)/S,o=Math.sin(o*v)/S,l=l*p+u*o,c=c*p+d*o,h=h*p+m*o,f=f*p+y*o}else{l=l*p+u*o,c=c*p+d*o,h=h*p+m*o,f=f*p+y*o;let v=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=v,c*=v,h*=v,f*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],f=r[a],u=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+h*f+l*d-c*u,t[e+1]=l*m+h*u+c*f-o*d,t[e+2]=c*m+h*d+o*u-l*f,t[e+3]=h*m-o*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),f=o(r/2),u=l(n/2),d=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*d*m,this._y=c*d*f-u*h*m,this._z=c*h*m+u*d*f,this._w=c*h*f-u*d*m;break;case"YXZ":this._x=u*h*f+c*d*m,this._y=c*d*f-u*h*m,this._z=c*h*m-u*d*f,this._w=c*h*f+u*d*m;break;case"ZXY":this._x=u*h*f-c*d*m,this._y=c*d*f+u*h*m,this._z=c*h*m+u*d*f,this._w=c*h*f-u*d*m;break;case"ZYX":this._x=u*h*f-c*d*m,this._y=c*d*f+u*h*m,this._z=c*h*m-u*d*f,this._w=c*h*f+u*d*m;break;case"YZX":this._x=u*h*f+c*d*m,this._y=c*d*f+u*h*m,this._z=c*h*m-u*d*f,this._w=c*h*f-u*d*m;break;case"XZY":this._x=u*h*f-c*d*m,this._y=c*d*f-u*h*m,this._z=c*h*m+u*d*f,this._w=c*h*f+u*d*m;break;default:Ht("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ee(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Su.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Su.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=i+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Mc.copy(this).projectOnVector(t),this.sub(Mc)}reflect(t){return this.sub(Mc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Mc=new U,Su=new on,Xt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],m=n[8],y=i[0],g=i[3],p=i[6],v=i[1],S=i[4],_=i[7],b=i[2],w=i[5],x=i[8];return r[0]=a*y+o*v+l*b,r[3]=a*g+o*S+l*w,r[6]=a*p+o*_+l*x,r[1]=c*y+h*v+f*b,r[4]=c*g+h*S+f*w,r[7]=c*p+h*_+f*x,r[2]=u*y+d*v+m*b,r[5]=u*g+d*S+m*w,r[8]=u*p+d*_+m*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*r,d=c*r-a*l,m=e*f+n*u+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return t[0]=f*y,t[1]=(i*c-h*n)*y,t[2]=(o*n-i*a)*y,t[3]=u*y,t[4]=(h*e-i*l)*y,t[5]=(i*r-o*e)*y,t[6]=d*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Sr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(bc.makeScale(t,e)),this}rotate(t){return Sr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(bc.makeRotation(-t)),this}translate(t,e){return Sr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(bc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},bc=new Xt,wu=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Eu=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ip(){let s={enabled:!0,workingColorSpace:Ar,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ge&&(i.r=di(i.r),i.g=di(i.g),i.b=di(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ge&&(i.r=Ns(i.r),i.g=Ns(i.g),i.b=Ns(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===vi?Rr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ar]:{primaries:t,whitePoint:n,transfer:Rr,toXYZ:wu,fromXYZ:Eu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:je},outputColorSpaceConfig:{drawingBufferColorSpace:je}},[je]:{primaries:t,whitePoint:n,transfer:ge,toXYZ:wu,fromXYZ:Eu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:je}}}),s}var ue=Ip();function di(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ns(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ys,bo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ys===void 0&&(ys=Cr("canvas")),ys.width=t.width,ys.height=t.height;let i=ys.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=ys}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Cr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=di(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(di(e[n]/255)*255):e[n]=di(e[n]);return{data:e,width:t.width,height:t.height}}else return Ht("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Pp=0,Os=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Pp++}),this.uuid=Js(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Sc(i[a].image)):r.push(Sc(i[a]))}else r=Sc(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function Sc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?bo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ht("Texture: Unable to serialize Texture."),{})}var Lp=0,wc=new U,mn=class s extends Qn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=jn,i=jn,r=pn,a=_i,o=Yn,l=xn,c=s.DEFAULT_ANISOTROPY,h=vi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=Js(),this.name="",this.source=new Os(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ot(0,0),this.repeat=new ot(1,1),this.center=new ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(wc).x}get height(){return this.source.getSize(wc).y}get depth(){return this.source.getSize(wc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ht(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ht(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==dh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case is:t.x=t.x-Math.floor(t.x);break;case jn:t.x=t.x<0?0:1;break;case yo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case is:t.y=t.y-Math.floor(t.y);break;case jn:t.y=t.y<0?0:1;break;case yo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};mn.DEFAULT_IMAGE=null;mn.DEFAULT_MAPPING=dh;mn.DEFAULT_ANISOTROPY=1;var Re=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],m=l[9],y=l[2],g=l[6],p=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-y)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+y)<.1&&Math.abs(m+g)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,_=(d+1)/2,b=(p+1)/2,w=(h+u)/4,x=(f+y)/4,M=(m+g)/4;return S>_&&S>b?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=w/n,r=x/n):_>b?_<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(_),n=w/i,r=M/i):b<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(b),n=x/r,i=M/r),this.set(n,i,r,e),this}let v=Math.sqrt((g-m)*(g-m)+(f-y)*(f-y)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(g-m)/v,this.y=(f-y)/v,this.z=(u-h)/v,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this.w=ee(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this.w=ee(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},So=class extends Qn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Re(0,0,t,e),this.scissorTest=!1,this.viewport=new Re(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new mn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:pn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Os(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},bn=class extends So{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ir=class extends mn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=$e,this.minFilter=$e,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var wo=class extends mn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=$e,this.minFilter=$e,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ne=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,n,i,r,a,o,l,c,h,f,u,d,m,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,f,u,d,m,y,g)}set(t,e,n,i,r,a,o,l,c,h,f,u,d,m,y,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=f,p[14]=u,p[3]=d,p[7]=m,p[11]=y,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/vs.setFromMatrixColumn(t,0).length(),r=1/vs.setFromMatrixColumn(t,1).length(),a=1/vs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,m=o*h,y=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+m*c,e[5]=u-y*c,e[9]=-o*l,e[2]=y-u*c,e[6]=m+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,m=c*h,y=c*f;e[0]=u+y*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-m,e[6]=y+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,m=c*h,y=c*f;e[0]=u-y*o,e[4]=-a*f,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*h,e[9]=y-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,d=a*f,m=o*h,y=o*f;e[0]=l*h,e[4]=m*c-d,e[8]=u*c+y,e[1]=l*f,e[5]=y*c+u,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,m=o*l,y=o*c;e[0]=l*h,e[4]=y-u*f,e[8]=m*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*f+m,e[10]=u-y*f}else if(t.order==="XZY"){let u=a*l,d=a*c,m=o*l,y=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+y,e[5]=a*h,e[9]=d*f-m,e[2]=m*f-d,e[6]=o*h,e[10]=y*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Np,t,Dp)}lookAt(t,e,n){let i=this.elements;return vn.subVectors(t,e),vn.lengthSq()===0&&(vn.z=1),vn.normalize(),Ti.crossVectors(n,vn),Ti.lengthSq()===0&&(Math.abs(n.z)===1?vn.x+=1e-4:vn.z+=1e-4,vn.normalize(),Ti.crossVectors(n,vn)),Ti.normalize(),Ba.crossVectors(vn,Ti),i[0]=Ti.x,i[4]=Ba.x,i[8]=vn.x,i[1]=Ti.y,i[5]=Ba.y,i[9]=vn.y,i[2]=Ti.z,i[6]=Ba.z,i[10]=vn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],m=n[2],y=n[6],g=n[10],p=n[14],v=n[3],S=n[7],_=n[11],b=n[15],w=i[0],x=i[4],M=i[8],R=i[12],T=i[1],I=i[5],D=i[9],z=i[13],P=i[2],B=i[6],W=i[10],k=i[14],it=i[3],X=i[7],tt=i[11],Q=i[15];return r[0]=a*w+o*T+l*P+c*it,r[4]=a*x+o*I+l*B+c*X,r[8]=a*M+o*D+l*W+c*tt,r[12]=a*R+o*z+l*k+c*Q,r[1]=h*w+f*T+u*P+d*it,r[5]=h*x+f*I+u*B+d*X,r[9]=h*M+f*D+u*W+d*tt,r[13]=h*R+f*z+u*k+d*Q,r[2]=m*w+y*T+g*P+p*it,r[6]=m*x+y*I+g*B+p*X,r[10]=m*M+y*D+g*W+p*tt,r[14]=m*R+y*z+g*k+p*Q,r[3]=v*w+S*T+_*P+b*it,r[7]=v*x+S*I+_*B+b*X,r[11]=v*M+S*D+_*W+b*tt,r[15]=v*R+S*z+_*k+b*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],m=t[3],y=t[7],g=t[11],p=t[15],v=l*d-c*u,S=o*d-c*f,_=o*u-l*f,b=a*d-c*h,w=a*u-l*h,x=a*f-o*h;return e*(y*v-g*S+p*_)-n*(m*v-g*b+p*w)+i*(m*S-y*b+p*x)-r*(m*_-y*w+g*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],m=t[12],y=t[13],g=t[14],p=t[15],v=e*o-n*a,S=e*l-i*a,_=e*c-r*a,b=n*l-i*o,w=n*c-r*o,x=i*c-r*l,M=h*y-f*m,R=h*g-u*m,T=h*p-d*m,I=f*g-u*y,D=f*p-d*y,z=u*p-d*g,P=v*z-S*D+_*I+b*T-w*R+x*M;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/P;return t[0]=(o*z-l*D+c*I)*B,t[1]=(i*D-n*z-r*I)*B,t[2]=(y*x-g*w+p*b)*B,t[3]=(u*w-f*x-d*b)*B,t[4]=(l*T-a*z-c*R)*B,t[5]=(e*z-i*T+r*R)*B,t[6]=(g*_-m*x-p*S)*B,t[7]=(h*x-u*_+d*S)*B,t[8]=(a*D-o*T+c*M)*B,t[9]=(n*T-e*D-r*M)*B,t[10]=(m*w-y*_+p*v)*B,t[11]=(f*_-h*w-d*v)*B,t[12]=(o*R-a*I-l*M)*B,t[13]=(e*I-n*R+i*M)*B,t[14]=(y*S-m*b-g*v)*B,t[15]=(h*b-f*S+u*v)*B,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,u=r*c,d=r*h,m=r*f,y=a*h,g=a*f,p=o*f,v=l*c,S=l*h,_=l*f,b=n.x,w=n.y,x=n.z;return i[0]=(1-(y+p))*b,i[1]=(d+_)*b,i[2]=(m-S)*b,i[3]=0,i[4]=(d-_)*w,i[5]=(1-(u+p))*w,i[6]=(g+v)*w,i[7]=0,i[8]=(m+S)*x,i[9]=(g-v)*x,i[10]=(1-(u+y))*x,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=vs.set(i[0],i[1],i[2]).length(),o=vs.set(i[4],i[5],i[6]).length(),l=vs.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Bn.copy(this);let c=1/a,h=1/o,f=1/l;return Bn.elements[0]*=c,Bn.elements[1]*=c,Bn.elements[2]*=c,Bn.elements[4]*=h,Bn.elements[5]*=h,Bn.elements[6]*=h,Bn.elements[8]*=f,Bn.elements[9]*=f,Bn.elements[10]*=f,e.setFromRotationMatrix(Bn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=Rn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),m,y;if(l)m=r/(a-r),y=a*r/(a-r);else if(o===Rn)m=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Us)m=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Rn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),m,y;if(l)m=1/(a-r),y=a/(a-r);else if(o===Rn)m=-2/(a-r),y=-(a+r)/(a-r);else if(o===Us)m=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},vs=new U,Bn=new ne,Np=new U(0,0,0),Dp=new U(1,1,1),Ti=new U,Ba=new U,vn=new U,Tu=new ne,Au=new on,Qe=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],f=i[2],u=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(ee(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ee(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(ee(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ee(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ee(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ee(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ht("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Tu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Tu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Au.setFromEuler(this),this.setFromQuaternion(Au,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qe.DEFAULT_ORDER="XYZ";var Pr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Up=0,Ru=new U,Ms=new on,li=new ne,za=new U,gr=new U,Fp=new U,Op=new on,Cu=new U(1,0,0),Iu=new U(0,1,0),Pu=new U(0,0,1),Lu={type:"added"},Bp={type:"removed"},bs={type:"childadded",child:null},Ec={type:"childremoved",child:null},tn=class s extends Qn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Up++}),this.uuid=Js(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new U,e=new Qe,n=new on,i=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ne},normalMatrix:{value:new Xt}}),this.matrix=new ne,this.matrixWorld=new ne,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Pr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ms.setFromAxisAngle(t,e),this.quaternion.multiply(Ms),this}rotateOnWorldAxis(t,e){return Ms.setFromAxisAngle(t,e),this.quaternion.premultiply(Ms),this}rotateX(t){return this.rotateOnAxis(Cu,t)}rotateY(t){return this.rotateOnAxis(Iu,t)}rotateZ(t){return this.rotateOnAxis(Pu,t)}translateOnAxis(t,e){return Ru.copy(t).applyQuaternion(this.quaternion),this.position.add(Ru.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Cu,t)}translateY(t){return this.translateOnAxis(Iu,t)}translateZ(t){return this.translateOnAxis(Pu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(li.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?za.copy(t):za.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),gr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?li.lookAt(gr,za,this.up):li.lookAt(za,gr,this.up),this.quaternion.setFromRotationMatrix(li),i&&(li.extractRotation(i.matrixWorld),Ms.setFromRotationMatrix(li),this.quaternion.premultiply(Ms.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Gt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Lu),bs.child=t,this.dispatchEvent(bs),bs.child=null):Gt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Bp),Ec.child=t,this.dispatchEvent(Ec),Ec.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),li.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),li.multiply(t.parent.matrixWorld)),t.applyMatrix4(li),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Lu),bs.child=t,this.dispatchEvent(bs),bs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gr,t,Fp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gr,Op,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};tn.DEFAULT_UP=new U(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var be=class extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},zp={type:"move"},Bs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new be,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new be,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new be,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let g=e.getJointPose(y,n),p=this._getHandJoint(c,y);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,m=.005;c.inputState.pinching&&u>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(zp)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new be;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},kf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ai={h:0,s:0,l:0},ka={h:0,s:0,l:0};function Tc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var At=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=je){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ue.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ue.workingColorSpace){return this.r=t,this.g=e,this.b=n,ue.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ue.workingColorSpace){if(t=Ap(t,1),e=ee(e,0,1),n=ee(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Tc(a,r,t+1/3),this.g=Tc(a,r,t),this.b=Tc(a,r,t-1/3)}return ue.colorSpaceToWorking(this,i),this}setStyle(t,e=je){function n(r){r!==void 0&&parseFloat(r)<1&&Ht("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ht("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ht("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=je){let n=kf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ht("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=di(t.r),this.g=di(t.g),this.b=di(t.b),this}copyLinearToSRGB(t){return this.r=Ns(t.r),this.g=Ns(t.g),this.b=Ns(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=je){return ue.workingToColorSpace(an.copy(this),t),Math.round(ee(an.r*255,0,255))*65536+Math.round(ee(an.g*255,0,255))*256+Math.round(ee(an.b*255,0,255))}getHexString(t=je){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ue.workingColorSpace){ue.workingToColorSpace(an.copy(this),e);let n=an.r,i=an.g,r=an.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ue.workingColorSpace){return ue.workingToColorSpace(an.copy(this),e),t.r=an.r,t.g=an.g,t.b=an.b,t}getStyle(t=je){ue.workingToColorSpace(an.copy(this),t);let e=an.r,n=an.g,i=an.b;return t!==je?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Ai),this.setHSL(Ai.h+t,Ai.s+e,Ai.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ai),t.getHSL(ka);let n=vc(Ai.h,ka.h,e),i=vc(Ai.s,ka.s,e),r=vc(Ai.l,ka.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},an=new At;At.NAMES=kf;var Lr=class s{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new At(t),this.near=e,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Nr=class extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qe,this.environmentIntensity=1,this.environmentRotation=new Qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},zn=new U,ci=new U,Ac=new U,hi=new U,Ss=new U,ws=new U,Nu=new U,Rc=new U,Cc=new U,Ic=new U,Pc=new Re,Lc=new Re,Nc=new Re,Pi=class s{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),zn.subVectors(t,e),i.cross(zn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){zn.subVectors(i,e),ci.subVectors(n,e),Ac.subVectors(t,e);let a=zn.dot(zn),o=zn.dot(ci),l=zn.dot(Ac),c=ci.dot(ci),h=ci.dot(Ac),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-o*h)*u,m=(a*h-o*l)*u;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,hi)===null?!1:hi.x>=0&&hi.y>=0&&hi.x+hi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,hi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,hi.x),l.addScaledVector(a,hi.y),l.addScaledVector(o,hi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Pc.setScalar(0),Lc.setScalar(0),Nc.setScalar(0),Pc.fromBufferAttribute(t,e),Lc.fromBufferAttribute(t,n),Nc.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Pc,r.x),a.addScaledVector(Lc,r.y),a.addScaledVector(Nc,r.z),a}static isFrontFacing(t,e,n,i){return zn.subVectors(n,e),ci.subVectors(t,e),zn.cross(ci).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return zn.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),zn.cross(ci).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Ss.subVectors(i,n),ws.subVectors(r,n),Rc.subVectors(t,n);let l=Ss.dot(Rc),c=ws.dot(Rc);if(l<=0&&c<=0)return e.copy(n);Cc.subVectors(t,i);let h=Ss.dot(Cc),f=ws.dot(Cc);if(h>=0&&f<=h)return e.copy(i);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Ss,a);Ic.subVectors(t,r);let d=Ss.dot(Ic),m=ws.dot(Ic);if(m>=0&&d<=m)return e.copy(r);let y=d*c-l*m;if(y<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(ws,o);let g=h*m-d*f;if(g<=0&&f-h>=0&&d-m>=0)return Nu.subVectors(r,i),o=(f-h)/(f-h+(d-m)),e.copy(i).addScaledVector(Nu,o);let p=1/(g+y+u);return a=y*p,o=u*p,e.copy(n).addScaledVector(Ss,a).addScaledVector(ws,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Cn=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(kn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(kn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=kn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,kn):kn.fromBufferAttribute(r,a),kn.applyMatrix4(t.matrixWorld),this.expandByPoint(kn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ha.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ha.copy(n.boundingBox)),Ha.applyMatrix4(t.matrixWorld),this.union(Ha)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,kn),kn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(xr),Ga.subVectors(this.max,xr),Es.subVectors(t.a,xr),Ts.subVectors(t.b,xr),As.subVectors(t.c,xr),Ri.subVectors(Ts,Es),Ci.subVectors(As,Ts),ji.subVectors(Es,As);let e=[0,-Ri.z,Ri.y,0,-Ci.z,Ci.y,0,-ji.z,ji.y,Ri.z,0,-Ri.x,Ci.z,0,-Ci.x,ji.z,0,-ji.x,-Ri.y,Ri.x,0,-Ci.y,Ci.x,0,-ji.y,ji.x,0];return!Dc(e,Es,Ts,As,Ga)||(e=[1,0,0,0,1,0,0,0,1],!Dc(e,Es,Ts,As,Ga))?!1:(Va.crossVectors(Ri,Ci),e=[Va.x,Va.y,Va.z],Dc(e,Es,Ts,As,Ga))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,kn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(kn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ui[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ui[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ui[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ui[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ui[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ui[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ui[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ui[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ui),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ui=[new U,new U,new U,new U,new U,new U,new U,new U],kn=new U,Ha=new Cn,Es=new U,Ts=new U,As=new U,Ri=new U,Ci=new U,ji=new U,xr=new U,Ga=new U,Va=new U,Qi=new U;function Dc(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Qi.fromArray(s,r);let o=i.x*Math.abs(Qi.x)+i.y*Math.abs(Qi.y)+i.z*Math.abs(Qi.z),l=t.dot(Qi),c=e.dot(Qi),h=n.dot(Qi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ze=new U,Wa=new ot,kp=0,Ue=class extends Qn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:kp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Df,this.updateRanges=[],this.gpuType=Ln,this.version=0,this._normalizationScale=t!==void 0?Eh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Wa.fromBufferAttribute(this,e),Wa.applyMatrix3(t),this.setXY(e,Wa.x,Wa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix3(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Rp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Cp(t,this.array)}};var Dr=class extends Ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ur=class extends Ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ie=class extends Ue{constructor(t,e,n){super(new Float32Array(t),e,n)}},Hp=new Cn,_r=new U,Uc=new U,Gn=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Hp.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;_r.subVectors(t,this.center);let e=_r.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(_r,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Uc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(_r.copy(t.center).add(Uc)),this.expandByPoint(_r.copy(t.center).sub(Uc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Gp=0,An=new ne,Fc=new tn,Rs=new U,Mn=new Cn,yr=new Cn,Ye=new U,Ee=class s extends Qn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Gp++}),this.uuid=Js(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ep(t)?Ur:Dr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Xt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return An.makeRotationFromQuaternion(t),this.applyMatrix4(An),this}rotateX(t){return An.makeRotationX(t),this.applyMatrix4(An),this}rotateY(t){return An.makeRotationY(t),this.applyMatrix4(An),this}rotateZ(t){return An.makeRotationZ(t),this.applyMatrix4(An),this}translate(t,e,n){return An.makeTranslation(t,e,n),this.applyMatrix4(An),this}scale(t,e,n){return An.makeScale(t,e,n),this.applyMatrix4(An),this}lookAt(t){return Fc.lookAt(t),Fc.updateMatrix(),this.applyMatrix4(Fc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ie(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Ht("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Cn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Gt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];Mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ye.addVectors(this.boundingBox.min,Mn.min),this.boundingBox.expandByPoint(Ye),Ye.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(Ye)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Gt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Gn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Gt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(Mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];yr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ye.addVectors(Mn.min,yr.min),Mn.expandByPoint(Ye),Ye.addVectors(Mn.max,yr.max),Mn.expandByPoint(Ye)):(Mn.expandByPoint(yr.min),Mn.expandByPoint(yr.max))}Mn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ye.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ye));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ye.fromBufferAttribute(o,c),l&&(Rs.fromBufferAttribute(t,c),Ye.add(Rs)),i=Math.max(i,n.distanceToSquared(Ye))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Gt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Gt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Ue(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new U,l[R]=new U;let h=new U,f=new U,u=new U,d=new ot,m=new ot,y=new ot,g=new U,p=new U;function v(R,T,I){c[R]=c[T]=c[I]=1,h.fromBufferAttribute(n,R),f.fromBufferAttribute(n,T),u.fromBufferAttribute(n,I),d.fromBufferAttribute(r,R),m.fromBufferAttribute(r,T),y.fromBufferAttribute(r,I),f.sub(h),u.sub(h),m.sub(d),y.sub(d);let D=1/(m.x*y.y-y.x*m.y);isFinite(D)&&(g.copy(f).multiplyScalar(y.y).addScaledVector(u,-m.y).multiplyScalar(D),p.copy(u).multiplyScalar(m.x).addScaledVector(f,-y.x).multiplyScalar(D),o[R].add(g),o[T].add(g),o[I].add(g),l[R].add(p),l[T].add(p),l[I].add(p))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let R=0,T=S.length;R<T;++R){let I=S[R],D=I.start,z=I.count;for(let P=D,B=D+z;P<B;P+=3)v(t.getX(P+0),t.getX(P+1),t.getX(P+2))}let _=new U,b=new U,w=new U,x=new U;function M(R){w.fromBufferAttribute(i,R),x.copy(w);let T=o[R];_.copy(T),_.sub(w.multiplyScalar(w.dot(T))).normalize(),b.crossVectors(x,T);let D=b.dot(l[R])<0?-1:1;a.setXYZW(R,_.x,_.y,_.z,D)}for(let R=0,T=n.count;R<T;++R)c[R]&&M(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,f=new U;if(t)for(let u=0,d=t.count;u<d;u+=3){let m=t.getX(u+0),y=t.getX(u+1),g=t.getX(u+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,g),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ye.fromBufferAttribute(t,e),Ye.normalize(),t.setXYZ(e,Ye.x,Ye.y,Ye.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h),d=0,m=0;for(let y=0,g=l.length;y<g;y++){o.isInterleavedBufferAttribute?d=l[y]*o.data.stride+o.offset:d=l[y]*h;for(let p=0;p<h;p++)u[m++]=c[d++]}return new Ue(u,h,f)}if(this.index===null)return Ht("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Oc=new U,Vp=new U,Wp=new Xt,Hn=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Oc.subVectors(n,e).cross(Vp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Oc),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Wp.getNormalMatrix(t),i=this.coplanarPoint(Oc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Xp=0,ti=class extends Qn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=Js(),this.name="",this.type="Material",this.blending=Ys,this.side=Bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rh,this.blendDst=ah,this.blendEquation=ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new At(0,0,0),this.blendAlpha=0,this.depthFunc=Ds,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Rf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ho,this.stencilZFail=ho,this.stencilZPass=ho,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ht(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ht(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new At().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Hn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ot().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ot().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var fi=new U,Bc=new U,Xa=new U,qa=new U,Fr=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,fi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=fi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(fi.copy(this.origin).addScaledVector(this.direction,e),fi.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Bc.copy(t).add(e).multiplyScalar(.5),Xa.copy(e).sub(t).normalize(),qa.copy(this.origin).sub(Bc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Xa),o=qa.dot(this.direction),l=-qa.dot(Xa),c=qa.lengthSq(),h=Math.abs(1-a*a),f,u,d,m;if(h>0)if(f=a*l-o,u=a*o-l,m=r*h,f>=0)if(u>=-m)if(u<=m){let y=1/h;f*=y,u*=y,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-m?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=m?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(Bc).addScaledVector(Xa,u),d}intersectSphere(t,e){if(t.radius<0)return null;fi.subVectors(t.center,this.origin);let n=fi.dot(this.direction),i=fi.dot(fi)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,fi)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,d=t.z-a.z,m=e.x-a.x,y=e.y-a.y,g=e.z-a.z,p=n.x-a.x,v=n.y-a.y,S=n.z-a.z,_=Math.abs(l),b=Math.abs(c),w=Math.abs(h),x,M,R,T,I,D,z,P,B,W,k,it;if(_>=b&&_>=w?(R=l,D=f,B=m,it=p,l>=0?(x=c,M=h,T=u,I=d,z=y,P=g,W=v,k=S):(x=h,M=c,T=d,I=u,z=g,P=y,W=S,k=v)):b>=w?(R=c,D=u,B=y,it=v,c>=0?(x=h,M=l,T=d,I=f,z=g,P=m,W=S,k=p):(x=l,M=h,T=f,I=d,z=m,P=g,W=p,k=S)):(R=h,D=d,B=g,it=S,h>=0?(x=l,M=c,T=f,I=u,z=m,P=y,W=p,k=v):(x=c,M=l,T=u,I=f,z=y,P=m,W=v,k=p)),R===0)return null;let X=x/R,tt=M/R,Q=1/R,St=T-X*D,Nt=I-tt*D,$=z-X*B,yt=P-tt*B,Rt=W-X*it,Ot=k-tt*it,vt=Rt*yt-Ot*$,Bt=St*Ot-Nt*Rt,Se=$*Nt-yt*St;if(i){if(vt<0||Bt<0||Se<0)return null}else if((vt<0||Bt<0||Se<0)&&(vt>0||Bt>0||Se>0))return null;let kt=vt+Bt+Se;if(kt===0)return null;let Qt=Q*(vt*D+Bt*B+Se*it);return(kt>0?Qt<0:Qt>0)?null:this.at(Qt/kt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},In=class extends ti{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new At(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.combine=$o,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Du=new ne,ts=new Fr,Ya=new Gn,Uu=new U,Za=new U,$a=new U,Ja=new U,zc=new U,Ka=new U,Fu=new U,ja=new U,ve=class extends tn{constructor(t=new Ee,e=new In){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Ka.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],f=r[l];h!==0&&(zc.fromBufferAttribute(f,t),a?Ka.addScaledVector(zc,h):Ka.addScaledVector(zc.sub(e),h))}e.add(Ka)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ya.copy(n.boundingSphere),Ya.applyMatrix4(r),ts.copy(t.ray).recast(t.near),!(Ya.containsPoint(ts.origin)===!1&&(ts.intersectSphere(Ya,Uu)===null||ts.origin.distanceToSquared(Uu)>(t.far-t.near)**2))&&(Du.copy(r).invert(),ts.copy(t.ray).applyMatrix4(Du),!(n.boundingBox!==null&&ts.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ts)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,y=u.length;m<y;m++){let g=u[m],p=a[g.materialIndex],v=Math.max(g.start,d.start),S=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let _=v,b=S;_<b;_+=3){let w=o.getX(_),x=o.getX(_+1),M=o.getX(_+2);i=Qa(this,p,t,n,c,h,f,w,x,M),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);for(let g=m,p=y;g<p;g+=3){let v=o.getX(g),S=o.getX(g+1),_=o.getX(g+2);i=Qa(this,a,t,n,c,h,f,v,S,_),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,y=u.length;m<y;m++){let g=u[m],p=a[g.materialIndex],v=Math.max(g.start,d.start),S=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let _=v,b=S;_<b;_+=3){let w=_,x=_+1,M=_+2;i=Qa(this,p,t,n,c,h,f,w,x,M),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),y=Math.min(l.count,d.start+d.count);for(let g=m,p=y;g<p;g+=3){let v=g,S=g+1,_=g+2;i=Qa(this,a,t,n,c,h,f,v,S,_),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function qp(s,t,e,n,i,r,a,o){let l;if(t.side===Je?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Bi,o),l===null)return null;ja.copy(o),ja.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(ja);return c<e.near||c>e.far?null:{distance:c,point:ja.clone(),object:s}}function Qa(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Za),s.getVertexPosition(l,$a),s.getVertexPosition(c,Ja);let h=qp(s,t,e,n,Za,$a,Ja,Fu);if(h){let f=new U;Pi.getBarycoord(Fu,Za,$a,Ja,f),i&&(h.uv=Pi.getInterpolatedAttribute(i,o,l,c,f,new ot)),r&&(h.uv1=Pi.getInterpolatedAttribute(r,o,l,c,f,new ot)),a&&(h.normal=Pi.getInterpolatedAttribute(a,o,l,c,f,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new U,materialIndex:0};Pi.getNormal(Za,$a,Ja,u.normal),h.face=u,h.barycoord=f}return h}var Or=class extends mn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=$e,h=$e,f,u){super(null,a,o,l,c,h,i,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zs=class extends Ue{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Cs=new ne,Ou=new ne,to=[],Bu=new Cn,Yp=new ne,vr=new ve,Mr=new Gn,Br=class extends ve{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new zs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Yp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Cn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cs),Bu.copy(t.boundingBox).applyMatrix4(Cs),this.boundingBox.union(Bu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Gn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cs),Mr.copy(t.boundingSphere).applyMatrix4(Cs),this.boundingSphere.union(Mr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(vr.geometry=this.geometry,vr.material=this.material,vr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Mr.copy(this.boundingSphere),Mr.applyMatrix4(n),t.ray.intersectsSphere(Mr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Cs),Ou.multiplyMatrices(n,Cs),vr.matrixWorld=Ou,vr.raycast(t,to);for(let a=0,o=to.length;a<o;a++){let l=to[a];l.instanceId=r,l.object=this,e.push(l)}to.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new zs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Or(new Float32Array(i*this.count),i,this.count,nl,Ln));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},es=new Gn,Zp=new ot(.5,.5),eo=new U,Li=class{constructor(t=new Hn,e=new Hn,n=new Hn,i=new Hn,r=new Hn,a=new Hn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Rn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],m=r[8],y=r[9],g=r[10],p=r[11],v=r[12],S=r[13],_=r[14],b=r[15];if(i[0].setComponents(c-a,d-h,p-m,b-v).normalize(),i[1].setComponents(c+a,d+h,p+m,b+v).normalize(),i[2].setComponents(c+o,d+f,p+y,b+S).normalize(),i[3].setComponents(c-o,d-f,p-y,b-S).normalize(),n)i[4].setComponents(l,u,g,_).normalize(),i[5].setComponents(c-l,d-u,p-g,b-_).normalize();else if(i[4].setComponents(c-l,d-u,p-g,b-_).normalize(),e===Rn)i[5].setComponents(c+l,d+u,p+g,b+_).normalize();else if(e===Us)i[5].setComponents(l,u,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),es.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),es.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(es)}intersectsSprite(t){es.center.set(0,0,0);let e=Zp.distanceTo(t.center);return es.radius=.7071067811865476+e,es.applyMatrix4(t.matrixWorld),this.intersectsSphere(es)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(eo.x=i.normal.x>0?t.max.x:t.min.x,eo.y=i.normal.y>0?t.max.y:t.min.y,eo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(eo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},zu=new ne,Eo=class s{constructor(){this.coordinateSystem=Rn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];zu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new Li),n[i].setFromProjectionMatrix(zu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new Li),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var To=class extends ti{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new At(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ku=new ne,Zc=new Fr,no=new Gn,io=new U,zr=class extends tn{constructor(t=new Ee,e=new To){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),no.copy(n.boundingSphere),no.applyMatrix4(i),no.radius+=r,t.ray.intersectsSphere(no)===!1)return;ku.copy(i).invert(),Zc.copy(t.ray).applyMatrix4(ku);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=u,y=d;m<y;m++){let g=c.getX(m);io.fromBufferAttribute(f,g),Hu(io,g,l,i,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let m=u,y=d;m<y;m++)io.fromBufferAttribute(f,m),Hu(io,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Hu(s,t,e,n,i,r,a){let o=Zc.distanceSqToPoint(s);if(o<e){let l=new U;Zc.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var kr=class extends mn{constructor(t=[],e=cs,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ss=class extends mn{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var mi=class extends mn{constructor(t,e,n=Xn,i,r,a,o=$e,l=$e,c,h=pi,f=1){if(h!==pi&&h!==yi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Os(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Hr=class extends mi{constructor(t,e=Xn,n=cs,i,r,a=$e,o=$e,l,c=pi){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Gr=class extends mn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Pn=class s extends Ee{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],u=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ie(c,3)),this.setAttribute("normal",new ie(h,3)),this.setAttribute("uv",new ie(f,2));function m(y,g,p,v,S,_,b,w,x,M,R){let T=_/x,I=b/M,D=_/2,z=b/2,P=w/2,B=x+1,W=M+1,k=0,it=0,X=new U;for(let tt=0;tt<W;tt++){let Q=tt*I-z;for(let St=0;St<B;St++){let Nt=St*T-D;X[y]=Nt*v,X[g]=Q*S,X[p]=P,c.push(X.x,X.y,X.z),X[y]=0,X[g]=0,X[p]=w>0?1:-1,h.push(X.x,X.y,X.z),f.push(St/x),f.push(1-tt/M),k+=1}}for(let tt=0;tt<M;tt++)for(let Q=0;Q<x;Q++){let St=u+Q+B*tt,Nt=u+Q+B*(tt+1),$=u+(Q+1)+B*(tt+1),yt=u+(Q+1)+B*tt;l.push(St,Nt,yt),l.push(Nt,$,yt),it+=6}o.addGroup(d,it,R),d+=it,u+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Vr=class s extends Ee{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new U,h=new ot;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new ie(a,3)),this.setAttribute("normal",new ie(o,3)),this.setAttribute("uv",new ie(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},gi=class s extends Ee{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],f=[],u=[],d=[],m=0,y=[],g=n/2,p=0;v(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new ie(f,3)),this.setAttribute("normal",new ie(u,3)),this.setAttribute("uv",new ie(d,2));function v(){let _=new U,b=new U,w=0,x=(e-t)/n;for(let M=0;M<=r;M++){let R=[],T=M/r,I=T*(e-t)+t;for(let D=0;D<=i;D++){let z=D/i,P=z*l+o,B=Math.sin(P),W=Math.cos(P);b.x=I*B,b.y=-T*n+g,b.z=I*W,f.push(b.x,b.y,b.z),_.set(B,x,W).normalize(),u.push(_.x,_.y,_.z),d.push(z,1-T),R.push(m++)}y.push(R)}for(let M=0;M<i;M++)for(let R=0;R<r;R++){let T=y[R][M],I=y[R+1][M],D=y[R+1][M+1],z=y[R][M+1];(t>0||R!==0)&&(h.push(T,I,z),w+=3),(e>0||R!==r-1)&&(h.push(I,D,z),w+=3)}c.addGroup(p,w,0),p+=w}function S(_){let b=m,w=new ot,x=new U,M=0,R=_===!0?t:e,T=_===!0?1:-1;for(let D=1;D<=i;D++)f.push(0,g*T,0),u.push(0,T,0),d.push(.5,.5),m++;let I=m;for(let D=0;D<=i;D++){let P=D/i*l+o,B=Math.cos(P),W=Math.sin(P);x.x=R*W,x.y=g*T,x.z=R*B,f.push(x.x,x.y,x.z),u.push(0,T,0),w.x=B*.5+.5,w.y=W*.5*T+.5,d.push(w.x,w.y),m++}for(let D=0;D<i;D++){let z=b+D,P=I+D;_===!0?h.push(P,P+1,z):h.push(P+1,P,z),M+=3}c.addGroup(p,M,_===!0?1:2),p+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ni=class s extends gi{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ao=class s extends Ee{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new ie(r,3)),this.setAttribute("normal",new ie(r.slice(),3)),this.setAttribute("uv",new ie(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let S=new U,_=new U,b=new U;for(let w=0;w<e.length;w+=3)d(e[w+0],S),d(e[w+1],_),d(e[w+2],b),l(S,_,b,v)}function l(v,S,_,b){let w=b+1,x=[];for(let M=0;M<=w;M++){x[M]=[];let R=v.clone().lerp(_,M/w),T=S.clone().lerp(_,M/w),I=w-M;for(let D=0;D<=I;D++)D===0&&M===w?x[M][D]=R:x[M][D]=R.clone().lerp(T,D/I)}for(let M=0;M<w;M++)for(let R=0;R<2*(w-M)-1;R++){let T=Math.floor(R/2);R%2===0?(u(x[M][T+1]),u(x[M+1][T]),u(x[M][T])):(u(x[M][T+1]),u(x[M+1][T+1]),u(x[M+1][T]))}}function c(v){let S=new U;for(let _=0;_<r.length;_+=3)S.x=r[_+0],S.y=r[_+1],S.z=r[_+2],S.normalize().multiplyScalar(v),r[_+0]=S.x,r[_+1]=S.y,r[_+2]=S.z}function h(){let v=new U;for(let S=0;S<r.length;S+=3){v.x=r[S+0],v.y=r[S+1],v.z=r[S+2];let _=g(v)/2/Math.PI+.5,b=p(v)/Math.PI+.5;a.push(_,1-b)}m(),f()}function f(){for(let v=0;v<a.length;v+=6){let S=a[v+0],_=a[v+2],b=a[v+4],w=Math.max(S,_,b),x=Math.min(S,_,b);w>.9&&x<.1&&(S<.2&&(a[v+0]+=1),_<.2&&(a[v+2]+=1),b<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function d(v,S){let _=v*3;S.x=t[_+0],S.y=t[_+1],S.z=t[_+2]}function m(){let v=new U,S=new U,_=new U,b=new U,w=new ot,x=new ot,M=new ot;for(let R=0,T=0;R<r.length;R+=9,T+=6){v.set(r[R+0],r[R+1],r[R+2]),S.set(r[R+3],r[R+4],r[R+5]),_.set(r[R+6],r[R+7],r[R+8]),w.set(a[T+0],a[T+1]),x.set(a[T+2],a[T+3]),M.set(a[T+4],a[T+5]),b.copy(v).add(S).add(_).divideScalar(3);let I=g(b);y(w,T+0,v,I),y(x,T+2,S,I),y(M,T+4,_,I)}}function y(v,S,_,b){b<0&&v.x===1&&(a[S]=v.x-1),_.x===0&&_.z===0&&(a[S]=b/2/Math.PI+.5)}function g(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}},Wr=class s extends Ao{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}};var Sn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ht("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],u=n[i+1]-h,d=(a-h)/u;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new ot:new U);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new U,i=[],r=[],a=[],o=new U,l=new ne;for(let d=0;d<=t;d++){let m=d/t;i[d]=this.getTangentAt(m,new U)}r[0]=new U,a[0]=new U;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),f=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(ee(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,m))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(ee(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],d*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},ks=class extends Sn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ot){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*h-d*f+this.aX,c=u*f+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ro=class extends ks{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Th(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,f){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+f)+(l-o)/f;u*=h,d*=h,i(a,o,u,d)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var Gu=new U,Vu=new U,kc=new Th,Hc=new Th,Gc=new Th,Co=class extends Sn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new U){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(Vu.subVectors(i[0],i[1]).add(i[0]),c=Vu);let f=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Gu.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Gu),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(f),d),y=Math.pow(f.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(h),d);y<1e-4&&(y=1),m<1e-4&&(m=y),g<1e-4&&(g=y),kc.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,m,y,g),Hc.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,m,y,g),Gc.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,m,y,g)}else this.curveType==="catmullrom"&&(kc.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),Hc.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),Gc.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return n.set(kc.calc(l),Hc.calc(l),Gc.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new U().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Wu(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function $p(s,t){let e=1-s;return e*e*t}function Jp(s,t){return 2*(1-s)*s*t}function Kp(s,t){return s*s*t}function wr(s,t,e,n){return $p(s,t)+Jp(s,e)+Kp(s,n)}function jp(s,t){let e=1-s;return e*e*e*t}function Qp(s,t){let e=1-s;return 3*e*e*s*t}function tm(s,t){return 3*(1-s)*s*s*t}function em(s,t){return s*s*s*t}function Er(s,t,e,n,i){return jp(s,t)+Qp(s,e)+tm(s,n)+em(s,i)}var Xr=class extends Sn{constructor(t=new ot,e=new ot,n=new ot,i=new ot){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ot){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Er(t,i.x,r.x,a.x,o.x),Er(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Io=class extends Sn{constructor(t=new U,e=new U,n=new U,i=new U){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new U){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Er(t,i.x,r.x,a.x,o.x),Er(t,i.y,r.y,a.y,o.y),Er(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},qr=class extends Sn{constructor(t=new ot,e=new ot){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ot){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ot){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Po=class extends Sn{constructor(t=new U,e=new U){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new U){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new U){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Yr=class extends Sn{constructor(t=new ot,e=new ot,n=new ot){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ot){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(wr(t,i.x,r.x,a.x),wr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Lo=class extends Sn{constructor(t=new U,e=new U,n=new U){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new U){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(wr(t,i.x,r.x,a.x),wr(t,i.y,r.y,a.y),wr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Zr=class extends Sn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ot){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],f=i[a>i.length-3?i.length-1:a+2];return n.set(Wu(o,l.x,c.x,h.x,f.x),Wu(o,l.y,c.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new ot().fromArray(i))}return this}},$c=Object.freeze({__proto__:null,ArcCurve:Ro,CatmullRomCurve3:Co,CubicBezierCurve:Xr,CubicBezierCurve3:Io,EllipseCurve:ks,LineCurve:qr,LineCurve3:Po,QuadraticBezierCurve:Yr,QuadraticBezierCurve3:Lo,SplineCurve:Zr}),No=class extends Sn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new $c[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new $c[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},$r=class extends No{constructor(t){super(),this.type="Path",this.currentPoint=new ot,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new qr(this.currentPoint.clone(),new ot(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let r=new Yr(this.currentPoint.clone(),new ot(t,e),new ot(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){let o=new Xr(this.currentPoint.clone(),new ot(t,e),new ot(n,i),new ot(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Zr(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){let c=new ks(t,e,n,i,r,a,o,l);if(this.curves.length>0){let f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Hs=class extends $r{constructor(t){super(t),this.uuid=Js(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new $r().fromJSON(i))}return this}};function nm(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=Hf(s,0,i,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=om(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,f=l;for(let u=e;u<i;u+=e){let d=s[u],m=s[u+1];d<o&&(o=d),m<l&&(l=m),d>h&&(h=d),m>f&&(f=m)}c=Math.max(h-o,f-l),c=c!==0?32767/c:0}return Jr(r,a,e,o,l,c,0),a}function Hf(s,t,e,n,i){let r;if(i===_m(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=Xu(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Xu(a/n|0,s[a],s[a+1],r);return r&&Gs(r,r.next)&&(jr(r),r=r.next),r}function rs(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Gs(e,e.next)||Pe(e.prev,e,e.next)===0)){if(jr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Jr(s,t,e,n,i,r,a){if(!s)return;!a&&r&&fm(s,n,i,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?sm(s,n,i,r):im(s)){t.push(l.i,s.i,c.i),jr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=rm(rs(s),t),Jr(s,t,e,n,i,r,2)):a===2&&am(s,t,e,n,i,r):Jr(rs(s),t,e,n,i,r,1);break}}}function im(s){let t=s.prev,e=s,n=s.next;if(Pe(t,e,n)>=0)return!1;let i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),f=Math.min(o,l,c),u=Math.max(i,r,a),d=Math.max(o,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=u&&m.y>=f&&m.y<=d&&br(i,o,r,l,a,c,m.x,m.y)&&Pe(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function sm(s,t,e,n){let i=s.prev,r=s,a=s.next;if(Pe(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,f=r.y,u=a.y,d=Math.min(o,l,c),m=Math.min(h,f,u),y=Math.max(o,l,c),g=Math.max(h,f,u),p=Jc(d,m,t,e,n),v=Jc(y,g,t,e,n),S=s.prevZ,_=s.nextZ;for(;S&&S.z>=p&&_&&_.z<=v;){if(S.x>=d&&S.x<=y&&S.y>=m&&S.y<=g&&S!==i&&S!==a&&br(o,h,l,f,c,u,S.x,S.y)&&Pe(S.prev,S,S.next)>=0||(S=S.prevZ,_.x>=d&&_.x<=y&&_.y>=m&&_.y<=g&&_!==i&&_!==a&&br(o,h,l,f,c,u,_.x,_.y)&&Pe(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;S&&S.z>=p;){if(S.x>=d&&S.x<=y&&S.y>=m&&S.y<=g&&S!==i&&S!==a&&br(o,h,l,f,c,u,S.x,S.y)&&Pe(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;_&&_.z<=v;){if(_.x>=d&&_.x<=y&&_.y>=m&&_.y<=g&&_!==i&&_!==a&&br(o,h,l,f,c,u,_.x,_.y)&&Pe(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function rm(s,t){let e=s;do{let n=e.prev,i=e.next.next;!Gs(n,i)&&Vf(n,e,e.next,i)&&Kr(n,i)&&Kr(i,n)&&(t.push(n.i,e.i,i.i),jr(e),jr(e.next),e=s=i),e=e.next}while(e!==s);return rs(e)}function am(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&mm(a,o)){let l=Wf(a,o);a=rs(a,a.next),l=rs(l,l.next),Jr(a,t,e,n,i,r,0),Jr(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function om(s,t,e,n){let i=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Hf(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(pm(c))}i.sort(lm);for(let r=0;r<i.length;r++)e=cm(i[r],e);return e}function lm(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function cm(s,t){let e=hm(s,t);if(!e)return t;let n=Wf(e,s);return rs(n,n.next),rs(e,e.next)}function hm(s,t){let e=t,n=s.x,i=s.y,r=-1/0,a;if(Gs(s,e))return e;do{if(Gs(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let f=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Gf(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){let f=Math.abs(i-e.y)/(n-e.x);Kr(e,s)&&(f<h||f===h&&(e.x>a.x||e.x===a.x&&um(a,e)))&&(a=e,h=f)}e=e.next}while(e!==o);return a}function um(s,t){return Pe(s.prev,s,t.prev)<0&&Pe(t.next,s,s.next)<0}function fm(s,t,e,n){let i=s;do i.z===0&&(i.z=Jc(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,dm(i)}function dm(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function Jc(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function pm(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Gf(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function br(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&Gf(s,t,e,n,i,r,a,o)}function mm(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!gm(s,t)&&(Kr(s,t)&&Kr(t,s)&&xm(s,t)&&(Pe(s.prev,s,t.prev)||Pe(s,t.prev,t))||Gs(s,t)&&Pe(s.prev,s,s.next)>0&&Pe(t.prev,t,t.next)>0)}function Pe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Gs(s,t){return s.x===t.x&&s.y===t.y}function Vf(s,t,e,n){let i=ro(Pe(s,t,e)),r=ro(Pe(s,t,n)),a=ro(Pe(e,n,s)),o=ro(Pe(e,n,t));return!!(i!==r&&a!==o||i===0&&so(s,e,t)||r===0&&so(s,n,t)||a===0&&so(e,s,n)||o===0&&so(e,t,n))}function so(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ro(s){return s>0?1:s<0?-1:0}function gm(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Vf(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Kr(s,t){return Pe(s.prev,s,s.next)<0?Pe(s,t,s.next)>=0&&Pe(s,s.prev,t)>=0:Pe(s,t,s.prev)<0||Pe(s,s.next,t)<0}function xm(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Wf(s,t){let e=Kc(s.i,s.x,s.y),n=Kc(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Xu(s,t,e,n){let i=Kc(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function jr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Kc(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function _m(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var jc=class{static triangulate(t,e,n=2){return nm(t,e,n)}},ns=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];qu(t),Yu(n,t);let a=t.length;e.forEach(qu);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Yu(n,e[l]);let o=jc.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function qu(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Yu(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Qr=class s extends Ee{constructor(t=new Hs([new ot(.5,.5),new ot(-.5,.5),new ot(-.5,-.5),new ot(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new ie(i,3)),this.setAttribute("uv",new ie(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:d-.1,y=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,p=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:ym,S,_=!1,b,w,x,M;if(p){S=p.getSpacedPoints(h),_=!0,u=!1;let nt=p.isCatmullRomCurve3?p.closed:!1;b=p.computeFrenetFrames(h,nt),w=new U,x=new U,M=new U}u||(g=0,d=0,m=0,y=0);let R=o.extractPoints(c),T=R.shape,I=R.holes;if(!ns.isClockWise(T)){T=T.reverse();for(let nt=0,ut=I.length;nt<ut;nt++){let lt=I[nt];ns.isClockWise(lt)&&(I[nt]=lt.reverse())}}function z(nt){let lt=10000000000000001e-36,Et=nt[0];for(let _t=1;_t<=nt.length;_t++){let $t=_t%nt.length,Dt=nt[$t],ae=Dt.x-Et.x,oe=Dt.y-Et.y,pe=ae*ae+oe*oe,O=Math.max(Math.abs(Dt.x),Math.abs(Dt.y),Math.abs(Et.x),Math.abs(Et.y)),Oe=lt*O*O;if(pe<=Oe){nt.splice($t,1),_t--;continue}Et=Dt}}z(T),I.forEach(z);let P=I.length,B=T;for(let nt=0;nt<P;nt++){let ut=I[nt];T=T.concat(ut)}function W(nt,ut,lt){return ut||Gt("ExtrudeGeometry: vec does not exist"),nt.clone().addScaledVector(ut,lt)}let k=T.length;function it(nt,ut,lt){let Et,_t,$t,Dt=nt.x-ut.x,ae=nt.y-ut.y,oe=lt.x-nt.x,pe=lt.y-nt.y,O=Dt*Dt+ae*ae,Oe=Dt*pe-ae*oe;if(Math.abs(Oe)>Number.EPSILON){let te=Math.sqrt(O),_e=Math.sqrt(oe*oe+pe*pe),mt=ut.x-ae/te,De=ut.y+Dt/te,zt=lt.x-pe/_e,Vt=lt.y+oe/_e,C=((zt-mt)*pe-(Vt-De)*oe)/(Dt*pe-ae*oe);Et=mt+Dt*C-nt.x,_t=De+ae*C-nt.y;let E=Et*Et+_t*_t;if(E<=2)return new ot(Et,_t);$t=Math.sqrt(E/2)}else{let te=!1;Dt>Number.EPSILON?oe>Number.EPSILON&&(te=!0):Dt<-Number.EPSILON?oe<-Number.EPSILON&&(te=!0):Math.sign(ae)===Math.sign(pe)&&(te=!0),te?(Et=-ae,_t=Dt,$t=Math.sqrt(O)):(Et=Dt,_t=ae,$t=Math.sqrt(O/2))}return new ot(Et/$t,_t/$t)}let X=[];for(let nt=0,ut=B.length,lt=ut-1,Et=nt+1;nt<ut;nt++,lt++,Et++)lt===ut&&(lt=0),Et===ut&&(Et=0),X[nt]=it(B[nt],B[lt],B[Et]);let tt=[],Q,St=X.concat();for(let nt=0,ut=P;nt<ut;nt++){let lt=I[nt];Q=[];for(let Et=0,_t=lt.length,$t=_t-1,Dt=Et+1;Et<_t;Et++,$t++,Dt++)$t===_t&&($t=0),Dt===_t&&(Dt=0),Q[Et]=it(lt[Et],lt[$t],lt[Dt]);tt.push(Q),St=St.concat(Q)}let Nt;if(g===0)Nt=ns.triangulateShape(B,I);else{let nt=[],ut=[];for(let lt=0;lt<g;lt++){let Et=lt/g,_t=d*Math.cos(Et*Math.PI/2),$t=m*Math.sin(Et*Math.PI/2)+y;for(let Dt=0,ae=B.length;Dt<ae;Dt++){let oe=W(B[Dt],X[Dt],$t);Bt(oe.x,oe.y,-_t),Et===0&&nt.push(oe)}for(let Dt=0,ae=P;Dt<ae;Dt++){let oe=I[Dt];Q=tt[Dt];let pe=[];for(let O=0,Oe=oe.length;O<Oe;O++){let te=W(oe[O],Q[O],$t);Bt(te.x,te.y,-_t),Et===0&&pe.push(te)}Et===0&&ut.push(pe)}}Nt=ns.triangulateShape(nt,ut)}let $=Nt.length,yt=m+y;for(let nt=0;nt<k;nt++){let ut=u?W(T[nt],St[nt],yt):T[nt];_?(x.copy(b.normals[0]).multiplyScalar(ut.x),w.copy(b.binormals[0]).multiplyScalar(ut.y),M.copy(S[0]).add(x).add(w),Bt(M.x,M.y,M.z)):Bt(ut.x,ut.y,0)}for(let nt=1;nt<=h;nt++)for(let ut=0;ut<k;ut++){let lt=u?W(T[ut],St[ut],yt):T[ut];_?(x.copy(b.normals[nt]).multiplyScalar(lt.x),w.copy(b.binormals[nt]).multiplyScalar(lt.y),M.copy(S[nt]).add(x).add(w),Bt(M.x,M.y,M.z)):Bt(lt.x,lt.y,f/h*nt)}for(let nt=g-1;nt>=0;nt--){let ut=nt/g,lt=d*Math.cos(ut*Math.PI/2),Et=m*Math.sin(ut*Math.PI/2)+y;for(let _t=0,$t=B.length;_t<$t;_t++){let Dt=W(B[_t],X[_t],Et);Bt(Dt.x,Dt.y,f+lt)}for(let _t=0,$t=I.length;_t<$t;_t++){let Dt=I[_t];Q=tt[_t];for(let ae=0,oe=Dt.length;ae<oe;ae++){let pe=W(Dt[ae],Q[ae],Et);_?Bt(pe.x,pe.y+S[h-1].y,S[h-1].x+lt):Bt(pe.x,pe.y,f+lt)}}}Rt(),Ot();function Rt(){let nt=i.length/3;if(u){let ut=0,lt=k*ut;for(let Et=0;Et<$;Et++){let _t=Nt[Et];Se(_t[2]+lt,_t[1]+lt,_t[0]+lt)}ut=h+g*2,lt=k*ut;for(let Et=0;Et<$;Et++){let _t=Nt[Et];Se(_t[0]+lt,_t[1]+lt,_t[2]+lt)}}else{for(let ut=0;ut<$;ut++){let lt=Nt[ut];Se(lt[2],lt[1],lt[0])}for(let ut=0;ut<$;ut++){let lt=Nt[ut];Se(lt[0]+k*h,lt[1]+k*h,lt[2]+k*h)}}n.addGroup(nt,i.length/3-nt,0)}function Ot(){let nt=i.length/3,ut=0;vt(B,ut),ut+=B.length;for(let lt=0,Et=I.length;lt<Et;lt++){let _t=I[lt];vt(_t,ut),ut+=_t.length}n.addGroup(nt,i.length/3-nt,1)}function vt(nt,ut){let lt=nt.length;for(;--lt>=0;){let Et=lt,_t=lt-1;_t<0&&(_t=nt.length-1);for(let $t=0,Dt=h+g*2;$t<Dt;$t++){let ae=k*$t,oe=k*($t+1),pe=ut+Et+ae,O=ut+_t+ae,Oe=ut+_t+oe,te=ut+Et+oe;kt(pe,O,Oe,te)}}}function Bt(nt,ut,lt){l.push(nt),l.push(ut),l.push(lt)}function Se(nt,ut,lt){Qt(nt),Qt(ut),Qt(lt);let Et=i.length/3,_t=v.generateTopUV(n,i,Et-3,Et-2,Et-1);re(_t[0]),re(_t[1]),re(_t[2])}function kt(nt,ut,lt,Et){Qt(nt),Qt(ut),Qt(Et),Qt(ut),Qt(lt),Qt(Et);let _t=i.length/3,$t=v.generateSideWallUV(n,i,_t-6,_t-3,_t-2,_t-1);re($t[0]),re($t[1]),re($t[3]),re($t[1]),re($t[2]),re($t[3])}function Qt(nt){i.push(l[nt*3+0]),i.push(l[nt*3+1]),i.push(l[nt*3+2])}function re(nt){r.push(nt.x),r.push(nt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return vm(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new $c[i.type]().fromJSON(i)),new s(n,t.options)}},ym={generateTopUV:function(s,t,e,n,i){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new ot(r,a),new ot(o,l),new ot(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],f=t[n*3+2],u=t[i*3],d=t[i*3+1],m=t[i*3+2],y=t[r*3],g=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new ot(a,1-l),new ot(c,1-f),new ot(u,1-m),new ot(y,1-p)]:[new ot(o,1-l),new ot(h,1-f),new ot(d,1-m),new ot(g,1-p)]}};function vm(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ta=class s extends Ee{constructor(t=[new ot(0,-.5),new ot(.5,0),new ot(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ee(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,f=new U,u=new ot,d=new U,m=new U,y=new U,g=0,p=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:g=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,d.x=p*1,d.y=-g,d.z=p*0,y.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:y.normalize(),l.push(y.x,y.y,y.z);break;default:g=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,d.x=p*1,d.y=-g,d.z=p*0,m.copy(d),d.x+=y.x,d.y+=y.y,d.z+=y.z,d.normalize(),l.push(d.x,d.y,d.z),y.copy(m)}for(let v=0;v<=e;v++){let S=n+v*h*i,_=Math.sin(S),b=Math.cos(S);for(let w=0;w<=t.length-1;w++){f.x=t[w].x*_,f.y=t[w].y,f.z=t[w].x*b,a.push(f.x,f.y,f.z),u.x=v/e,u.y=w/(t.length-1),o.push(u.x,u.y);let x=l[3*w+0]*_,M=l[3*w+1],R=l[3*w+0]*b;c.push(x,M,R)}}for(let v=0;v<e;v++)for(let S=0;S<t.length-1;S++){let _=S+v*t.length,b=_,w=_+t.length,x=_+t.length+1,M=_+1;r.push(b,w,M),r.push(x,M,w)}this.setIndex(r),this.setAttribute("position",new ie(a,3)),this.setAttribute("uv",new ie(o,2)),this.setAttribute("normal",new ie(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}};var Vn=class s extends Ee{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,f=t/o,u=e/l,d=[],m=[],y=[],g=[];for(let p=0;p<h;p++){let v=p*u-a;for(let S=0;S<c;S++){let _=S*f-r;m.push(_,-v,0),y.push(0,0,1),g.push(S/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<o;v++){let S=v+c*p,_=v+c*(p+1),b=v+1+c*(p+1),w=v+1+c*p;d.push(S,_,w),d.push(_,b,w)}this.setIndex(d),this.setAttribute("position",new ie(m,3)),this.setAttribute("normal",new ie(y,3)),this.setAttribute("uv",new ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var wn=class s extends Ee{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],f=new U,u=new U,d=[],m=[],y=[],g=[];for(let p=0;p<=n;p++){let v=[],S=p/n,_=a+S*o,b=t*Math.cos(_),w=Math.sqrt(t*t-b*b),x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let M=0;M<=e;M++){let R=M/e,T=i+R*r;f.x=-w*Math.cos(T),f.y=b,f.z=w*Math.sin(T),m.push(f.x,f.y,f.z),u.copy(f).normalize(),y.push(u.x,u.y,u.z),g.push(R+x,1-S),v.push(c++)}h.push(v)}for(let p=0;p<n;p++)for(let v=0;v<e;v++){let S=h[p][v+1],_=h[p][v],b=h[p+1][v],w=h[p+1][v+1];(p!==0||a>0)&&d.push(S,_,w),(p!==n-1||l<Math.PI)&&d.push(_,b,w)}this.setIndex(d),this.setAttribute("position",new ie(m,3)),this.setAttribute("normal",new ie(y,3)),this.setAttribute("uv",new ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Di=class s extends Ee{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],f=[],u=new U,d=new U,m=new U;for(let y=0;y<=n;y++){let g=a+y/n*o;for(let p=0;p<=i;p++){let v=p/i*r;d.x=(t+e*Math.cos(g))*Math.cos(v),d.y=(t+e*Math.cos(g))*Math.sin(v),d.z=e*Math.sin(g),c.push(d.x,d.y,d.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),m.subVectors(d,u).normalize(),h.push(m.x,m.y,m.z),f.push(p/i),f.push(y/n)}}for(let y=1;y<=n;y++)for(let g=1;g<=i;g++){let p=(i+1)*y+g-1,v=(i+1)*(y-1)+g-1,S=(i+1)*(y-1)+g,_=(i+1)*y+g;l.push(p,v,_),l.push(v,S,_)}this.setIndex(l),this.setAttribute("position",new ie(c,3)),this.setAttribute("normal",new ie(h,3)),this.setAttribute("uv",new ie(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function us(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(Zu(i))i.isRenderTargetTexture?(Ht("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(Zu(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function cn(s){let t={};for(let e=0;e<s.length;e++){let n=us(s[e]);for(let i in n)t[i]=n[i]}return t}function Zu(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Mm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Ah(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ue.workingColorSpace}var Xf={clone:us,merge:cn},bm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,en=class extends ti{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bm,this.fragmentShader=Sm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=us(t.uniforms),this.uniformsGroups=Mm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new At().setHex(i.value);break;case"v2":this.uniforms[n].value=new ot().fromArray(i.value);break;case"v3":this.uniforms[n].value=new U().fromArray(i.value);break;case"v4":this.uniforms[n].value=new Re().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Xt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new ne().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Do=class extends en{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Le=class extends ti{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new At(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new At(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=da,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Wn=class extends ti{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new At(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new At(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=da,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.combine=$o,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Uo=class extends ti{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Tf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Fo=class extends ti{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Is(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function ao(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Ui=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Oo=class extends Ui{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xc,endingEnd:Xc}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case qc:r=t,o=2*e-n;break;case Yc:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case qc:a=t,l=2*n-e;break;case Yc:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,m=(n-e)/(i-e),y=m*m,g=y*m,p=-u*g+2*u*y-u*m,v=(1+u)*g+(-1.5-2*u)*y+(-.5+u)*m+1,S=(-1-d)*g+(1.5+d)*y+.5*m,_=d*g-d*y;for(let b=0;b!==o;++b)r[b]=p*a[h+b]+v*a[c+b]+S*a[l+b]+_*a[f+b];return r}},Bo=class extends Ui{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}},zo=class extends Ui{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},ko=class extends Ui{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let m=(n-e)/(i-e),y=1-m;for(let g=0;g!==o;++g)r[g]=a[c+g]*y+a[l+g]*m;return r}let u=o*2,d=t-1;for(let m=0;m!==o;++m){let y=a[c+m],g=a[l+m],p=d*u+m*2,v=f[p],S=f[p+1],_=t*u+m*2,b=h[_],w=h[_+1],x=Em(n,e,v,b,i);r[m]=qf(x,y,S,w,g)}return r}};function qf(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function wm(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function Em(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=qf(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=wm(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var En=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Is(e,this.TimeBufferType),this.values=Is(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Is(t.times,Array),values:Is(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),ao(t.settings)&&(n.settings={inTangents:Is(t.settings.inTangents,Array),outTangents:Is(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new zo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Bo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Oo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ko(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Tr:e=this.InterpolantFactoryMethodDiscrete;break;case vo:e=this.InterpolantFactoryMethodLinear;break;case co:e=this.InterpolantFactoryMethodSmooth;break;case Wc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ht("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Tr;case this.InterpolantFactoryMethodLinear:return vo;case this.InterpolantFactoryMethodSmooth:return co;case this.InterpolantFactoryMethodBezier:return Wc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;ao(this.settings)&&($u(this.settings.inTangents,t),$u(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;ao(this.settings)&&(Ju(this.settings.inTangents,t),Ju(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Gt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Gt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Gt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Gt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&Tp(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Gt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===co,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let f=o*n,u=f-n,d=f+n;for(let m=0;m!==n;++m){let y=e[f+m];if(y!==e[u+m]||y!==e[d+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,ao(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function $u(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function Ju(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=vo;var Fi=class extends En{constructor(t,e,n){super(t,e,n)}};Fi.prototype.ValueTypeName="bool";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=Tr;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ho=class extends En{constructor(t,e,n,i){super(t,e,n,i)}};Ho.prototype.ValueTypeName="color";var Go=class extends En{constructor(t,e,n,i){super(t,e,n,i)}};Go.prototype.ValueTypeName="number";var Vo=class extends Ui{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)on.slerpFlat(r,0,a,c-o,a,c,l);return r}},ea=class extends En{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Vo(this.times,this.values,this.getValueSize(),t)}};ea.prototype.ValueTypeName="quaternion";ea.prototype.InterpolantFactoryMethodSmooth=void 0;var Oi=class extends En{constructor(t,e,n){super(t,e,n)}};Oi.prototype.ValueTypeName="string";Oi.prototype.ValueBufferType=Array;Oi.prototype.DefaultInterpolation=Tr;Oi.prototype.InterpolantFactoryMethodLinear=void 0;Oi.prototype.InterpolantFactoryMethodSmooth=void 0;var Wo=class extends En{constructor(t,e,n,i){super(t,e,n,i)}};Wo.prototype.ValueTypeName="vector";var Xo=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],m=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Yf=new Xo,qo=class{constructor(t){this.manager=t!==void 0?t:Yf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};qo.DEFAULT_MATERIAL_NAME="__DEFAULT";var na=class extends tn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new At(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Vs=class extends na{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new At(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Vc=new ne,Ku=new U,ju=new U,Yo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ot(512,512),this.mapType=xn,this.map=null,this.mapPass=null,this.matrix=new ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Li,this._frameExtents=new ot(1,1),this._viewportCount=1,this._viewports=[new Re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Ku.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ku),ju.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ju),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Vc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Vc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===Us||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Vc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},oo=new U,lo=new on,Kn=new U,ia=class extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ne,this.projectionMatrix=new ne,this.projectionMatrixInverse=new ne,this.coordinateSystem=Rn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(oo,lo,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(oo,lo,Kn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(oo,lo,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(oo,lo,Kn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ii=new U,Qu=new ot,tf=new ot,Ze=class extends ia{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Mo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(yc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Mo*2*Math.atan(Math.tan(yc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ii.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ii.x,Ii.y).multiplyScalar(-t/Ii.z),Ii.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ii.x,Ii.y).multiplyScalar(-t/Ii.z)}getViewSize(t,e){return this.getViewBounds(t,Qu,tf),e.subVectors(tf,Qu)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(yc*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var sa=class extends ia{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Qc=class extends Yo{constructor(){super(new sa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ws=class extends na{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.shadow=new Qc}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Ps=-90,Ls=1,Xs=class extends tn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Ze(Ps,Ls,t,e);i.layers=this.layers,this.add(i);let r=new Ze(Ps,Ls,t,e);r.layers=this.layers,this.add(r);let a=new Ze(Ps,Ls,t,e);a.layers=this.layers,this.add(a);let o=new Ze(Ps,Ls,t,e);o.layers=this.layers,this.add(o);let l=new Ze(Ps,Ls,t,e);l.layers=this.layers,this.add(l);let c=new Ze(Ps,Ls,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Rn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Us)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Zo=class extends Ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Rh="\\[\\]\\.:\\/",Tm=new RegExp("["+Rh+"]","g"),Ch="[^"+Rh+"]",Am="[^"+Rh.replace("\\.","")+"]",Rm=/((?:WC+[\/:])*)/.source.replace("WC",Ch),Cm=/(WCOD+)?/.source.replace("WCOD",Am),Im=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ch),Pm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ch),Lm=new RegExp("^"+Rm+Cm+Im+Pm+"$"),Nm=["material","materials","bones","map"],th=class{constructor(t,e,n){let i=n||we.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},we=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Tm,"")}static parseTrackName(t){let e=Lm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Nm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ht("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Gt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Gt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Gt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Gt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Gt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Gt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Gt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Gt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Gt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Gt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};we.Composite=th;we.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};we.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};we.prototype.GetterByBindingType=[we.prototype._getValue_direct,we.prototype._getValue_array,we.prototype._getValue_arrayElement,we.prototype._getValue_toArray];we.prototype.SetterByBindingTypeAndVersioning=[[we.prototype._setValue_direct,we.prototype._setValue_direct_setNeedsUpdate,we.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[we.prototype._setValue_array,we.prototype._setValue_array_setNeedsUpdate,we.prototype._setValue_array_setMatrixWorldNeedsUpdate],[we.prototype._setValue_arrayElement,we.prototype._setValue_arrayElement_setNeedsUpdate,we.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[we.prototype._setValue_fromArray,we.prototype._setValue_fromArray_setNeedsUpdate,we.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var yy=new Float32Array(1);var eh=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};function Ih(s,t,e,n){let i=Dm(n);switch(e){case _h:return s*t;case nl:return s*t/i.components*i.byteLength;case il:return s*t/i.components*i.byteLength;case zi:return s*t*2/i.components*i.byteLength;case sl:return s*t*2/i.components*i.byteLength;case yh:return s*t*3/i.components*i.byteLength;case Yn:return s*t*4/i.components*i.byteLength;case rl:return s*t*4/i.components*i.byteLength;case oa:case la:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ca:case ha:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ol:case cl:return Math.max(s,16)*Math.max(t,8)/4;case al:case ll:return Math.max(s,8)*Math.max(t,8)/2;case hl:case ul:case dl:case pl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case fl:case ua:case ml:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case gl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case xl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case _l:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case yl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case vl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Ml:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case bl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case wl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case El:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Tl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Al:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Rl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Cl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Il:case Pl:case Ll:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Nl:case Dl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case fa:case Ul:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Dm(s){switch(s){case xn:case ph:return{byteLength:1,components:1};case $s:case mh:case qn:return{byteLength:2,components:1};case tl:case el:return{byteLength:2,components:4};case Xn:case Qo:case Ln:return{byteLength:4,components:1};case gh:case xh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ht("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function md(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Gm(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,f=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let h=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,h);else{f.sort((d,m)=>d.start-m.start);let u=0;for(let d=1;d<f.length;d++){let m=f[u],y=f[d];y.start<=m.start+m.count+1?m.count=Math.max(m.count,y.start+y.count-m.start):(++u,f[u]=y)}f.length=u+1;for(let d=0,m=f.length;d<m;d++){let y=f[d];s.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Vm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Wm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Xm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ym=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Zm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$m=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Jm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Km=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,jm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Qm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,t0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,e0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,n0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,i0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,s0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,r0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,a0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,o0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,l0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,c0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,h0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,u0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,f0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,d0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,p0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,m0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,g0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,x0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,_0="gl_FragColor = linearToOutputTexel( gl_FragColor );",y0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,v0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,M0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,b0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,S0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,w0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,E0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,T0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,A0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,R0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,C0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,I0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,P0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,L0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,N0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,D0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,U0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,F0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,O0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,B0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,z0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,k0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,H0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,G0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,V0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,W0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,X0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,q0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Y0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Z0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,J0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,K0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,j0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Q0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,eg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ng=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ig=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,rg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ag=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,og=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,lg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ug=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,fg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,dg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,pg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,mg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,gg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,xg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,_g=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,yg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Mg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Eg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Tg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ag=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Rg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Cg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ig=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Lg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ng=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Dg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ug=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Fg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Og=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Hg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Gg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Vg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xg=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Yg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,$g=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Jg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Kg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,jg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Qg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,t1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,e1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,n1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,i1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,r1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,a1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,o1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,c1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,h1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,u1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,f1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,d1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,p1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,m1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,x1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,y1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,v1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,M1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,jt={alphahash_fragment:Vm,alphahash_pars_fragment:Wm,alphamap_fragment:Xm,alphamap_pars_fragment:qm,alphatest_fragment:Ym,alphatest_pars_fragment:Zm,aomap_fragment:$m,aomap_pars_fragment:Jm,batching_pars_vertex:Km,batching_vertex:jm,begin_vertex:Qm,beginnormal_vertex:t0,bsdfs:e0,iridescence_fragment:n0,bumpmap_pars_fragment:i0,clipping_planes_fragment:s0,clipping_planes_pars_fragment:r0,clipping_planes_pars_vertex:a0,clipping_planes_vertex:o0,color_fragment:l0,color_pars_fragment:c0,color_pars_vertex:h0,color_vertex:u0,common:f0,defaultnormal_vertex:d0,displacementmap_pars_vertex:p0,displacementmap_vertex:m0,emissivemap_fragment:g0,emissivemap_pars_fragment:x0,colorspace_fragment:_0,colorspace_pars_fragment:y0,envmap_fragment:v0,envmap_common_pars_fragment:M0,envmap_pars_fragment:b0,envmap_pars_vertex:S0,envmap_physical_pars_fragment:D0,envmap_vertex:w0,fog_vertex:E0,fog_pars_vertex:T0,fog_fragment:A0,fog_pars_fragment:R0,gradientmap_pars_fragment:C0,lightmap_pars_fragment:I0,lights_lambert_fragment:P0,lights_lambert_pars_fragment:L0,lights_pars_begin:N0,lights_toon_fragment:U0,lights_toon_pars_fragment:F0,lights_phong_fragment:O0,lights_phong_pars_fragment:B0,lights_physical_fragment:z0,lights_physical_pars_fragment:k0,lights_fragment_begin:H0,lights_fragment_maps:G0,lights_fragment_end:V0,lightprobes_pars_fragment:W0,logdepthbuf_fragment:X0,logdepthbuf_pars_fragment:q0,logdepthbuf_pars_vertex:Y0,logdepthbuf_vertex:Z0,map_fragment:$0,map_pars_fragment:J0,map_particle_fragment:K0,map_particle_pars_fragment:j0,metalnessmap_fragment:Q0,metalnessmap_pars_fragment:tg,morphinstance_vertex:eg,morphcolor_vertex:ng,morphnormal_vertex:ig,morphtarget_pars_vertex:sg,morphtarget_vertex:rg,normal_fragment_begin:ag,normal_fragment_maps:og,normal_pars_fragment:lg,normal_pars_vertex:cg,normal_vertex:hg,normalmap_pars_fragment:ug,clearcoat_normal_fragment_begin:fg,clearcoat_normal_fragment_maps:dg,clearcoat_pars_fragment:pg,iridescence_pars_fragment:mg,opaque_fragment:gg,packing:xg,premultiplied_alpha_fragment:_g,project_vertex:yg,dithering_fragment:vg,dithering_pars_fragment:Mg,roughnessmap_fragment:bg,roughnessmap_pars_fragment:Sg,shadowmap_pars_fragment:wg,shadowmap_pars_vertex:Eg,shadowmap_vertex:Tg,shadowmask_pars_fragment:Ag,skinbase_vertex:Rg,skinning_pars_vertex:Cg,skinning_vertex:Ig,skinnormal_vertex:Pg,specularmap_fragment:Lg,specularmap_pars_fragment:Ng,tonemapping_fragment:Dg,tonemapping_pars_fragment:Ug,transmission_fragment:Fg,transmission_pars_fragment:Og,uv_pars_fragment:Bg,uv_pars_vertex:zg,uv_vertex:kg,worldpos_vertex:Hg,background_vert:Gg,background_frag:Vg,backgroundCube_vert:Wg,backgroundCube_frag:Xg,cube_vert:qg,cube_frag:Yg,depth_vert:Zg,depth_frag:$g,distance_vert:Jg,distance_frag:Kg,equirect_vert:jg,equirect_frag:Qg,linedashed_vert:t1,linedashed_frag:e1,meshbasic_vert:n1,meshbasic_frag:i1,meshlambert_vert:s1,meshlambert_frag:r1,meshmatcap_vert:a1,meshmatcap_frag:o1,meshnormal_vert:l1,meshnormal_frag:c1,meshphong_vert:h1,meshphong_frag:u1,meshphysical_vert:f1,meshphysical_frag:d1,meshtoon_vert:p1,meshtoon_frag:m1,points_vert:g1,points_frag:x1,shadow_vert:_1,shadow_frag:y1,sprite_vert:v1,sprite_frag:M1},bt={common:{diffuse:{value:new At(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new At(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new At(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new At(16777215)},opacity:{value:1},center:{value:new ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},ii={basic:{uniforms:cn([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.fog]),vertexShader:jt.meshbasic_vert,fragmentShader:jt.meshbasic_frag},lambert:{uniforms:cn([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,bt.lights,{emissive:{value:new At(0)},envMapIntensity:{value:1}}]),vertexShader:jt.meshlambert_vert,fragmentShader:jt.meshlambert_frag},phong:{uniforms:cn([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,bt.lights,{emissive:{value:new At(0)},specular:{value:new At(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:jt.meshphong_vert,fragmentShader:jt.meshphong_frag},standard:{uniforms:cn([bt.common,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.roughnessmap,bt.metalnessmap,bt.fog,bt.lights,{emissive:{value:new At(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag},toon:{uniforms:cn([bt.common,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.gradientmap,bt.fog,bt.lights,{emissive:{value:new At(0)}}]),vertexShader:jt.meshtoon_vert,fragmentShader:jt.meshtoon_frag},matcap:{uniforms:cn([bt.common,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,{matcap:{value:null}}]),vertexShader:jt.meshmatcap_vert,fragmentShader:jt.meshmatcap_frag},points:{uniforms:cn([bt.points,bt.fog]),vertexShader:jt.points_vert,fragmentShader:jt.points_frag},dashed:{uniforms:cn([bt.common,bt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:jt.linedashed_vert,fragmentShader:jt.linedashed_frag},depth:{uniforms:cn([bt.common,bt.displacementmap]),vertexShader:jt.depth_vert,fragmentShader:jt.depth_frag},normal:{uniforms:cn([bt.common,bt.bumpmap,bt.normalmap,bt.displacementmap,{opacity:{value:1}}]),vertexShader:jt.meshnormal_vert,fragmentShader:jt.meshnormal_frag},sprite:{uniforms:cn([bt.sprite,bt.fog]),vertexShader:jt.sprite_vert,fragmentShader:jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:jt.background_vert,fragmentShader:jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:jt.backgroundCube_vert,fragmentShader:jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:jt.cube_vert,fragmentShader:jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:jt.equirect_vert,fragmentShader:jt.equirect_frag},distance:{uniforms:cn([bt.common,bt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:jt.distance_vert,fragmentShader:jt.distance_frag},shadow:{uniforms:cn([bt.lights,bt.fog,{color:{value:new At(0)},opacity:{value:1}}]),vertexShader:jt.shadow_vert,fragmentShader:jt.shadow_frag}};ii.physical={uniforms:cn([ii.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new At(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new At(0)},specularColor:{value:new At(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag};var Fl={r:0,b:0,g:0},b1=new ne,gd=new Xt;gd.set(-1,0,0,0,1,0,0,0,1);function S1(s,t,e,n,i,r){let a=new At(0),o=i===!0?0:1,l,c,h=null,f=0,u=null;function d(v){let S=v.isScene===!0?v.background:null;if(S&&S.isTexture){let _=v.backgroundBlurriness>0;S=t.get(S,_)}return S}function m(v){let S=!1,_=d(v);_===null?g(a,o):_&&_.isColor&&(g(_,1),S=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function y(v,S){let _=d(S);_&&_.isCubeTexture?(c===void 0&&(c=new ve(new Pn(1,1,1),new en({name:"BackgroundCubeMaterial",uniforms:us(ii.backgroundCube.uniforms),vertexShader:ii.backgroundCube.vertexShader,fragmentShader:ii.backgroundCube.fragmentShader,side:Je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,w,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(b1.makeRotationFromEuler(S.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(gd),c.material.toneMapped=ue.getTransfer(_.colorSpace)!==ge,(h!==_||f!==_.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,u=s.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new ve(new Vn(2,2),new en({name:"BackgroundMaterial",uniforms:us(ii.background.uniforms),vertexShader:ii.background.vertexShader,fragmentShader:ii.background.fragmentShader,side:Bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=ue.getTransfer(_.colorSpace)!==ge,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,u=s.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function g(v,S){v.getRGB(Fl,Ah(s)),e.buffers.color.setClear(Fl.r,Fl.g,Fl.b,S,r)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,S=1){a.set(v),o=S,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(v){o=v,g(a,o)},render:m,addToRenderList:y,dispose:p}}function w1(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,a=!1;function o(I,D,z,P,B){let W=!1,k=f(I,P,z,D);r!==k&&(r=k,c(r.object)),W=d(I,P,z,B),W&&m(I,P,z,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,_(I,D,z,P),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(I){return s.bindVertexArray(I)}function h(I){return s.deleteVertexArray(I)}function f(I,D,z,P){let B=P.wireframe===!0,W=n[D.id];W===void 0&&(W={},n[D.id]=W);let k=I.isInstancedMesh===!0?I.id:0,it=W[k];it===void 0&&(it={},W[k]=it);let X=it[z.id];X===void 0&&(X={},it[z.id]=X);let tt=X[B];return tt===void 0&&(tt=u(l()),X[B]=tt),tt}function u(I){let D=[],z=[],P=[];for(let B=0;B<e;B++)D[B]=0,z[B]=0,P[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:z,attributeDivisors:P,object:I,attributes:{},index:null}}function d(I,D,z,P){let B=r.attributes,W=D.attributes,k=0,it=z.getAttributes();for(let X in it)if(it[X].location>=0){let Q=B[X],St=W[X];if(St===void 0&&(X==="instanceMatrix"&&I.instanceMatrix&&(St=I.instanceMatrix),X==="instanceColor"&&I.instanceColor&&(St=I.instanceColor)),Q===void 0||Q.attribute!==St||St&&Q.data!==St.data)return!0;k++}return r.attributesNum!==k||r.index!==P}function m(I,D,z,P){let B={},W=D.attributes,k=0,it=z.getAttributes();for(let X in it)if(it[X].location>=0){let Q=W[X];Q===void 0&&(X==="instanceMatrix"&&I.instanceMatrix&&(Q=I.instanceMatrix),X==="instanceColor"&&I.instanceColor&&(Q=I.instanceColor));let St={};St.attribute=Q,Q&&Q.data&&(St.data=Q.data),B[X]=St,k++}r.attributes=B,r.attributesNum=k,r.index=P}function y(){let I=r.newAttributes;for(let D=0,z=I.length;D<z;D++)I[D]=0}function g(I){p(I,0)}function p(I,D){let z=r.newAttributes,P=r.enabledAttributes,B=r.attributeDivisors;z[I]=1,P[I]===0&&(s.enableVertexAttribArray(I),P[I]=1),B[I]!==D&&(s.vertexAttribDivisor(I,D),B[I]=D)}function v(){let I=r.newAttributes,D=r.enabledAttributes;for(let z=0,P=D.length;z<P;z++)D[z]!==I[z]&&(s.disableVertexAttribArray(z),D[z]=0)}function S(I,D,z,P,B,W,k){k===!0?s.vertexAttribIPointer(I,D,z,B,W):s.vertexAttribPointer(I,D,z,P,B,W)}function _(I,D,z,P){y();let B=P.attributes,W=z.getAttributes(),k=D.defaultAttributeValues;for(let it in W){let X=W[it];if(X.location>=0){let tt=B[it];if(tt===void 0&&(it==="instanceMatrix"&&I.instanceMatrix&&(tt=I.instanceMatrix),it==="instanceColor"&&I.instanceColor&&(tt=I.instanceColor)),tt!==void 0){let Q=tt.normalized,St=tt.itemSize,Nt=t.get(tt);if(Nt===void 0)continue;let $=Nt.buffer,yt=Nt.type,Rt=Nt.bytesPerElement,Ot=yt===s.INT||yt===s.UNSIGNED_INT||tt.gpuType===Qo;if(tt.isInterleavedBufferAttribute){let vt=tt.data,Bt=vt.isInterleavedBuffer===!0?vt.stride:vt.itemSize,Se=tt.offset;if(vt.isInstancedInterleavedBuffer||vt.isInstancedBufferAttribute){for(let kt=0;kt<X.locationSize;kt++)p(X.location+kt,vt.meshPerAttribute);I.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=vt.meshPerAttribute*vt.count)}else for(let kt=0;kt<X.locationSize;kt++)g(X.location+kt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let kt=0;kt<X.locationSize;kt++)S(X.location+kt,St/X.locationSize,yt,Q,Bt*Rt,(Se+St/X.locationSize*kt)*Rt,Ot)}else{if(tt.isInstancedBufferAttribute){for(let vt=0;vt<X.locationSize;vt++)p(X.location+vt,tt.meshPerAttribute);I.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let vt=0;vt<X.locationSize;vt++)g(X.location+vt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let vt=0;vt<X.locationSize;vt++)S(X.location+vt,St/X.locationSize,yt,Q,St*Rt,St/X.locationSize*vt*Rt,Ot)}}else if(k!==void 0){let Q=k[it];if(Q!==void 0)switch(Q.length){case 2:s.vertexAttrib2fv(X.location,Q);break;case 3:s.vertexAttrib3fv(X.location,Q);break;case 4:s.vertexAttrib4fv(X.location,Q);break;default:s.vertexAttrib1fv(X.location,Q)}}}}v()}function b(){R();for(let I in n){let D=n[I];for(let z in D){let P=D[z];for(let B in P){let W=P[B];for(let k in W)h(W[k].object),delete W[k];delete P[B]}}delete n[I]}}function w(I){if(n[I.id]===void 0)return;let D=n[I.id];for(let z in D){let P=D[z];for(let B in P){let W=P[B];for(let k in W)h(W[k].object),delete W[k];delete P[B]}}delete n[I.id]}function x(I){for(let D in n){let z=n[D];for(let P in z){let B=z[P];if(B[I.id]===void 0)continue;let W=B[I.id];for(let k in W)h(W[k].object),delete W[k];delete B[I.id]}}}function M(I){for(let D in n){let z=n[D],P=I.isInstancedMesh===!0?I.id:0,B=z[P];if(B!==void 0){for(let W in B){let k=B[W];for(let it in k)h(k[it].object),delete k[it];delete B[W]}delete z[P],Object.keys(z).length===0&&delete n[D]}}}function R(){T(),a=!0,r!==i&&(r=i,c(r.object))}function T(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:T,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:M,releaseStatesOfProgram:x,initAttributes:y,enableAttribute:g,disableUnusedAttributes:v}}function E1(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];e.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function T1(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(x){return!(x!==Yn&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let M=x===qn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==xn&&x!==Ln&&!M&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ht("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Ht("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Ht("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),b=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:v,maxVaryings:S,maxFragmentUniforms:_,maxSamples:b,samples:w}}function A1(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Hn,o=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||i;return i=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let m=f.clippingPlanes,y=f.clipIntersection,g=f.clipShadows,p=s.get(f);if(!i||m===null||m.length===0||r&&!g)r?h(null):c();else{let v=r?0:n,S=v*4,_=p.clippingState||null;l.value=_,_=h(m,u,S,d);for(let b=0;b!==S;++b)_[b]=e[b];p.clippingState=_,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,m){let y=f!==null?f.length:0,g=null;if(y!==0){if(g=l.value,m!==!0||g===null){let p=d+y*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<p)&&(g=new Float32Array(p));for(let S=0,_=d;S!==y;++S,_+=4)a.copy(f[S]).applyMatrix4(v,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,g}}var ga=class extends bn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new kr(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Pn(5,5,5),r=new en({name:"CubemapFromEquirect",uniforms:us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Je,blending:os});r.uniforms.tEquirect.value=e;let a=new ve(i,r),o=e.minFilter;return e.minFilter===_i&&(e.minFilter=pn),new Xs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},Zf=256,R1=3,C1=20,xd=256,_d=16,I1=3,P1=new U,L1=new At,js=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Xs(1,10,null),this._boxMesh=new ve(new Pn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=P1}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,m=l.autoClearStencil,y=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(t.background=l.getClearColor(L1));let g=new Xs(n,i,h);return g.position.copy(o),g.update(l,t),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=m,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Kf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Zf,zf(t))}_fromTexture(t,e){t.mapping===cs||t.mapping===Zs?this._setSize(t.image.length===0?Zf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=$f(t,!1,!1),n=Math.log2(t)-R1;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=$f(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===cs||t.mapping===Zs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Kf()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Jf()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=N1(),this._integrationMaterial=D1());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/_d);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-I1)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(xd*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=U1());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(t,0,n),i.envMap.value=t.texture,this._renderCube(r,0,n)}};function $f(s,t,e){return new ga(s,{minFilter:_i,generateMipmaps:t,type:qn,colorSpace:Ar,depthBuffer:e})}function xa(s,t,e){return new en({name:s,uniforms:t,vertexShader:jt.cube_vert,fragmentShader:e,side:Je,blending:os,depthTest:!1,depthWrite:!1})}function N1(){return xa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${xd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function D1(){return xa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:_d}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function U1(){return xa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${C1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Jf(){return xa("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Kf(){return xa("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function F1(s){let t=new WeakMap,e=new WeakMap,n=null;function i(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===Jo||d===Ko)if(t.has(u)){let m=t.get(u).texture;return o(m,u.mapping)}else{let m=u.image;if(m&&m.height>0){let y=new ga(m.height);return y.fromEquirectangularTexture(s,u),t.set(u,y),u.addEventListener("dispose",c),o(y.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,m=d===Jo||d===Ko,y=d===cs||d===Zs;if(m||y){let g=e.get(u),p=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==p)return n===null&&(n=new js(s)),g=m?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let v=u.image;return m&&v&&v.height>0||y&&v&&l(v)?(n===null&&(n=new js(s)),g=m?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function o(u,d){return d===Jo?u.mapping=cs:d===Ko&&(u.mapping=Zs),u}function l(u){let d=0,m=6;for(let y=0;y<m;y++)u[y]!==void 0&&d++;return d===m}function c(u){let d=u.target;d.removeEventListener("dispose",c);let m=t.get(d);m!==void 0&&(t.delete(d),m.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let m=e.get(d);m!==void 0&&(e.delete(d),m.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:f}}function O1(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Sr("WebGLRenderer: "+n+" extension not supported."),i}}}function B1(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(m=>delete i[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",o),delete i[m.id],a.unregister(m);let y=r.get(m);y&&(t.remove(y),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,y){return i[y.id]!==void 0||(y.addEventListener("dispose",o),i[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function h(m){let y=m.attributes;for(let g in y)t.update(y[g],s.ARRAY_BUFFER)}function f(m){let y=m.index,g=m.attributes.position,p=0;if(g===void 0)return;let v=y!==null?y.array.length:g.array.length/3-1,S=g.count>=65535?Ur:Dr,_=new S(Math.ceil(v/3)*6,1),b=_.array;if(y!==null){let x=y.array;p=y.version;for(let M=0,R=0;M<v;M+=3){let T=x[M+0],I=x[M+1],D=x[M+2];b[R++]=T,b[R++]=I,b[R++]=I,b[R++]=D,b[R++]=D,b[R++]=T}}else{p=g.version;for(let x=0,M=0;x<v;x+=3){let R=x+0,T=x+1,I=x+2;b[M++]=R,b[M++]=T,b[M++]=T,b[M++]=I,b[M++]=I,b[M++]=R}}_.version=p;let w=r.get(m);w&&t.remove(w),r.set(m,_)}function u(m){let y=r.get(m);if(y){let g=m.index;g!==null&&y.version<g.version&&f(m)}else f(m);return r.get(m)}function d(){for(let m in i){let y=i[m].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:u,dispose:d}}function z1(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){s.drawElements(n,u,r,f*a),e.update(u,n,1)}function c(f,u,d){d!==0&&(s.drawElementsInstanced(n,u,r,f*a,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let y=0;for(let g=0;g<d;g++)y+=u[g];e.update(y,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function k1(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Gt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function H1(s,t,e){let n=new WeakMap,i=new Re;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let R=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",R)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],S=0;d===!0&&(S=1),m===!0&&(S=2),y===!0&&(S=3);let _=o.attributes.position.count*S,b=1;_>t.maxTextureSize&&(b=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let w=new Float32Array(_*b*4*f),x=new Ir(w,_,b,f);x.type=Ln,x.needsUpdate=!0;let M=S*4;for(let T=0;T<f;T++){let I=g[T],D=p[T],z=v[T],P=_*b*4*T;for(let B=0;B<I.count;B++){let W=B*M;d===!0&&(i.fromBufferAttribute(I,B),w[P+W+0]=i.x,w[P+W+1]=i.y,w[P+W+2]=i.z,w[P+W+3]=0),m===!0&&(i.fromBufferAttribute(D,B),w[P+W+4]=i.x,w[P+W+5]=i.y,w[P+W+6]=i.z,w[P+W+7]=0),y===!0&&(i.fromBufferAttribute(z,B),w[P+W+8]=i.x,w[P+W+9]=i.y,w[P+W+10]=i.z,w[P+W+11]=z.itemSize===4?i.w:1)}}u={count:f,texture:x,size:new ot(_,b)},n.set(o,u),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let y=0;y<c.length;y++)d+=c[y];let m=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function G1(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var V1={[oh]:"LINEAR_TONE_MAPPING",[lh]:"REINHARD_TONE_MAPPING",[ch]:"CINEON_TONE_MAPPING",[hh]:"ACES_FILMIC_TONE_MAPPING",[fh]:"AGX_TONE_MAPPING",[ra]:"NEUTRAL_TONE_MAPPING",[uh]:"CUSTOM_TONE_MAPPING"};function W1(s,t,e,n,i,r){let a=new bn(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ee;h.setAttribute("position",new ie([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ie([0,2,0,0,2,0],2));let f=new Do({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new ve(h,f),d=new sa(-1,1,1,-1,0,1),m=null,y=null,g=!1,p,v=null,S=[],_=!1;this.setSize=function(b,w){a.setSize(b,w),o!==null&&o.setSize(b,w),l!==null&&l.setSize(b,w);for(let x=0;x<S.length;x++){let M=S[x];M.setSize&&M.setSize(b,w)}},this.setEffects=function(b){S=b,_=S.length>0&&S[0].isRenderPass===!0;let w=a.width,x=a.height;S.length>0&&o===null&&(o=new bn(w,x,{type:qn,depthBuffer:!1,stencilBuffer:!1}),l=new bn(w,x,{type:qn,depthBuffer:!1,stencilBuffer:!1}));let M=i===!0&&S.some(R=>R.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new mi(w,x),r===!0&&(c.format=yi,c.type=hs)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let R=0;R<S.length;R++){let T=S[R];T.setSize&&T.setSize(w,x),M&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(c)}},this.begin=function(b,w){if(g||b.toneMapping===ei&&S.length===0)return!1;if(v=w,w!==null){let x=w.width,M=w.height;(a.width!==x||a.height!==M)&&this.setSize(x,M)}return _===!1&&b.setRenderTarget(a),p=b.toneMapping,b.toneMapping=ei,!0},this.hasRenderPass=function(){return _},this.end=function(b,w){b.toneMapping=p,g=!0;let x=a,M=o;for(let R=0;R<S.length;R++){let T=S[R];T.enabled!==!1&&(T.render(b,M,x,w),T.needsSwap!==!1&&(x=M,M=M===o?l:o))}if(m!==b.outputColorSpace||y!==b.toneMapping){m=b.outputColorSpace,y=b.toneMapping,f.defines={},ue.getTransfer(m)===ge&&(f.defines.SRGB_TRANSFER="");let R=V1[y];R&&(f.defines[R]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=x.texture,b.setRenderTarget(v),b.render(u,d),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),f.dispose()}}var yd=new mn,vd=new mi(1,1),Md=new Hr(1),bd=new Ir,Sd=new wo,wd=new kr,jf=[],Qf=[],td=new Float32Array(16),ed=new Float32Array(9),nd=new Float32Array(4);function Qs(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=jf[i];if(r===void 0&&(r=new Float32Array(i),jf[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ge(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ve(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function zl(s,t){let e=Qf[t];e===void 0&&(e=new Int32Array(t),Qf[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function X1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function q1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;s.uniform2fv(this.addr,t),Ve(e,t)}}function Y1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ge(e,t))return;s.uniform3fv(this.addr,t),Ve(e,t)}}function Z1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;s.uniform4fv(this.addr,t),Ve(e,t)}}function $1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ve(e,t)}else{if(Ge(e,n))return;nd.set(n),s.uniformMatrix2fv(this.addr,!1,nd),Ve(e,n)}}function J1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ve(e,t)}else{if(Ge(e,n))return;ed.set(n),s.uniformMatrix3fv(this.addr,!1,ed),Ve(e,n)}}function K1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ve(e,t)}else{if(Ge(e,n))return;td.set(n),s.uniformMatrix4fv(this.addr,!1,td),Ve(e,n)}}function j1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Q1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;s.uniform2iv(this.addr,t),Ve(e,t)}}function tx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;s.uniform3iv(this.addr,t),Ve(e,t)}}function ex(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;s.uniform4iv(this.addr,t),Ve(e,t)}}function nx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function ix(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;s.uniform2uiv(this.addr,t),Ve(e,t)}}function sx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;s.uniform3uiv(this.addr,t),Ve(e,t)}}function rx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;s.uniform4uiv(this.addr,t),Ve(e,t)}}function kl(s){return s.version===0&&(s.compareFunction=bh,s.needsUpdate=!0),s}function ax(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=kl(vd):r=yd,e.setTexture2D(t||r,i)}function ox(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Sd,i)}function lx(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=kl(Md):r=wd,e.setTextureCube(t||r,i)}function cx(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||bd,i)}function hx(s){switch(s){case 5126:return X1;case 35664:return q1;case 35665:return Y1;case 35666:return Z1;case 35674:return $1;case 35675:return J1;case 35676:return K1;case 5124:case 35670:return j1;case 35667:case 35671:return Q1;case 35668:case 35672:return tx;case 35669:case 35673:return ex;case 5125:return nx;case 36294:return ix;case 36295:return sx;case 36296:return rx;case 35678:case 36198:case 36298:case 36306:case 35682:return ax;case 35679:case 36299:case 36307:return ox;case 35680:case 36300:case 36308:case 36293:return lx;case 36289:case 36303:case 36311:case 36292:return cx}}function ux(s,t){s.uniform1fv(this.addr,t)}function fx(s,t){let e=Qs(t,this.size,2);s.uniform2fv(this.addr,e)}function dx(s,t){let e=Qs(t,this.size,3);s.uniform3fv(this.addr,e)}function px(s,t){let e=Qs(t,this.size,4);s.uniform4fv(this.addr,e)}function mx(s,t){let e=Qs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function gx(s,t){let e=Qs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function xx(s,t){let e=Qs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function _x(s,t){s.uniform1iv(this.addr,t)}function yx(s,t){s.uniform2iv(this.addr,t)}function vx(s,t){s.uniform3iv(this.addr,t)}function Mx(s,t){s.uniform4iv(this.addr,t)}function bx(s,t){s.uniform1uiv(this.addr,t)}function Sx(s,t){s.uniform2uiv(this.addr,t)}function wx(s,t){s.uniform3uiv(this.addr,t)}function Ex(s,t){s.uniform4uiv(this.addr,t)}function Tx(s,t,e){let n=this.cache,i=t.length,r=zl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=kl(vd):a=yd;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function Ax(s,t,e){let n=this.cache,i=t.length,r=zl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Sd,r[a])}function Rx(s,t,e){let n=this.cache,i=t.length,r=zl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=kl(Md):a=wd;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function Cx(s,t,e){let n=this.cache,i=t.length,r=zl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||bd,r[a])}function Ix(s){switch(s){case 5126:return ux;case 35664:return fx;case 35665:return dx;case 35666:return px;case 35674:return mx;case 35675:return gx;case 35676:return xx;case 5124:case 35670:return _x;case 35667:case 35671:return yx;case 35668:case 35672:return vx;case 35669:case 35673:return Mx;case 5125:return bx;case 36294:return Sx;case 36295:return wx;case 36296:return Ex;case 35678:case 36198:case 36298:case 36306:case 35682:return Tx;case 35679:case 36299:case 36307:return Ax;case 35680:case 36300:case 36308:case 36293:return Rx;case 36289:case 36303:case 36311:case 36292:return Cx}}var Nh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=hx(e.type)}},Dh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ix(e.type)}},Uh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},Ph=/(\w+)(\])?(\[|\.)?/g;function id(s,t){s.seq.push(t),s.map[t.id]=t}function Px(s,t,e){let n=s.name,i=n.length;for(Ph.lastIndex=0;;){let r=Ph.exec(n),a=Ph.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){id(e,c===void 0?new Nh(o,s,t):new Dh(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new Uh(o),id(e,f)),e=f}}}var Ks=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Px(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function sd(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var Lx=37297,Nx=0;function Dx(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var rd=new Xt;function Ux(s){ue._getMatrix(rd,ue.workingColorSpace,s);let t=`mat3( ${rd.elements.map(e=>e.toFixed(4))} )`;switch(ue.getTransfer(s)){case Rr:return[t,"LinearTransferOETF"];case ge:return[t,"sRGBTransferOETF"];default:return Ht("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function ad(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Dx(s.getShaderSource(t),o)}else return r}function Fx(s,t){let e=Ux(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ox={[oh]:"Linear",[lh]:"Reinhard",[ch]:"Cineon",[hh]:"ACESFilmic",[fh]:"AgX",[ra]:"Neutral",[uh]:"Custom"};function Bx(s,t){let e=Ox[t];return e===void 0?(Ht("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ol=new U;function zx(){ue.getLuminanceCoefficients(Ol);let s=Ol.x.toFixed(4),t=Ol.y.toFixed(4),e=Ol.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function kx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ma).join(`
`)}function Hx(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Gx(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function ma(s){return s!==""}function od(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ld(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Vx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fh(s){return s.replace(Vx,Wx)}function Wx(s,t){let e=jt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Fh(e)}var Xx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cd(s){return s.replace(Xx,qx)}function qx(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function hd(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Yx={[as]:"SHADOWMAP_TYPE_PCF",[qs]:"SHADOWMAP_TYPE_VSM"};function Zx(s){return Yx[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var $x={[Zs]:"ENVMAP_MODE_REFRACTION"};function Jx(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":$x[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Kx={[$o]:"ENVMAP_BLENDING_MULTIPLY",[Sf]:"ENVMAP_BLENDING_MIX",[wf]:"ENVMAP_BLENDING_ADD"};function jx(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Kx[s.combine]||"ENVMAP_BLENDING_NONE"}function Qx(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Zx(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Jx(e),f=jx(e),u=kx(e),d=Hx(r),m=i.createProgram(),y,g,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ma).join(`
`),y.length>0&&(y+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ma).join(`
`),g.length>0&&(g+=`
`)):(y=[hd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ma).join(`
`),g=[hd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ei?"#define TONE_MAPPING":"",e.toneMapping!==ei?jt.tonemapping_pars_fragment:"",e.toneMapping!==ei?Bx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",jt.colorspace_pars_fragment,Fx("linearToOutputTexel",e.outputColorSpace),zx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ma).join(`
`)),a=Fh(a),a=od(a,e),a=ld(a,e),o=Fh(o),o=od(o,e),o=ld(o,e),a=cd(a),o=cd(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["#define varying in",e.glslVersion===Sh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Sh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let v=p+y+a,S=p+g+o,_=sd(i,i.VERTEX_SHADER,v),b=sd(i,i.FRAGMENT_SHADER,S);i.attachShader(m,_),i.attachShader(m,b),e.index0AttributeName!==void 0?i.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function w(T){if(s.debug.checkShaderErrors){let I=i.getProgramInfoLog(m)||"",D=i.getShaderInfoLog(_)||"",z=i.getShaderInfoLog(b)||"",P=I.trim(),B=D.trim(),W=z.trim(),k=!0,it=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(k=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,m,_,b);else{let X=ad(i,_,"vertex"),tt=ad(i,b,"fragment");Gt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+P+`
`+X+`
`+tt)}else P!==""?Ht("WebGLProgram: Program Info Log:",P):(B===""||W==="")&&(it=!1);it&&(T.diagnostics={runnable:k,programLog:P,vertexShader:{log:B,prefix:y},fragmentShader:{log:W,prefix:g}})}i.deleteShader(_),i.deleteShader(b),x=new Ks(i,m),M=Gx(i,m)}let x;this.getUniforms=function(){return x===void 0&&w(this),x};let M;this.getAttributes=function(){return M===void 0&&w(this),M};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=i.getProgramParameter(m,Lx)),R},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Nx++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=_,this.fragmentShader=b,this}var t_=0,Oh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Bh(t),e.set(t,n)),n}},Bh=class{constructor(t){this.id=t_++,this.code=t,this.usedTimes=0}};function e_(s){return s===zi||s===ua||s===fa}function n_(s,t,e,n,i,r){let a=new Pr,o=new Oh,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,M,R,T,I,D){let z=T.fog,P=I.geometry,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?T.environment:null,W=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,k=t.get(x.envMap||B,W),it=u[x.type],X=n.precision;x.precision!==null&&(X=n.getMaxPrecision(x.precision),X!==x.precision&&Ht("WebGLProgram.getParameters:",x.precision,"not supported, using",X,"instead."));let tt=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,Q=tt!==void 0?tt.length:0,St=0;P.morphAttributes.position!==void 0&&(St=1),P.morphAttributes.normal!==void 0&&(St=2),P.morphAttributes.color!==void 0&&(St=3);let Nt,$,yt,Rt;if(it){let Mt=ii[it];Nt=Mt.vertexShader,$=Mt.fragmentShader}else{Nt=x.vertexShader,$=x.fragmentShader;let Mt=o.getVertexShaderStage(x),xe=o.getFragmentShaderStage(x);o.update(x,Mt,xe),yt=Mt.id,Rt=xe.id}let Ot=s.getRenderTarget(),vt=s.state.buffers.depth.getReversed(),Bt=I.isInstancedMesh===!0,Se=I.isBatchedMesh===!0,kt=!!x.map,Qt=!!x.matcap,re=!!k,nt=re&&k.isPMREMTexture===!0,ut=!!x.aoMap,lt=!!x.lightMap,Et=!!x.bumpMap&&x.wireframe===!1,_t=!!x.normalMap,$t=!!x.displacementMap,Dt=!!x.emissiveMap,ae=!!x.metalnessMap,oe=!!x.roughnessMap,pe=x.anisotropy>0,O=x.clearcoat>0,Oe=x.diffuseRoughness>0,te=x.dispersion>0,_e=x.retroreflectivity>0,mt=x.iridescence>0,De=x.sheen>0,zt=x.transmission>0,Vt=pe&&!!x.anisotropyMap,C=O&&!!x.clearcoatMap,E=O&&!!x.clearcoatNormalMap,G=O&&!!x.clearcoatRoughnessMap,st=Oe&&!!x.diffuseRoughnessMap,et=mt&&!!x.iridescenceMap,ct=mt&&!!x.iridescenceThicknessMap,gt=De&&!!x.sheenColorMap,J=De&&!!x.sheenRoughnessMap,K=!!x.specularMap,ft=!!x.specularColorMap,L=!!x.specularIntensityMap,j=zt&&!!x.transmissionMap,Z=zt&&!!x.thicknessMap,dt=!!x.gradientMap,at=!!x.alphaMap,ht=x.alphaTest>0,Ut=!!x.alphaHash,Kt=!!x.extensions,rt=ei;x.toneMapped&&(Ot===null||Ot.isXRRenderTarget===!0)&&(rt=s.toneMapping);let Ft=nt?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,Jt={shaderID:it,shaderType:x.type,shaderName:x.name,vertexShader:Nt,fragmentShader:$,defines:x.defines,customVertexShaderID:yt,customFragmentShaderID:Rt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:X,batching:Se,batchingColor:Se&&I._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&I.instanceColor!==null,instancingMorph:Bt&&I.morphTexture!==null,outputColorSpace:Ot===null?s.outputColorSpace:Ot.isXRRenderTarget===!0?Ot.texture.colorSpace:ue.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:kt,matcap:Qt,envMap:re,envMapMode:re&&k.mapping,envMapPMREM:nt,envMapMaxLod:nt?Ft.length-1:null,envMapSize:nt?Ft[0].width:null,aoMap:ut,lightMap:lt,bumpMap:Et,normalMap:_t,displacementMap:$t,emissiveMap:Dt,normalMapObjectSpace:_t&&x.normalMapType===Af,normalMapTangentSpace:_t&&x.normalMapType===da,packedNormalMap:_t&&x.normalMapType===da&&e_(x.normalMap.format),metalnessMap:ae,roughnessMap:oe,anisotropy:pe,anisotropyMap:Vt,clearcoat:O,clearcoatMap:C,clearcoatNormalMap:E,clearcoatRoughnessMap:G,diffuseRoughness:Oe,diffuseRoughnessMap:st,dispersion:te,retroreflection:_e,iridescence:mt,iridescenceMap:et,iridescenceThicknessMap:ct,sheen:De,sheenColorMap:gt,sheenRoughnessMap:J,specularMap:K,specularColorMap:ft,specularIntensityMap:L,transmission:zt,transmissionMap:j,thicknessMap:Z,gradientMap:dt,opaque:x.transparent===!1&&x.blending===Ys&&x.alphaToCoverage===!1,alphaMap:at,alphaTest:ht,alphaHash:Ut,combine:x.combine,mapUv:kt&&d(x.map.channel),aoMapUv:ut&&d(x.aoMap.channel),lightMapUv:lt&&d(x.lightMap.channel),bumpMapUv:Et&&d(x.bumpMap.channel),normalMapUv:_t&&d(x.normalMap.channel),displacementMapUv:$t&&d(x.displacementMap.channel),emissiveMapUv:Dt&&d(x.emissiveMap.channel),metalnessMapUv:ae&&d(x.metalnessMap.channel),roughnessMapUv:oe&&d(x.roughnessMap.channel),anisotropyMapUv:Vt&&d(x.anisotropyMap.channel),clearcoatMapUv:C&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:E&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:st&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:et&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:ct&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(x.sheenRoughnessMap.channel),specularMapUv:K&&d(x.specularMap.channel),specularColorMapUv:ft&&d(x.specularColorMap.channel),specularIntensityMapUv:L&&d(x.specularIntensityMap.channel),transmissionMapUv:j&&d(x.transmissionMap.channel),thicknessMapUv:Z&&d(x.thicknessMap.channel),alphaMapUv:at&&d(x.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(_t||pe),vertexNormals:!!P.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!P.attributes.uv&&(kt||at),fog:!!z,useFog:x.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||P.attributes.normal===void 0&&_t===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:vt,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:St,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:D.filter(Mt=>Mt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:rt,decodeVideoTexture:kt&&x.map.isVideoTexture===!0&&ue.getTransfer(x.map.colorSpace)===ge,decodeVideoTextureEmissive:Dt&&x.emissiveMap.isVideoTexture===!0&&ue.getTransfer(x.emissiveMap.colorSpace)===ge,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===ln,flipSided:x.side===Je,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Kt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Kt&&x.extensions.multiDraw===!0||Se)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Jt.vertexUv1s=l.has(1),Jt.vertexUv2s=l.has(2),Jt.vertexUv3s=l.has(3),l.clear(),Jt}function y(x){let M=[];if(x.shaderID?M.push(x.shaderID):(M.push(x.customVertexShaderID),M.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)M.push(R),M.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(g(M,x),p(M,x),M.push(s.outputColorSpace)),M.push(x.customProgramCacheKey),M.join()}function g(x,M){x.push(M.precision),x.push(M.outputColorSpace),x.push(M.envMapMode),x.push(M.envMapPMREM),x.push(M.envMapMaxLod),x.push(M.envMapSize),x.push(M.mapUv),x.push(M.alphaMapUv),x.push(M.lightMapUv),x.push(M.aoMapUv),x.push(M.bumpMapUv),x.push(M.normalMapUv),x.push(M.displacementMapUv),x.push(M.emissiveMapUv),x.push(M.metalnessMapUv),x.push(M.roughnessMapUv),x.push(M.anisotropyMapUv),x.push(M.clearcoatMapUv),x.push(M.clearcoatNormalMapUv),x.push(M.clearcoatRoughnessMapUv),x.push(M.diffuseRoughnessMapUv),x.push(M.iridescenceMapUv),x.push(M.iridescenceThicknessMapUv),x.push(M.sheenColorMapUv),x.push(M.sheenRoughnessMapUv),x.push(M.specularMapUv),x.push(M.specularColorMapUv),x.push(M.specularIntensityMapUv),x.push(M.transmissionMapUv),x.push(M.thicknessMapUv),x.push(M.combine),x.push(M.fogExp2),x.push(M.sizeAttenuation),x.push(M.morphTargetsCount),x.push(M.numSunLights),x.push(M.numDirLights),x.push(M.numPointLights),x.push(M.numSpotLights),x.push(M.numSpotLightMaps),x.push(M.numHemiLights),x.push(M.numRectAreaLights),x.push(M.numSunLightShadows),x.push(M.numDirLightShadows),x.push(M.numPointLightShadows),x.push(M.numSpotLightShadows),x.push(M.numSpotLightShadowsWithMaps),x.push(M.numLightProbes),x.push(M.numLightProbeGrids),x.push(M.shadowMapType),x.push(M.toneMapping),x.push(M.numClippingPlanes),x.push(M.numClipIntersection),x.push(M.depthPacking)}function p(x,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function v(x){let M=u[x.type],R;if(M){let T=ii[M];R=Xf.clone(T.uniforms)}else R=x.uniforms;return R}function S(x,M){let R=h.get(M);return R!==void 0?++R.usedTimes:(R=new Qx(s,M,x,i),c.push(R),h.set(M,R)),R}function _(x){if(--x.usedTimes===0){let M=c.indexOf(x);c[M]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function b(x){o.remove(x)}function w(){o.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:v,acquireProgram:S,releaseProgram:_,releaseShaderCache:b,programs:c,dispose:w}}function i_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function s_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function ud(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function fd(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,m,y,g,p){let v=s[t];return v===void 0?(v={id:u.id,object:u,geometry:d,material:m,materialVariant:a(u),groupOrder:y,renderOrder:u.renderOrder,z:g,group:p},s[t]=v):(v.id=u.id,v.object=u,v.geometry=d,v.material=m,v.materialVariant=a(u),v.groupOrder=y,v.renderOrder=u.renderOrder,v.z=g,v.group=p),t++,v}function l(u,d,m,y,g,p,v){v.reversedDepth===!0&&(g=-g);let S=o(u,d,m,y,g,p);m.transmission>0?n.push(S):m.transparent===!0?i.push(S):e.push(S)}function c(u,d,m,y,g,p){let v=o(u,d,m,y,g,p);m.transmission>0?n.unshift(v):m.transparent===!0?i.unshift(v):e.unshift(v)}function h(u,d){e.length>1&&e.sort(u||s_),n.length>1&&n.sort(d||ud),i.length>1&&i.sort(d||ud)}function f(){for(let u=t,d=s.length;u<d;u++){let m=s[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:f,sort:h}}function r_(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new fd,s.set(n,[a])):i>=r.length?(a=new fd,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function a_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new U,color:new At};break;case"SpotLight":e={position:new U,direction:new U,color:new At,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new At,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new At,groundColor:new At};break;case"RectAreaLight":e={color:new At,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function o_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var l_=0;function c_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function h_(s){let t=new a_,e=o_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let i=new U,r=new ne,a=new ne;function o(c){let h=0,f=0,u=0;for(let D=0;D<9;D++)n.probe[D].set(0,0,0);let d=0,m=0,y=0,g=0,p=0,v=0,S=0,_=0,b=0,w=0,x=0,M=0,R=0,T=0;c.sort(c_);for(let D=0,z=c.length;D<z;D++){let P=c[D],B=P.color,W=P.intensity,k=P.distance,it=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===zi?it=P.shadow.map.texture:it=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=B.r*W,f+=B.g*W,u+=B.b*W;else if(P.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(P.sh.coefficients[X],W);T++}else if(P.isSunLight){let X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let tt=P.shadow,Q=e.get(P);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize.copy(tt.mapSize).multiply(tt.getFrameExtents()),n.sunShadow[m]=Q,n.sunShadowMap[m]=it;let St=tt.getViewportCount();for(let Nt=0;Nt<St;Nt++)n.sunShadowMatrix[y+Nt]=tt.getMatrix(Nt),n.sunShadowCascade[y+Nt]=tt._cascadeData[Nt];y+=St,m++}n.sun[d]=X,d++}else if(P.isDirectionalLight){let X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let tt=P.shadow,Q=e.get(P);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize=tt.mapSize,n.directionalShadow[g]=Q,n.directionalShadowMap[g]=it,n.directionalShadowMatrix[g]=P.shadow.matrix,b++}n.directional[g]=X,g++}else if(P.isSpotLight){let X=t.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(B).multiplyScalar(W),X.distance=k,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,n.spot[v]=X;let tt=P.shadow;if(P.map&&(n.spotLightMap[M]=P.map,M++,tt.updateMatrices(P),P.castShadow&&R++),n.spotLightMatrix[v]=tt.matrix,P.castShadow){let Q=e.get(P);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize=tt.mapSize,n.spotShadow[v]=Q,n.spotShadowMap[v]=it,x++}v++}else if(P.isRectAreaLight){let X=t.get(P);X.color.copy(B).multiplyScalar(W),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),n.rectArea[S]=X,S++}else if(P.isPointLight){let X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),X.distance=P.distance,X.decay=P.decay,P.castShadow){let tt=P.shadow,Q=e.get(P);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize=tt.mapSize,Q.shadowCameraNear=tt.camera.near,Q.shadowCameraFar=tt.camera.far,n.pointShadow[p]=Q,n.pointShadowMap[p]=it,n.pointShadowMatrix[p]=P.shadow.matrix,w++}n.point[p]=X,p++}else if(P.isHemisphereLight){let X=t.get(P);X.skyColor.copy(P.color).multiplyScalar(W),X.groundColor.copy(P.groundColor).multiplyScalar(W),n.hemi[_]=X,_++}}S>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=bt.LTC_FLOAT_1,n.rectAreaLTC2=bt.LTC_FLOAT_2):(n.rectAreaLTC1=bt.LTC_HALF_1,n.rectAreaLTC2=bt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let I=n.hash;(I.sunLength!==d||I.directionalLength!==g||I.pointLength!==p||I.spotLength!==v||I.rectAreaLength!==S||I.hemiLength!==_||I.numSunShadows!==m||I.numDirectionalShadows!==b||I.numPointShadows!==w||I.numSpotShadows!==x||I.numSpotMaps!==M||I.numLightProbes!==T)&&(n.sun.length=d,n.directional.length=g,n.spot.length=v,n.rectArea.length=S,n.point.length=p,n.hemi.length=_,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+M-R,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=T,I.sunLength=d,I.directionalLength=g,I.pointLength=p,I.spotLength=v,I.rectAreaLength=S,I.hemiLength=_,I.numSunShadows=m,I.numDirectionalShadows=b,I.numPointShadows=w,I.numSpotShadows=x,I.numSpotMaps=M,I.numLightProbes=T,n.version=l_++)}function l(c,h){let f=0,u=0,d=0,m=0,y=0,g=0,p=h.matrixWorldInverse;for(let v=0,S=c.length;v<S;v++){let _=c[v];if(_.isSunLight){let b=n.sun[f];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(p),f++}else if(_.isDirectionalLight){let b=n.directional[u];b.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(p),u++}else if(_.isSpotLight){let b=n.spot[m];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(p),m++}else if(_.isRectAreaLight){let b=n.rectArea[y];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),a.identity(),r.copy(_.matrixWorld),r.premultiply(p),a.extractRotation(r),b.halfWidth.set(_.width*.5,0,0),b.halfHeight.set(0,_.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),y++}else if(_.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),d++}else if(_.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:n}}function dd(s){let t=new h_(s),e=[],n=[],i=[];function r(f){h.camera=f,e.length=0,n.length=0,i.length=0}function a(f){f.isLightProbeGrid?i.push(f):e.push(f)}function o(f){n.push(f)}function l(){t.setup(e),i.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function u_(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new dd(s),t.set(i,[o])):r>=a.length?(o=new dd(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var f_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,d_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,p_=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],m_=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],pd=new ne,pa=new U,Lh=new U;function g_(s,t,e){let n=new Li,i=new ot,r=new ot,a=new Re,o=new Uo,l=new Fo,c={},h=e.maxTextureSize,f={[Bi]:Je,[Je]:Bi,[ln]:ln},u=new en({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ot},radius:{value:4}},vertexShader:f_,fragmentShader:d_}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let m=new Ee;m.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ve(m,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=as;let p=this.type;this.render=function(w,x,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===sf&&(Ht("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=as);let R=s.getRenderTarget(),T=s.getActiveCubeFace(),I=s.getActiveMipmapLevel(),D=s.state;D.setBlending(os),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let z=p!==this.type;z&&x.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(B=>B.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,B=w.length;P<B;P++){let W=w[P],k=W.shadow;if(k===void 0){Ht("WebGLShadowMap:",W,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;i.copy(k.mapSize);let it=k.getFrameExtents();i.multiply(it),r.copy(k.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/it.x),i.x=r.x*it.x,k.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/it.y),i.y=r.y*it.y,k.mapSize.y=r.y));let X=s.state.buffers.depth.getReversed();if(k.camera._reversedDepth=X,k.map===null||z===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===qs){if(W.isPointLight){Ht("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new bn(i.x,i.y,{format:zi,type:qn,minFilter:pn,magFilter:pn,generateMipmaps:!1}),k.map.texture.name=W.name+".shadowMap",k.map.depthTexture=new mi(i.x,i.y,Ln),k.map.depthTexture.name=W.name+".shadowMapDepth",k.map.depthTexture.format=pi,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=$e,k.map.depthTexture.magFilter=$e}else W.isPointLight?(k.map=new ga(i.x),k.map.depthTexture=new Hr(i.x,Xn)):(k.map=new bn(i.x,i.y),k.map.depthTexture=new mi(i.x,i.y,Xn)),k.map.depthTexture.name=W.name+".shadowMap",k.map.depthTexture.format=pi,this.type===as?(k.map.depthTexture.compareFunction=X?Mh:vh,k.map.depthTexture.minFilter=pn,k.map.depthTexture.magFilter=pn):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=$e,k.map.depthTexture.magFilter=$e);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==i.x||k.map.height!==i.y)&&k.map.setSize(i.x,i.y);let tt=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();W.isPointLight!==!0&&k.updateMatrices(W,M);let Q=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:M.layers;for(let St=0;St<tt;St++){let Nt=k.getCamera(St);if(W.isPointLight){let $=k.camera,yt=k.matrix,Rt=W.distance||$.far;Rt!==$.far&&($.far=Rt,$.updateProjectionMatrix()),pa.setFromMatrixPosition(W.matrixWorld),$.position.copy(pa),Lh.copy($.position),Lh.add(p_[St]),$.up.copy(m_[St]),$.lookAt(Lh),$.updateMatrixWorld(),yt.makeTranslation(-pa.x,-pa.y,-pa.z),pd.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),k._frustum.setFromProjectionMatrix(pd,$.coordinateSystem,$.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)s.setRenderTarget(k.map,St),s.clear();else{St===0&&(s.setRenderTarget(k.map),s.clear());let $=k.getViewport(St);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),D.viewport(a)}n=k.getFrustum(St),_(x,M,Nt,W,Q,this.type)}k.isPointLightShadow!==!0&&this.type===qs&&v(k,M),k.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(R,T,I)};function v(w,x){let M=t.update(y);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new bn(i.x,i.y,{format:zi,type:qn}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),u.uniforms.shadow_pass.value=w.map.depthTexture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(x,null,M,u,y,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(x,null,M,d,y,null)}function S(w,x,M,R){let T=null,I=M.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(I!==void 0)T=I;else if(T=M.isPointLight===!0?l:o,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let D=T.uuid,z=x.uuid,P=c[D];P===void 0&&(P={},c[D]=P);let B=P[z];B===void 0&&(B=T.clone(),P[z]=B,x.addEventListener("dispose",b)),T=B}if(T.visible=x.visible,T.wireframe=x.wireframe,R===qs?T.side=x.shadowSide!==null?x.shadowSide:x.side:T.side=x.shadowSide!==null?x.shadowSide:f[x.side],T.alphaMap=x.alphaMap,T.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,T.map=x.map,T.clipShadows=x.clipShadows,T.clippingPlanes=x.clippingPlanes,T.clipIntersection=x.clipIntersection,T.displacementMap=x.displacementMap,T.displacementScale=x.displacementScale,T.displacementBias=x.displacementBias,T.wireframeLinewidth=x.wireframeLinewidth,T.linewidth=x.linewidth,M.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let D=s.properties.get(T);D.light=M}return T}function _(w,x,M,R,T,I){if(w.visible===!1)return;if(w.layers.test(T)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&I===qs)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,w.matrixWorld);let P=t.update(w),B=w.material;if(Array.isArray(B)){let W=P.groups;for(let k=0,it=W.length;k<it;k++){let X=W[k],tt=B[X.materialIndex];if(tt&&tt.visible){let Q=S(w,tt,R,I);w.onBeforeShadow(s,w,x,M,P,Q,X),s.renderBufferDirect(M,null,P,Q,w,X),w.onAfterShadow(s,w,x,M,P,Q,X)}}}else if(B.visible){let W=S(w,B,R,I);w.onBeforeShadow(s,w,x,M,P,W,null),s.renderBufferDirect(M,null,P,W,w,null),w.onAfterShadow(s,w,x,M,P,W,null)}}let z=w.children;for(let P=0,B=z.length;P<B;P++)_(z[P],x,M,R,T,I)}function b(w){w.target.removeEventListener("dispose",b);for(let M in c){let R=c[M],T=w.target.uuid;T in R&&(R[T].dispose(),delete R[T])}}}function x_(s,t){function e(){let L=!1,j=new Re,Z=null,dt=new Re(0,0,0,0);return{setMask:function(at){Z!==at&&!L&&(s.colorMask(at,at,at,at),Z=at)},setLocked:function(at){L=at},setClear:function(at,ht,Ut,Kt,rt){rt===!0&&(at*=Kt,ht*=Kt,Ut*=Kt),j.set(at,ht,Ut,Kt),dt.equals(j)===!1&&(s.clearColor(at,ht,Ut,Kt),dt.copy(j))},reset:function(){L=!1,Z=null,dt.set(-1,0,0,0)}}}function n(){let L=!1,j=!1,Z=null,dt=null,at=null;return{setReversed:function(ht){if(j!==ht){let Ut=t.get("EXT_clip_control");ht?Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.ZERO_TO_ONE_EXT):Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.NEGATIVE_ONE_TO_ONE_EXT),j=ht;let Kt=at;at=null,this.setClear(Kt)}},getReversed:function(){return j},setTest:function(ht){ht?vt(s.DEPTH_TEST):Bt(s.DEPTH_TEST)},setMask:function(ht){Z!==ht&&!L&&(s.depthMask(ht),Z=ht)},setFunc:function(ht){if(j&&(ht=Bf[ht]),dt!==ht){switch(ht){case uo:s.depthFunc(s.NEVER);break;case fo:s.depthFunc(s.ALWAYS);break;case po:s.depthFunc(s.LESS);break;case Ds:s.depthFunc(s.LEQUAL);break;case mo:s.depthFunc(s.EQUAL);break;case go:s.depthFunc(s.GEQUAL);break;case xo:s.depthFunc(s.GREATER);break;case _o:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}dt=ht}},setLocked:function(ht){L=ht},setClear:function(ht){at!==ht&&(at=ht,j&&(ht=1-ht),s.clearDepth(ht))},reset:function(){L=!1,Z=null,dt=null,at=null,j=!1}}}function i(){let L=!1,j=null,Z=null,dt=null,at=null,ht=null,Ut=null,Kt=null,rt=null;return{setTest:function(Ft){L||(Ft?vt(s.STENCIL_TEST):Bt(s.STENCIL_TEST))},setMask:function(Ft){j!==Ft&&!L&&(s.stencilMask(Ft),j=Ft)},setFunc:function(Ft,Jt,Mt){(Z!==Ft||dt!==Jt||at!==Mt)&&(s.stencilFunc(Ft,Jt,Mt),Z=Ft,dt=Jt,at=Mt)},setOp:function(Ft,Jt,Mt){(ht!==Ft||Ut!==Jt||Kt!==Mt)&&(s.stencilOp(Ft,Jt,Mt),ht=Ft,Ut=Jt,Kt=Mt)},setLocked:function(Ft){L=Ft},setClear:function(Ft){rt!==Ft&&(s.clearStencil(Ft),rt=Ft)},reset:function(){L=!1,j=null,Z=null,dt=null,at=null,ht=null,Ut=null,Kt=null,rt=null}}}let r=new e,a=new n,o=new i,l={},c=new WeakMap,h={},f={},u={},d=new WeakMap,m=[],y=null,g=!1,p=null,v=null,S=null,_=null,b=null,w=null,x=null,M=new At(0,0,0),R=0,T=!1,I=null,D=null,z=null,P=null,B=null,W=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,it=0,X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(it=parseFloat(/^WebGL (\d)/.exec(X)[1]),k=it>=1):X.indexOf("OpenGL ES")!==-1&&(it=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),k=it>=2);let tt=null,Q={},St=s.getParameter(s.SCISSOR_BOX),Nt=s.getParameter(s.VIEWPORT),$=new Re().fromArray(St),yt=new Re().fromArray(Nt);function Rt(L,j,Z,dt){let at=new Uint8Array(4),ht=s.createTexture();s.bindTexture(L,ht),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ut=0;Ut<Z;Ut++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(j,0,s.RGBA,1,1,dt,0,s.RGBA,s.UNSIGNED_BYTE,at):s.texImage2D(j+Ut,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,at);return ht}let Ot={};Ot[s.TEXTURE_2D]=Rt(s.TEXTURE_2D,s.TEXTURE_2D,1),Ot[s.TEXTURE_CUBE_MAP]=Rt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ot[s.TEXTURE_2D_ARRAY]=Rt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ot[s.TEXTURE_3D]=Rt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),vt(s.DEPTH_TEST),a.setFunc(Ds),Et(!1),_t(nh),vt(s.CULL_FACE),ut(os);function vt(L){h[L]!==!0&&(s.enable(L),h[L]=!0)}function Bt(L){h[L]!==!1&&(s.disable(L),h[L]=!1)}function Se(L,j){return u[L]!==j?(s.bindFramebuffer(L,j),u[L]=j,L===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=j),L===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=j),!0):!1}function kt(L,j){let Z=m,dt=!1;if(L){Z=d.get(j),Z===void 0&&(Z=[],d.set(j,Z));let at=L.textures;if(Z.length!==at.length||Z[0]!==s.COLOR_ATTACHMENT0){for(let ht=0,Ut=at.length;ht<Ut;ht++)Z[ht]=s.COLOR_ATTACHMENT0+ht;Z.length=at.length,dt=!0}}else Z[0]!==s.BACK&&(Z[0]=s.BACK,dt=!0);dt&&s.drawBuffers(Z)}function Qt(L){return y!==L?(s.useProgram(L),y=L,!0):!1}let re={[ls]:s.FUNC_ADD,[af]:s.FUNC_SUBTRACT,[of]:s.FUNC_REVERSE_SUBTRACT};re[lf]=s.MIN,re[cf]=s.MAX;let nt={[hf]:s.ZERO,[uf]:s.ONE,[ff]:s.SRC_COLOR,[rh]:s.SRC_ALPHA,[_f]:s.SRC_ALPHA_SATURATE,[gf]:s.DST_COLOR,[pf]:s.DST_ALPHA,[df]:s.ONE_MINUS_SRC_COLOR,[ah]:s.ONE_MINUS_SRC_ALPHA,[xf]:s.ONE_MINUS_DST_COLOR,[mf]:s.ONE_MINUS_DST_ALPHA,[yf]:s.CONSTANT_COLOR,[vf]:s.ONE_MINUS_CONSTANT_COLOR,[Mf]:s.CONSTANT_ALPHA,[bf]:s.ONE_MINUS_CONSTANT_ALPHA};function ut(L,j,Z,dt,at,ht,Ut,Kt,rt,Ft){if(L===os){g===!0&&(Bt(s.BLEND),g=!1);return}if(g===!1&&(vt(s.BLEND),g=!0),L!==rf){if(L!==p||Ft!==T){if((v!==ls||b!==ls)&&(s.blendEquation(s.FUNC_ADD),v=ls,b=ls),Ft)switch(L){case Ys:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xi:s.blendFunc(s.ONE,s.ONE);break;case ih:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case sh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Gt("WebGLState: Invalid blending: ",L);break}else switch(L){case Ys:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case ih:Gt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case sh:Gt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Gt("WebGLState: Invalid blending: ",L);break}S=null,_=null,w=null,x=null,M.set(0,0,0),R=0,p=L,T=Ft}return}at=at||j,ht=ht||Z,Ut=Ut||dt,(j!==v||at!==b)&&(s.blendEquationSeparate(re[j],re[at]),v=j,b=at),(Z!==S||dt!==_||ht!==w||Ut!==x)&&(s.blendFuncSeparate(nt[Z],nt[dt],nt[ht],nt[Ut]),S=Z,_=dt,w=ht,x=Ut),(Kt.equals(M)===!1||rt!==R)&&(s.blendColor(Kt.r,Kt.g,Kt.b,rt),M.copy(Kt),R=rt),p=L,T=!1}function lt(L,j){L.side===ln?Bt(s.CULL_FACE):vt(s.CULL_FACE);let Z=L.side===Je;j&&(Z=!Z),Et(Z),L.blending===Ys&&L.transparent===!1?ut(os):ut(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let dt=L.stencilWrite;o.setTest(dt),dt&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Dt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?vt(s.SAMPLE_ALPHA_TO_COVERAGE):Bt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Et(L){I!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),I=L)}function _t(L){L!==ef?(vt(s.CULL_FACE),L!==D&&(L===nh?s.cullFace(s.BACK):L===nf?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Bt(s.CULL_FACE),D=L}function $t(L){L!==z&&(k&&s.lineWidth(L),z=L)}function Dt(L,j,Z){L?(vt(s.POLYGON_OFFSET_FILL),(P!==j||B!==Z)&&(P=j,B=Z,a.getReversed()&&(j=-j,Z=-Z),s.polygonOffset(j,Z))):Bt(s.POLYGON_OFFSET_FILL)}function ae(L){L?vt(s.SCISSOR_TEST):Bt(s.SCISSOR_TEST)}function oe(L){L===void 0&&(L=s.TEXTURE0+W-1),tt!==L&&(s.activeTexture(L),tt=L)}function pe(L,j,Z){Z===void 0&&(tt===null?Z=s.TEXTURE0+W-1:Z=tt);let dt=Q[Z];dt===void 0&&(dt={type:void 0,texture:void 0},Q[Z]=dt),(dt.type!==L||dt.texture!==j)&&(tt!==Z&&(s.activeTexture(Z),tt=Z),s.bindTexture(L,j||Ot[L]),dt.type=L,dt.texture=j)}function O(){let L=Q[tt];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Oe(){try{s.compressedTexImage2D(...arguments)}catch(L){Gt("WebGLState:",L)}}function te(){try{s.compressedTexImage3D(...arguments)}catch(L){Gt("WebGLState:",L)}}function _e(){try{s.texSubImage2D(...arguments)}catch(L){Gt("WebGLState:",L)}}function mt(){try{s.texSubImage3D(...arguments)}catch(L){Gt("WebGLState:",L)}}function De(){try{s.compressedTexSubImage2D(...arguments)}catch(L){Gt("WebGLState:",L)}}function zt(){try{s.compressedTexSubImage3D(...arguments)}catch(L){Gt("WebGLState:",L)}}function Vt(){try{s.texStorage2D(...arguments)}catch(L){Gt("WebGLState:",L)}}function C(){try{s.texStorage3D(...arguments)}catch(L){Gt("WebGLState:",L)}}function E(){try{s.texImage2D(...arguments)}catch(L){Gt("WebGLState:",L)}}function G(){try{s.texImage3D(...arguments)}catch(L){Gt("WebGLState:",L)}}function st(L){return f[L]!==void 0?f[L]:s.getParameter(L)}function et(L,j){f[L]!==j&&(s.pixelStorei(L,j),f[L]=j)}function ct(L){$.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),$.copy(L))}function gt(L){yt.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),yt.copy(L))}function J(L,j){let Z=c.get(j);Z===void 0&&(Z=new WeakMap,c.set(j,Z));let dt=Z.get(L);dt===void 0&&(dt=s.getUniformBlockIndex(j,L.name),s.uniformBlockBinding(j,dt,dt),Z.set(L,dt))}function K(L,j,Z){let at=c.get(j).get(L);l[at]!==Z&&(s.bindBufferBase(s.UNIFORM_BUFFER,at,Z),l[at]=Z)}function ft(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},f={},tt=null,Q={},u={},l={},d=new WeakMap,m=[],y=null,g=!1,p=null,v=null,S=null,_=null,b=null,w=null,x=null,M=new At(0,0,0),R=0,T=!1,I=null,D=null,z=null,P=null,B=null,$.set(0,0,s.canvas.width,s.canvas.height),yt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:vt,disable:Bt,bindFramebuffer:Se,drawBuffers:kt,useProgram:Qt,setBlending:ut,setMaterial:lt,setFlipSided:Et,setCullFace:_t,setLineWidth:$t,setPolygonOffset:Dt,setScissorTest:ae,activeTexture:oe,bindTexture:pe,unbindTexture:O,compressedTexImage2D:Oe,compressedTexImage3D:te,texImage2D:E,texImage3D:G,pixelStorei:et,getParameter:st,updateUBOMapping:J,uniformBlockBinding:K,texStorage2D:Vt,texStorage3D:C,texSubImage2D:_e,texSubImage3D:mt,compressedTexSubImage2D:De,compressedTexSubImage3D:zt,scissor:ct,viewport:gt,reset:ft}}function __(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ot,h=new WeakMap,f=new Set,u,d=new WeakMap,m=new Set,y=new FinalizationRegistry(C=>m.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,E){return g?new OffscreenCanvas(C,E):Cr("canvas")}function v(C,E,G){let st=1,et=Vt(C);if((et.width>G||et.height>G)&&(st=G/Math.max(et.width,et.height)),st<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ct=Math.floor(st*et.width),gt=Math.floor(st*et.height);u===void 0&&(u=p(ct,gt));let J=E?p(ct,gt):u;return J.width=ct,J.height=gt,J.getContext("2d").drawImage(C,0,0,ct,gt),Ht("WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+ct+"x"+gt+")."),J}else return"data"in C&&Ht("WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),C;return C}function S(C){return C.generateMipmaps}function _(C){s.generateMipmap(C)}function b(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(C,E,G,st,et,ct=!1){if(C!==null){if(s[C]!==void 0)return s[C];Ht("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let gt;st&&(gt=t.get("EXT_texture_norm16"),gt||Ht("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=E;if(E===s.RED&&(G===s.FLOAT&&(J=s.R32F),G===s.HALF_FLOAT&&(J=s.R16F),G===s.UNSIGNED_BYTE&&(J=s.R8),G===s.UNSIGNED_SHORT&&gt&&(J=gt.R16_EXT),G===s.SHORT&&gt&&(J=gt.R16_SNORM_EXT)),E===s.RED_INTEGER&&(G===s.UNSIGNED_BYTE&&(J=s.R8UI),G===s.UNSIGNED_SHORT&&(J=s.R16UI),G===s.UNSIGNED_INT&&(J=s.R32UI),G===s.BYTE&&(J=s.R8I),G===s.SHORT&&(J=s.R16I),G===s.INT&&(J=s.R32I)),E===s.RG&&(G===s.FLOAT&&(J=s.RG32F),G===s.HALF_FLOAT&&(J=s.RG16F),G===s.UNSIGNED_BYTE&&(J=s.RG8),G===s.UNSIGNED_SHORT&&gt&&(J=gt.RG16_EXT),G===s.SHORT&&gt&&(J=gt.RG16_SNORM_EXT)),E===s.RG_INTEGER&&(G===s.UNSIGNED_BYTE&&(J=s.RG8UI),G===s.UNSIGNED_SHORT&&(J=s.RG16UI),G===s.UNSIGNED_INT&&(J=s.RG32UI),G===s.BYTE&&(J=s.RG8I),G===s.SHORT&&(J=s.RG16I),G===s.INT&&(J=s.RG32I)),E===s.RGB_INTEGER&&(G===s.UNSIGNED_BYTE&&(J=s.RGB8UI),G===s.UNSIGNED_SHORT&&(J=s.RGB16UI),G===s.UNSIGNED_INT&&(J=s.RGB32UI),G===s.BYTE&&(J=s.RGB8I),G===s.SHORT&&(J=s.RGB16I),G===s.INT&&(J=s.RGB32I)),E===s.RGBA_INTEGER&&(G===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),G===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),G===s.UNSIGNED_INT&&(J=s.RGBA32UI),G===s.BYTE&&(J=s.RGBA8I),G===s.SHORT&&(J=s.RGBA16I),G===s.INT&&(J=s.RGBA32I)),E===s.RGB&&(G===s.UNSIGNED_SHORT&&gt&&(J=gt.RGB16_EXT),G===s.SHORT&&gt&&(J=gt.RGB16_SNORM_EXT),G===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),G===s.UNSIGNED_INT_10F_11F_11F_REV&&(J=s.R11F_G11F_B10F)),E===s.RGBA){let K=ct?Rr:ue.getTransfer(et);G===s.FLOAT&&(J=s.RGBA32F),G===s.HALF_FLOAT&&(J=s.RGBA16F),G===s.UNSIGNED_BYTE&&(J=K===ge?s.SRGB8_ALPHA8:s.RGBA8),G===s.UNSIGNED_SHORT&&gt&&(J=gt.RGBA16_EXT),G===s.SHORT&&gt&&(J=gt.RGBA16_SNORM_EXT),G===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),G===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function x(C,E){let G;return C?E===null||E===Xn||E===hs?G=s.DEPTH24_STENCIL8:E===Ln?G=s.DEPTH32F_STENCIL8:E===$s&&(G=s.DEPTH24_STENCIL8,Ht("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Xn||E===hs?G=s.DEPTH_COMPONENT24:E===Ln?G=s.DEPTH_COMPONENT32F:E===$s&&(G=s.DEPTH_COMPONENT16),G}function M(C,E){return S(C)===!0||C.isFramebufferTexture&&C.minFilter!==$e&&C.minFilter!==pn?Math.log2(Math.max(E.width,E.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?E.mipmaps.length:1}function R(C){let E=new WeakRef(C);n.get(C).__ref=E,m.add(E),y.register(C,E,E)}function T(C){let E=n.get(C).__ref;E!==void 0&&(m.delete(E),y.unregister(E))}function I(C){z(C.target)}function D(C){P(C.target)}function z(C){C.removeEventListener("dispose",I),T(C),W(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&f.delete(C)}function P(C){C.removeEventListener("dispose",D),T(C),it(C)}function B(){for(let C of m){let E=C.deref();E!==void 0&&(E.isRenderTarget===!0?P(E):z(E))}m.clear(),f.clear()}function W(C){let E=n.get(C);if(E.__webglInit===void 0)return;let G=C.source,st=d.get(G);if(st){let et=st[E.__cacheKey];et.usedTimes--,et.usedTimes===0&&k(C),Object.keys(st).length===0&&d.delete(G)}n.remove(C)}function k(C){let E=n.get(C);s.deleteTexture(E.__webglTexture);let G=C.source,st=d.get(G);delete st[E.__cacheKey],a.memory.textures--}function it(C){let E=n.get(C);E.__depthDisposeCallback&&E.__depthDisposeCallback();let G=C.depthTexture;if(G&&G.renderTarget===C&&z(G),C.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(E.__webglFramebuffer[et]))for(let ct=0;ct<E.__webglFramebuffer[et].length;ct++)s.deleteFramebuffer(E.__webglFramebuffer[et][ct]);else s.deleteFramebuffer(E.__webglFramebuffer[et]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[et])}else{if(Array.isArray(E.__webglFramebuffer))for(let et=0;et<E.__webglFramebuffer.length;et++)s.deleteFramebuffer(E.__webglFramebuffer[et]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let et=0;et<E.__webglColorRenderbuffer.length;et++)E.__webglColorRenderbuffer[et]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[et]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let st=C.textures;for(let et=0,ct=st.length;et<ct;et++){let gt=n.get(st[et]);gt.__webglTexture&&(s.deleteTexture(gt.__webglTexture),a.memory.textures--),n.remove(st[et])}n.remove(C)}let X=0;function tt(){X=0}function Q(){return X}function St(C){X=C}function Nt(){let C=X;return C>=i.maxTextures&&Ht("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+i.maxTextures),X+=1,C}function $(C){let E=[];return E.push(C.wrapS),E.push(C.wrapT),E.push(C.wrapR||0),E.push(C.magFilter),E.push(C.minFilter),E.push(C.anisotropy),E.push(C.internalFormat),E.push(C.format),E.push(C.type),E.push(C.generateMipmaps),E.push(C.mipmapsAutoUpdate),E.push(C.premultiplyAlpha),E.push(C.flipY),E.push(C.unpackAlignment),E.push(C.colorSpace),E.join()}function yt(C,E){let G=n.get(C);if(C.isVideoTexture&&De(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){let st=C.image;if(st===null)Ht("WebGLRenderer: Texture marked for update but no image data found.");else if(st.complete===!1)Ht("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(G,C,E);return}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,G.__webglTexture,s.TEXTURE0+E)}function Rt(C,E){let G=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){lt(G,C,E);return}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,G.__webglTexture,s.TEXTURE0+E)}function Ot(C,E){let G=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){lt(G,C,E);return}e.bindTexture(s.TEXTURE_3D,G.__webglTexture,s.TEXTURE0+E)}function vt(C,E){let G=n.get(C);if(C.version>0&&G.__version!==C.version){Et(G,C,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,G.__webglTexture,s.TEXTURE0+E)}let Bt={[is]:s.REPEAT,[jn]:s.CLAMP_TO_EDGE,[yo]:s.MIRRORED_REPEAT},Se={[$e]:s.NEAREST,[Ef]:s.NEAREST_MIPMAP_NEAREST,[aa]:s.NEAREST_MIPMAP_LINEAR,[pn]:s.LINEAR,[jo]:s.LINEAR_MIPMAP_NEAREST,[_i]:s.LINEAR_MIPMAP_LINEAR},kt={[Cf]:s.NEVER,[bh]:s.ALWAYS,[If]:s.LESS,[vh]:s.LEQUAL,[Pf]:s.EQUAL,[Mh]:s.GEQUAL,[Lf]:s.GREATER,[Nf]:s.NOTEQUAL};function Qt(C,E){if(E.type===Ln&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===pn||E.magFilter===jo||E.magFilter===aa||E.magFilter===_i||E.minFilter===pn||E.minFilter===jo||E.minFilter===aa||E.minFilter===_i)&&Ht("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,Bt[E.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Bt[E.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Bt[E.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,Se[E.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,Se[E.minFilter]),E.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,kt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===$e||E.minFilter!==aa&&E.minFilter!==_i||E.type===Ln&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let G=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function re(C,E){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,E.addEventListener("dispose",I),R(E));let st=E.source,et=d.get(st);et===void 0&&(et={},d.set(st,et));let ct=$(E);if(ct!==C.__cacheKey){et[ct]===void 0&&(et[ct]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,G=!0),et[ct].usedTimes++;let gt=et[C.__cacheKey];gt!==void 0&&(et[C.__cacheKey].usedTimes--,gt.usedTimes===0&&k(E)),C.__cacheKey=ct,C.__webglTexture=et[ct].texture}return G}function nt(C,E,G){return Math.floor(Math.floor(C/G)/E)}function ut(C,E,G,st){let ct=C.updateRanges;if(ct.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,E.width,E.height,G,st,E.data);else{ct.sort((L,j)=>L.start-j.start);let gt=0;for(let L=1;L<ct.length;L++){let j=ct[gt],Z=ct[L],dt=j.start+j.count,at=nt(Z.start,E.width,4),ht=nt(j.start,E.width,4);Z.start<=dt+1&&at===ht&&nt(Z.start+Z.count-1,E.width,4)===at?j.count=Math.max(j.count,Z.start+Z.count-j.start):(++gt,ct[gt]=Z)}ct.length=gt+1;let J=e.getParameter(s.UNPACK_ROW_LENGTH),K=e.getParameter(s.UNPACK_SKIP_PIXELS),ft=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,E.width);for(let L=0,j=ct.length;L<j;L++){let Z=ct[L],dt=Math.floor(Z.start/4),at=Math.ceil(Z.count/4),ht=dt%E.width,Ut=Math.floor(dt/E.width),Kt=at,rt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ht),e.pixelStorei(s.UNPACK_SKIP_ROWS,Ut),e.texSubImage2D(s.TEXTURE_2D,0,ht,Ut,Kt,rt,G,st,E.data)}C.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,J),e.pixelStorei(s.UNPACK_SKIP_PIXELS,K),e.pixelStorei(s.UNPACK_SKIP_ROWS,ft)}}function lt(C,E,G){let st=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(st=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(st=s.TEXTURE_3D);let et=re(C,E),ct=E.source;e.bindTexture(st,C.__webglTexture,s.TEXTURE0+G);let gt=n.get(ct);if(ct.version!==gt.__version||et===!0){if(e.activeTexture(s.TEXTURE0+G),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let rt=ue.getPrimaries(ue.workingColorSpace),Ft=E.colorSpace===vi?null:ue.getPrimaries(E.colorSpace),Jt=E.colorSpace===vi||rt===Ft?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Jt)}e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment);let K=v(E.image,!1,i.maxTextureSize);K=zt(E,K);let ft=r.convert(E.format,E.colorSpace),L=r.convert(E.type),j=w(E.internalFormat,ft,L,E.normalized,E.colorSpace,E.isVideoTexture);Qt(st,E);let Z,dt=E.mipmaps,at=E.isVideoTexture!==!0,ht=gt.__version===void 0||et===!0,Ut=ct.dataReady,Kt=M(E,K);if(E.isDepthTexture)j=x(E.format===yi,E.type),ht&&(at?e.texStorage2D(s.TEXTURE_2D,1,j,K.width,K.height):e.texImage2D(s.TEXTURE_2D,0,j,K.width,K.height,0,ft,L,null));else if(E.isDataTexture)if(dt.length>0){at&&ht&&e.texStorage2D(s.TEXTURE_2D,Kt,j,dt[0].width,dt[0].height);for(let rt=0,Ft=dt.length;rt<Ft;rt++)Z=dt[rt],at?Ut&&e.texSubImage2D(s.TEXTURE_2D,rt,0,0,Z.width,Z.height,ft,L,Z.data):e.texImage2D(s.TEXTURE_2D,rt,j,Z.width,Z.height,0,ft,L,Z.data);E.generateMipmaps=!1}else at?(ht&&e.texStorage2D(s.TEXTURE_2D,Kt,j,K.width,K.height),Ut&&ut(E,K,ft,L)):e.texImage2D(s.TEXTURE_2D,0,j,K.width,K.height,0,ft,L,K.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){at&&ht&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Kt,j,dt[0].width,dt[0].height,K.depth);for(let rt=0,Ft=dt.length;rt<Ft;rt++)if(Z=dt[rt],E.format!==Yn)if(ft!==null)if(at){if(Ut)if(E.layerUpdates.size>0){let Jt=Ih(Z.width,Z.height,E.format,E.type);for(let Mt of E.layerUpdates){let xe=Z.data.subarray(Mt*Jt/Z.data.BYTES_PER_ELEMENT,(Mt+1)*Jt/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,rt,0,0,Mt,Z.width,Z.height,1,ft,xe)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,rt,0,0,0,Z.width,Z.height,K.depth,ft,Z.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,rt,j,Z.width,Z.height,K.depth,0,Z.data,0,0);else Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?Ut&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,rt,0,0,0,Z.width,Z.height,K.depth,ft,L,Z.data):e.texImage3D(s.TEXTURE_2D_ARRAY,rt,j,Z.width,Z.height,K.depth,0,ft,L,Z.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{at&&ht&&e.texStorage2D(s.TEXTURE_2D,Kt,j,dt[0].width,dt[0].height);for(let rt=0,Ft=dt.length;rt<Ft;rt++)Z=dt[rt],E.format!==Yn?ft!==null?at?Ut&&e.compressedTexSubImage2D(s.TEXTURE_2D,rt,0,0,Z.width,Z.height,ft,Z.data):e.compressedTexImage2D(s.TEXTURE_2D,rt,j,Z.width,Z.height,0,Z.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?Ut&&e.texSubImage2D(s.TEXTURE_2D,rt,0,0,Z.width,Z.height,ft,L,Z.data):e.texImage2D(s.TEXTURE_2D,rt,j,Z.width,Z.height,0,ft,L,Z.data)}else if(E.isDataArrayTexture)if(at){if(ht&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Kt,j,K.width,K.height,K.depth),Ut)if(E.layerUpdates.size>0){let rt=Ih(K.width,K.height,E.format,E.type);for(let Ft of E.layerUpdates){let Jt=K.data.subarray(Ft*rt/K.data.BYTES_PER_ELEMENT,(Ft+1)*rt/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Ft,K.width,K.height,1,ft,L,Jt)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,ft,L,K.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,j,K.width,K.height,K.depth,0,ft,L,K.data);else if(E.isData3DTexture)at?(ht&&e.texStorage3D(s.TEXTURE_3D,Kt,j,K.width,K.height,K.depth),Ut&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,ft,L,K.data)):e.texImage3D(s.TEXTURE_3D,0,j,K.width,K.height,K.depth,0,ft,L,K.data);else if(E.isFramebufferTexture){if(ht)if(at)e.texStorage2D(s.TEXTURE_2D,Kt,j,K.width,K.height);else{let rt=K.width,Ft=K.height;for(let Jt=0;Jt<Kt;Jt++)e.texImage2D(s.TEXTURE_2D,Jt,j,rt,Ft,0,ft,L,null),rt>>=1,Ft>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in s){let rt=s.canvas;if(rt.hasAttribute("layoutsubtree")||rt.setAttribute("layoutsubtree","true"),K.parentNode!==rt){rt.appendChild(K),f.add(E),rt.onpaint=Ft=>{let Jt=Ft.changedElements;for(let Mt of f)Jt.includes(Mt.image)&&(Mt.needsUpdate=!0)},rt.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,K);else{let Jt=s.RGBA,Mt=s.RGBA,xe=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Jt,Mt,xe,K)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(dt.length>0){if(at&&ht){let rt=Vt(dt[0]);e.texStorage2D(s.TEXTURE_2D,Kt,j,rt.width,rt.height)}for(let rt=0,Ft=dt.length;rt<Ft;rt++)Z=dt[rt],at?Ut&&e.texSubImage2D(s.TEXTURE_2D,rt,0,0,ft,L,Z):e.texImage2D(s.TEXTURE_2D,rt,j,ft,L,Z);E.generateMipmaps=!1}else if(at){if(ht){let rt=Vt(K);e.texStorage2D(s.TEXTURE_2D,Kt,j,rt.width,rt.height)}Ut&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ft,L,K)}else e.texImage2D(s.TEXTURE_2D,0,j,ft,L,K);S(E)&&E.mipmapsAutoUpdate===!0&&_(st),gt.__version=ct.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function Et(C,E,G){if(E.image.length!==6)return;let st=re(C,E),et=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+G);let ct=n.get(et);if(et.version!==ct.__version||st===!0){e.activeTexture(s.TEXTURE0+G);let gt=ue.getPrimaries(ue.workingColorSpace),J=E.colorSpace===vi?null:ue.getPrimaries(E.colorSpace),K=E.colorSpace===vi||gt===J?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let ft=E.isCompressedTexture||E.image[0].isCompressedTexture,L=E.image[0]&&E.image[0].isDataTexture,j=[];for(let Mt=0;Mt<6;Mt++)!ft&&!L?j[Mt]=v(E.image[Mt],!0,i.maxCubemapSize):j[Mt]=L?E.image[Mt].image:E.image[Mt],j[Mt]=zt(E,j[Mt]);let Z=j[0],dt=r.convert(E.format,E.colorSpace),at=r.convert(E.type),ht=w(E.internalFormat,dt,at,E.normalized,E.colorSpace),Ut=E.isVideoTexture!==!0,Kt=ct.__version===void 0||st===!0,rt=et.dataReady,Ft=M(E,Z);Qt(s.TEXTURE_CUBE_MAP,E);let Jt;if(E.isDepthTexture){if(ht=x(E.format===yi,E.type),Kt)if(Ut)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,ht,Z.width,Z.height);else for(let Mt=0;Mt<6;Mt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,ht,Z.width,Z.height,0,dt,at,null)}else if(ft){Ut&&Kt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Ft,ht,Z.width,Z.height);for(let Mt=0;Mt<6;Mt++){Jt=j[Mt].mipmaps;for(let xe=0;xe<Jt.length;xe++){let Xe=Jt[xe];E.format!==Yn?dt!==null?Ut?rt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe,0,0,Xe.width,Xe.height,dt,Xe.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe,ht,Xe.width,Xe.height,0,Xe.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ut?rt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe,0,0,Xe.width,Xe.height,dt,at,Xe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe,ht,Xe.width,Xe.height,0,dt,at,Xe.data)}}}else{if(Jt=E.mipmaps,Ut&&Kt){Jt.length>0&&Ft++;let Mt=Vt(j[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Ft,ht,Mt.width,Mt.height)}for(let Mt=0;Mt<6;Mt++)if(L){Ut?rt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,j[Mt].width,j[Mt].height,dt,at,j[Mt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,ht,j[Mt].width,j[Mt].height,0,dt,at,j[Mt].data);for(let xe=0;xe<Jt.length;xe++){let wi=Jt[xe].image[Mt].image;Ut?rt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe+1,0,0,wi.width,wi.height,dt,at,wi.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe+1,ht,wi.width,wi.height,0,dt,at,wi.data)}}else{Ut?rt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,dt,at,j[Mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,ht,dt,at,j[Mt]);for(let xe=0;xe<Jt.length;xe++){let Xe=Jt[xe];Ut?rt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe+1,0,0,dt,at,Xe.image[Mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,xe+1,ht,dt,at,Xe.image[Mt])}}}S(E)&&E.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),ct.__version=et.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function _t(C,E,G,st,et,ct){let gt=r.convert(G.format,G.colorSpace),J=r.convert(G.type),K=w(G.internalFormat,gt,J,G.normalized,G.colorSpace),ft=n.get(E),L=n.get(G);if(L.__renderTarget=E,!ft.__hasExternalTextures){let j=Math.max(1,E.width>>ct),Z=Math.max(1,E.height>>ct);et===s.TEXTURE_3D||et===s.TEXTURE_2D_ARRAY?e.texImage3D(et,ct,K,j,Z,E.depth,0,gt,J,null):e.texImage2D(et,ct,K,j,Z,0,gt,J,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),mt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,st,et,L.__webglTexture,0,_e(E)):(et===s.TEXTURE_2D||et>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,st,et,L.__webglTexture,ct),e.bindFramebuffer(s.FRAMEBUFFER,null)}function $t(C,E,G){if(s.bindRenderbuffer(s.RENDERBUFFER,C),E.depthBuffer){let st=E.depthTexture,et=st&&st.isDepthTexture?st.type:null,ct=x(E.stencilBuffer,et),gt=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;mt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,_e(E),ct,E.width,E.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,_e(E),ct,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,ct,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,gt,s.RENDERBUFFER,C)}else{let st=E.textures;for(let et=0;et<st.length;et++){let ct=st[et],gt=r.convert(ct.format,ct.colorSpace),J=r.convert(ct.type),K=w(ct.internalFormat,gt,J,ct.normalized,ct.colorSpace);mt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,_e(E),K,E.width,E.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,_e(E),K,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,K,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Dt(C,E,G){let st=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let et=n.get(E.depthTexture);et.__renderTarget=E;let ct=st?E.depthTexture.image[0]:E.depthTexture.image;(!et.__webglTexture||ct.width!==E.width||ct.height!==E.height)&&(ct.width=E.width,ct.height=E.height,E.depthTexture.needsUpdate=!0),st?vt(E.depthTexture,0):yt(E.depthTexture,0);let gt=et.__webglTexture,J=_e(E),K=st?s.TEXTURE_CUBE_MAP_POSITIVE_X+G:s.TEXTURE_2D,ft=E.depthTexture.format===yi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(E.depthTexture.format===pi)mt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,K,gt,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,ft,K,gt,0);else if(E.depthTexture.format===yi)mt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,K,gt,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,ft,K,gt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ae(C){let E=n.get(C),G=C.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==C.depthTexture){let st=C.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),st){let et=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,st.removeEventListener("dispose",et)};st.addEventListener("dispose",et),E.__depthDisposeCallback=et}E.__boundDepthTexture=st}if(C.depthTexture&&!E.__autoAllocateDepthBuffer)if(G)for(let st=0;st<6;st++)Dt(E.__webglFramebuffer[st],C,st);else C.texture.mipmaps.length>0?Dt(E.__webglFramebuffer[0],C,0):Dt(E.__webglFramebuffer,C,0);else if(G){E.__webglDepthbuffer=[];for(let st=0;st<6;st++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[st]),E.__webglDepthbuffer[st]===void 0)E.__webglDepthbuffer[st]=s.createRenderbuffer(),$t(E.__webglDepthbuffer[st],C,!1);else{let et=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=E.__webglDepthbuffer[st];s.bindRenderbuffer(s.RENDERBUFFER,ct),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,ct)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),$t(E.__webglDepthbuffer,C,!1);else{let et=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,ct),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,ct)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function oe(C,E,G){let st=n.get(C);E!==void 0&&_t(st.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),G!==void 0&&ae(C)}function pe(C){let E=C.texture,G=n.get(C),st=n.get(E);C.addEventListener("dispose",D),R(C);let et=C.textures,ct=C.isWebGLCubeRenderTarget===!0,gt=et.length>1;if(gt||(st.__webglTexture===void 0&&(st.__webglTexture=s.createTexture()),st.__version=E.version,a.memory.textures++),ct){G.__webglFramebuffer=[];for(let J=0;J<6;J++)if(E.mipmaps.length>0){G.__webglFramebuffer[J]=[];for(let K=0;K<E.mipmaps.length;K++)G.__webglFramebuffer[J][K]=s.createFramebuffer()}else G.__webglFramebuffer[J]=s.createFramebuffer()}else{if(E.mipmaps.length>0){G.__webglFramebuffer=[];for(let J=0;J<E.mipmaps.length;J++)G.__webglFramebuffer[J]=s.createFramebuffer()}else G.__webglFramebuffer=s.createFramebuffer();if(gt)for(let J=0,K=et.length;J<K;J++){let ft=n.get(et[J]);ft.__webglTexture===void 0&&(ft.__webglTexture=s.createTexture(),a.memory.textures++)}if(C.samples>0&&mt(C)===!1){G.__webglMultisampledFramebuffer=s.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let J=0;J<et.length;J++){let K=et[J];G.__webglColorRenderbuffer[J]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,G.__webglColorRenderbuffer[J]);let ft=r.convert(K.format,K.colorSpace),L=r.convert(K.type),j=w(K.internalFormat,ft,L,K.normalized,K.colorSpace,C.isXRRenderTarget===!0),Z=_e(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Z,j,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+J,s.RENDERBUFFER,G.__webglColorRenderbuffer[J])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=s.createRenderbuffer(),$t(G.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(ct){e.bindTexture(s.TEXTURE_CUBE_MAP,st.__webglTexture),Qt(s.TEXTURE_CUBE_MAP,E);for(let J=0;J<6;J++)if(E.mipmaps.length>0)for(let K=0;K<E.mipmaps.length;K++)_t(G.__webglFramebuffer[J][K],C,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,K);else _t(G.__webglFramebuffer[J],C,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);S(E)?_(s.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(gt){for(let J=0,K=et.length;J<K;J++){let ft=et[J],L=n.get(ft),j=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(j=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(j,L.__webglTexture),Qt(j,ft),_t(G.__webglFramebuffer,C,ft,s.COLOR_ATTACHMENT0+J,j,0),S(ft)&&_(j)}e.unbindTexture()}else{let J=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(J,st.__webglTexture),Qt(J,E),E.mipmaps.length>0)for(let K=0;K<E.mipmaps.length;K++)_t(G.__webglFramebuffer[K],C,E,s.COLOR_ATTACHMENT0,J,K);else _t(G.__webglFramebuffer,C,E,s.COLOR_ATTACHMENT0,J,0);S(E)?_(J):E.mipmaps.length>0&&s.texParameteri(J,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&ae(C)}function O(C){let E=C.textures;for(let G=0,st=E.length;G<st;G++){let et=E[G];if(S(et)&&et.mipmapsAutoUpdate===!0){let ct=b(C),gt=n.get(et).__webglTexture;e.bindTexture(ct,gt),_(ct),e.unbindTexture()}}}let Oe=[];function te(C){if(C.samples>0){if(mt(C)===!1){let E=C.textures,G=C.width,st=C.height,et=s.COLOR_BUFFER_BIT,ct=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=n.get(C),J=E.length>1;if(J)for(let ft=0;ft<E.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,gt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let ft=0;ft<E.length;ft++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(et|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(et|=s.STENCIL_BUFFER_BIT)),J){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,gt.__webglColorRenderbuffer[ft]);let L=n.get(E[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,L,0)}s.blitFramebuffer(0,0,G,st,0,0,G,st,et,s.NEAREST),l===!0&&(Oe.length=0,Oe.push(s.COLOR_ATTACHMENT0+ft),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Oe.push(ct),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Oe))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),J)for(let ft=0;ft<E.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,gt.__webglColorRenderbuffer[ft]);let L=n.get(E[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,gt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,L,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let E=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function _e(C){return Math.min(i.maxSamples,C.samples)}function mt(C){let E=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function De(C){let E=a.render.frame;h.get(C)!==E&&(h.set(C,E),C.update())}function zt(C,E){let G=C.colorSpace,st=C.format,et=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==Ar&&G!==vi&&(ue.getTransfer(G)===ge?(st!==Yn||et!==xn)&&Ht("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Gt("WebGLTextures: Unsupported texture color space:",G)),E}function Vt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Nt,this.resetTextureUnits=tt,this.getTextureUnits=Q,this.setTextureUnits=St,this.setTexture2D=yt,this.setTexture2DArray=Rt,this.setTexture3D=Ot,this.setTextureCube=vt,this.rebindTextures=oe,this.setupRenderTarget=pe,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=te,this.setupDepthRenderbuffer=ae,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=mt,this.dispose=B}function y_(s,t){function e(n,i=vi){let r,a=ue.getTransfer(i);if(n===xn)return s.UNSIGNED_BYTE;if(n===tl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===el)return s.UNSIGNED_SHORT_5_5_5_1;if(n===gh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===xh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===ph)return s.BYTE;if(n===mh)return s.SHORT;if(n===$s)return s.UNSIGNED_SHORT;if(n===Qo)return s.INT;if(n===Xn)return s.UNSIGNED_INT;if(n===Ln)return s.FLOAT;if(n===qn)return s.HALF_FLOAT;if(n===_h)return s.ALPHA;if(n===yh)return s.RGB;if(n===Yn)return s.RGBA;if(n===pi)return s.DEPTH_COMPONENT;if(n===yi)return s.DEPTH_STENCIL;if(n===nl)return s.RED;if(n===il)return s.RED_INTEGER;if(n===zi)return s.RG;if(n===sl)return s.RG_INTEGER;if(n===rl)return s.RGBA_INTEGER;if(n===oa||n===la||n===ca||n===ha)if(a===ge)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===oa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===la)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===oa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===la)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ca)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ha)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===al||n===ol||n===ll||n===cl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===al)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ol)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ll)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===cl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===hl||n===ul||n===fl||n===dl||n===pl||n===ua||n===ml)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===hl||n===ul)return a===ge?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===fl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===dl)return r.COMPRESSED_R11_EAC;if(n===pl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ua)return r.COMPRESSED_RG11_EAC;if(n===ml)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===gl||n===xl||n===_l||n===yl||n===vl||n===Ml||n===bl||n===Sl||n===wl||n===El||n===Tl||n===Al||n===Rl||n===Cl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===gl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===_l)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===yl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===vl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ml)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===bl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===El)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Tl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Al)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Rl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Cl)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Il||n===Pl||n===Ll)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Il)return a===ge?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Nl||n===Dl||n===fa||n===Ul)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Nl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Dl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===fa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ul)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var v_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,M_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,zh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Gr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new en({vertexShader:v_,fragmentShader:M_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ve(new Vn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},kh=class extends Qn{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,m=null,y=typeof XRWebGLBinding<"u",g=new zh,p={},v=e.getContextAttributes(),S=null,_=null,b=[],w=[],x=new ot,M=null,R=null,T=new Ze;T.viewport=new Re;let I=new Ze;I.viewport=new Re;let D=[T,I],z=new Zo,P=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let yt=b[$];return yt===void 0&&(yt=new Bs,b[$]=yt),yt.getTargetRaySpace()},this.getControllerGrip=function($){let yt=b[$];return yt===void 0&&(yt=new Bs,b[$]=yt),yt.getGripSpace()},this.getHand=function($){let yt=b[$];return yt===void 0&&(yt=new Bs,b[$]=yt),yt.getHandSpace()};function W($){let yt=w.indexOf($.inputSource);if(yt===-1)return;let Rt=b[yt];Rt!==void 0&&(Rt.update($.inputSource,$.frame,c||a),Rt.dispatchEvent({type:$.type,data:$.inputSource}))}function k(){i.removeEventListener("select",W),i.removeEventListener("selectstart",W),i.removeEventListener("selectend",W),i.removeEventListener("squeeze",W),i.removeEventListener("squeezestart",W),i.removeEventListener("squeezeend",W),i.removeEventListener("end",k),i.removeEventListener("inputsourceschange",it);for(let $=0;$<b.length;$++){let yt=w[$];yt!==null&&(w[$]=null,b[$].disconnect(yt))}P=null,B=null,g.reset();for(let $ in p)delete p[$];if(t.setRenderTarget(S),d=null,u=null,f=null,i=null,_=null,Nt.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(x.width,x.height,!1),R!==null){let $=R.camera;$.fov=R.fov,$.zoom=R.zoom,$.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Ht("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&Ht("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&y&&(f=new XRWebGLBinding(i,e)),f},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function($){if(i=$,i!==null){if(S=t.getRenderTarget(),i.addEventListener("select",W),i.addEventListener("selectstart",W),i.addEventListener("selectend",W),i.addEventListener("squeeze",W),i.addEventListener("squeezestart",W),i.addEventListener("squeezeend",W),i.addEventListener("end",k),i.addEventListener("inputsourceschange",it),v.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(x),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Rt=null,Ot=null,vt=null;v.depth&&(vt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Rt=v.stencil?yi:pi,Ot=v.stencil?hs:Xn);let Bt={colorFormat:e.RGBA8,depthFormat:vt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Bt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),_=new bn(u.textureWidth,u.textureHeight,{format:Yn,type:xn,depthTexture:new mi(u.textureWidth,u.textureHeight,Ot,void 0,void 0,void 0,void 0,void 0,void 0,Rt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Rt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,Rt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new bn(d.framebufferWidth,d.framebufferHeight,{format:Yn,type:xn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Nt.setContext(i),Nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function it($){for(let yt=0;yt<$.removed.length;yt++){let Rt=$.removed[yt],Ot=w.indexOf(Rt);Ot>=0&&(w[Ot]=null,b[Ot].disconnect(Rt))}for(let yt=0;yt<$.added.length;yt++){let Rt=$.added[yt],Ot=w.indexOf(Rt);if(Ot===-1){for(let Bt=0;Bt<b.length;Bt++)if(Bt>=w.length){w.push(Rt),Ot=Bt;break}else if(w[Bt]===null){w[Bt]=Rt,Ot=Bt;break}if(Ot===-1)break}let vt=b[Ot];vt&&vt.connect(Rt)}}function X($,yt){yt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(yt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(i===null)return;let yt=$.near,Rt=$.far;g.texture!==null&&(g.depthNear>0&&(yt=g.depthNear),g.depthFar>0&&(Rt=g.depthFar)),z.near=I.near=T.near=yt,z.far=I.far=T.far=Rt,(P!==z.near||B!==z.far)&&(i.updateRenderState({depthNear:z.near,depthFar:z.far}),P=z.near,B=z.far),z.layers.mask=$.layers.mask|6,T.layers.mask=z.layers.mask&-5,I.layers.mask=z.layers.mask&-3;let Ot=$.parent,vt=z.cameras;X(z,Ot);for(let Bt=0;Bt<vt.length;Bt++)X(vt[Bt],Ot);z.projectionMatrix.copy(T.projectionMatrix),z.projectionMatrixInverse.copy(T.projectionMatrixInverse),R===null&&$.isPerspectiveCamera&&(R={camera:$,fov:$.fov,zoom:$.zoom}),tt($,z,Ot)};function tt($,yt,Rt){Rt===null?$.matrix.copy(yt.matrixWorld):($.matrix.copy(Rt.matrixWorld),$.matrix.invert(),$.matrix.multiply(yt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(yt.projectionMatrix),$.projectionMatrixInverse.copy(yt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Mo*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function($){l=$,u!==null&&(u.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(z)},this.getCameraTexture=function($){return p[$]};let Q=null;function St($,yt){if(h=yt.getViewerPose(c||a),m=yt,h!==null){let Rt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let Ot=!1;Rt.length!==z.cameras.length&&(z.cameras.length=0,Ot=!0);for(let kt=0;kt<Rt.length;kt++){let Qt=Rt[kt],re=null;if(d!==null)re=d.getViewport(Qt);else{let ut=f.getViewSubImage(u,Qt);re=ut.viewport,kt===0&&(t.setRenderTargetTextures(_,ut.colorTexture,ut.depthStencilTexture),t.setRenderTarget(_))}let nt=D[kt];nt===void 0&&(nt=new Ze,nt.layers.enable(kt),nt.viewport=new Re,D[kt]=nt),nt.matrix.fromArray(Qt.transform.matrix),nt.matrix.decompose(nt.position,nt.quaternion,nt.scale),nt.projectionMatrix.fromArray(Qt.projectionMatrix),nt.projectionMatrixInverse.copy(nt.projectionMatrix).invert(),nt.viewport.set(re.x,re.y,re.width,re.height),kt===0&&(z.matrix.copy(nt.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),Ot===!0&&z.cameras.push(nt)}let vt=i.enabledFeatures;if(vt&&vt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&y){f=n.getBinding();let kt=f.getDepthInformation(Rt[0]);kt&&kt.isValid&&kt.texture&&g.init(kt,i.renderState)}if(vt&&vt.includes("camera-access")&&y){t.state.unbindTexture(),f=n.getBinding();for(let kt=0;kt<Rt.length;kt++){let Qt=Rt[kt].camera;if(Qt){let re=p[Qt];re||(re=new Gr,p[Qt]=re);let nt=f.getCameraImage(Qt);re.sourceTexture=nt}}}}for(let Rt=0;Rt<b.length;Rt++){let Ot=w[Rt],vt=b[Rt];Ot!==null&&vt!==void 0&&vt.update(Ot,yt,c||a)}Q&&Q($,yt),yt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:yt}),m=null}let Nt=new md;Nt.setAnimationLoop(St),this.setAnimationLoop=function($){Q=$},this.dispose=function(){}}},b_=new ne,Ed=new Xt;Ed.set(-1,0,0,0,1,0,0,0,1);function S_(s,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Ah(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,v,S,_){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),f(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),u(g,p),p.isMeshPhysicalMaterial&&d(g,p,_)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),y(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,v,S):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Je&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Je&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let v=t.get(p),S=v.envMap,_=v.envMapRotation;S&&(g.envMap.value=S,g.envMapRotation.value.setFromMatrix4(b_.makeRotationFromEuler(_)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Ed),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,v,S){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*v,g.scale.value=S*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function f(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function u(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,v){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Je&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function y(g,p){let v=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function w_(s,t,e,n){let i={},r={};function a(v,S){let _=S.program;n.uniformBlockBinding(v,_,i[v.id])}function o(v,S){let _=i[v.id];_===void 0&&(m(v),_=l(v),i[v.id]=_,v.addEventListener("dispose",g));let b=S.program;n.updateUBOMapping(v,b);let w=t.render.frame;r[v.id]!==w&&(c(v),r[v.id]=w)}function l(v){let S=s.createBuffer(),_=v.__size,b=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,_,b),s.bindBuffer(s.UNIFORM_BUFFER,null),S}function c(v){let S=i[v.id],_=v.uniforms,b=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let w=0,x=_.length;w<x;w++){let M=_[w];if(Array.isArray(M))for(let R=0,T=M.length;R<T;R++)h(M[R],w,R,b);else h(M,w,0,b)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(v,S,_,b){if(u(v,S,_,b)===!0){let w=v.__offset,x=v.value;if(Array.isArray(x)){let M=0;for(let R=0;R<x.length;R++){let T=x[R],I=y(T,!0);f(T,v.__data,M),M+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else f(x,v.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,v.__data)}}function f(v,S,_){typeof v=="number"||typeof v=="boolean"?S[_]=v:v.isMatrix3?(S[_]=v.elements[0],S[_+1]=v.elements[1],S[_+2]=v.elements[2],S[_+3]=0,S[_+4]=v.elements[3],S[_+5]=v.elements[4],S[_+6]=v.elements[5],S[_+7]=0,S[_+8]=v.elements[6],S[_+9]=v.elements[7],S[_+10]=v.elements[8],S[_+11]=0):ArrayBuffer.isView(v)?S.set(v.subarray(0,S.length-_),_):v.toArray(S,_)}function u(v,S,_,b){let w=v.value,x=S+"_"+_;if(Array.isArray(w)){b[x]===void 0&&(b[x]=[]);let M=b[x],R=!1;for(let T=0;T<w.length;T++)d(w[T],M,T)===!0&&(R=!0);return R}return d(w,b,x)}function d(v,S,_){if(S[_]===void 0)return typeof v=="number"||typeof v=="boolean"?S[_]=v:ArrayBuffer.isView(v)?S[_]=v.slice():S[_]=v.clone(),!0;{let b=S[_];if(typeof v=="number"||typeof v=="boolean"){if(b!==v)return S[_]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(b.equals(v)===!1)return b.copy(v),!0}}return!1}function m(v){let S=v.uniforms,_=0,b=16;for(let x=0,M=S.length;x<M;x++){let R=Array.isArray(S[x])?S[x]:[S[x]];for(let T=0,I=R.length;T<I;T++){let D=R[T],z=Array.isArray(D.value)?D.value:[D.value],P=Array.isArray(S[x])||Array.isArray(D.value),B=_;for(let k=0,it=z.length;k<it;k++){let X=z[k],tt=y(X,P),Q=_%b,St=Q%tt.boundary,Nt=Q+St;_+=St,Nt!==0&&b-Nt<tt.storage&&(_+=b-Nt),k===0&&(B=_),_+=tt.storage}let W=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new W((_-B)/Float32Array.BYTES_PER_ELEMENT),D.__offset=B}}let w=_%b;return w>0&&(_+=b-w),v.__size=_,v.__cache={},this}function y(v,S){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=16,_.storage=48):v.isMatrix4?(_.boundary=16,_.storage=64):v.isTexture?Ht("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(_.boundary=16,_.storage=v.byteLength):Ht("WebGLRenderer: Unsupported uniform value type.",v),S===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function g(v){let S=v.target;S.removeEventListener("dispose",g),s.deleteBuffer(i[S.id]),delete i[S.id],delete r[S.id]}function p(){for(let v in i)s.deleteBuffer(i[v]);i={},r={}}return{bind:a,update:o,dispose:p}}var E_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ni=null;function T_(){return ni===null&&(ni=new Or(E_,16,16,zi,qn),ni.name="DFG_LUT",ni.minFilter=pn,ni.magFilter=pn,ni.wrapS=jn,ni.wrapT=jn,ni.generateMipmaps=!1,ni.needsUpdate=!0),ni}var Bl=class{constructor(t={}){let{canvas:e=Uf(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=xn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let y=d,g=new Set([rl,sl,il]),p=new Set([xn,Xn,$s,hs,tl,el]),v=new Uint32Array(4),S=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]},b=null,w=null,x=[],M=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,I=!1,D=null,z=null,P=null,B=null;this._outputColorSpace=je;let W=0,k=0,it=null,X=-1,tt=null,Q=new Re,St=new Re,Nt=null,$=new At(0),yt=0,Rt=e.width,Ot=e.height,vt=1,Bt=null,Se=null,kt=new Re(0,0,Rt,Ot),Qt=new Re(0,0,Rt,Ot),re=!1,nt=new Li,ut=new Eo,lt=!1,Et=!1,_t=new ne,$t=new U,Dt=new Re,ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},oe=!1;function pe(){return it===null?vt:1}let O=n;function Oe(A,F){return e.getContext(A,F)}let te,_e,mt,De,zt,Vt,C,E,G,st,et,ct,gt,J,K,ft,L,j,Z,dt,at,ht,Ut;try{let A={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Ft,!1),e.addEventListener("webglcontextrestored",Jt,!1),e.addEventListener("webglcontextcreationerror",Mt,!1),O===null){let F="webgl2";if(O=Oe(F,A),O===null)throw Oe(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Kt()}catch(A){throw e.removeEventListener("webglcontextlost",Ft,!1),e.removeEventListener("webglcontextrestored",Jt,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),Gt("WebGLRenderer: "+A.message),A}function Kt(){te=new O1(O),te.init(),at=new y_(O,te),_e=new T1(O,te,t,at),mt=new x_(O,te),_e.reversedDepthBuffer&&u&&mt.buffers.depth.setReversed(!0),z=O.createFramebuffer(),P=O.createFramebuffer(),B=O.createFramebuffer(),De=new k1(O),zt=new i_,Vt=new __(O,te,mt,zt,_e,at,De),C=new F1(T),E=new Gm(O),ht=new w1(O,E),G=new B1(O,E,De,ht),st=new G1(O,G,E,ht,De),j=new H1(O,_e,Vt),K=new A1(zt),et=new n_(T,C,te,_e,ht,K),ct=new S_(T,zt),gt=new r_,J=new u_(te),L=new S1(T,C,mt,st,m,l),ft=new g_(T,st,_e),Ut=new w_(O,De,_e,mt),Z=new E1(O,te,De),dt=new z1(O,te,De),De.programs=et.programs,T.capabilities=_e,T.extensions=te,T.properties=zt,T.renderLists=gt,T.shadowMap=ft,T.state=mt,T.info=De}y!==xn&&(R=new W1(y,e.width,e.height,o,i,r));let rt=new kh(T,O);this.xr=rt,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let A=te.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=te.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return vt},this.setPixelRatio=function(A){A!==void 0&&(vt=A,this.setSize(Rt,Ot,!1))},this.getSize=function(A){return A.set(Rt,Ot)},this.setSize=function(A,F,Y=!0){if(rt.isPresenting){Ht("WebGLRenderer: Can't change size while VR device is presenting.");return}Rt=A,Ot=F,e.width=Math.floor(A*vt),e.height=Math.floor(F*vt),Y===!0&&(e.style.width=A+"px",e.style.height=F+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(Rt*vt,Ot*vt).floor()},this.setDrawingBufferSize=function(A,F,Y){Rt=A,Ot=F,vt=Y,e.width=Math.floor(A*Y),e.height=Math.floor(F*Y),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(y===xn){Gt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){Ht("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(Q)},this.getViewport=function(A){return A.copy(kt)},this.setViewport=function(A,F,Y,H){A.isVector4?kt.set(A.x,A.y,A.z,A.w):kt.set(A,F,Y,H),mt.viewport(Q.copy(kt).multiplyScalar(pe()).round())},this.getScissor=function(A){return A.copy(Qt)},this.setScissor=function(A,F,Y,H){A.isVector4?Qt.set(A.x,A.y,A.z,A.w):Qt.set(A,F,Y,H),mt.scissor(St.copy(Qt).multiplyScalar(pe()).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(A){mt.setScissorTest(re=A)},this.setOpaqueSort=function(A){Bt=A},this.setTransparentSort=function(A){Se=A},this.getClearColor=function(A){return A.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,Y=!0){let H=0;if(A){let V=!1;if(it!==null){let xt=it.texture.format;V=g.has(xt)}if(V){let xt=it.texture.type,Ct=p.has(xt),pt=L.getClearColor(),wt=L.getClearAlpha(),Lt=pt.r,Yt=pt.g,le=pt.b;Ct?(v[0]=Lt,v[1]=Yt,v[2]=le,v[3]=wt,O.clearBufferuiv(O.COLOR,0,v)):(S[0]=Lt,S[1]=Yt,S[2]=le,S[3]=wt,O.clearBufferiv(O.COLOR,0,S))}else H|=O.COLOR_BUFFER_BIT}F&&(H|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(H|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&O.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",Ft,!1),e.removeEventListener("webglcontextrestored",Jt,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),L.dispose(),gt.dispose(),J.dispose(),Vt.dispose(),zt.dispose(),C.dispose(),st.dispose(),G.dispose(),ht.dispose(),Ut.dispose(),et.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",cu),rt.removeEventListener("sessionend",hu),Xi.stop()};function Ft(A){A.preventDefault(),wh("WebGLRenderer: Context Lost."),I=!0}function Jt(){wh("WebGLRenderer: Context Restored."),I=!1;let A=De.autoReset,F=ft.enabled,Y=ft.autoUpdate,H=ft.needsUpdate,V=ft.type;Kt(),De.autoReset=A,ft.enabled=F,ft.autoUpdate=Y,ft.needsUpdate=H,ft.type=V}function Mt(A){Gt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function xe(A){let F=A.target;F.removeEventListener("dispose",xe),Xe(F)}function Xe(A){wi(A),zt.remove(A)}function wi(A){let F=zt.get(A).programs;F!==void 0&&(F.forEach(function(Y){et.releaseProgram(Y)}),A.isShaderMaterial&&et.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,Y,H,V,xt){F===null&&(F=ae);let Ct=V.isMesh&&V.matrixWorld.determinantAffine()<0,pt=yp(A,F,Y,H,V);mt.setMaterial(H,Ct);let wt=Y.index,Lt=1;if(H.wireframe===!0){if(wt=G.getWireframeAttribute(Y),wt===void 0)return;Lt=2}let Yt=Y.drawRange,le=Y.attributes.position,It=Yt.start*Lt,ce=(Yt.start+Yt.count)*Lt;xt!==null&&(It=Math.max(It,xt.start*Lt),ce=Math.min(ce,(xt.start+xt.count)*Lt)),wt!==null?(It=Math.max(It,0),ce=Math.min(ce,wt.count)):le!=null&&(It=Math.max(It,0),ce=Math.min(ce,le.count));let Be=ce-It;if(Be<0||Be===1/0)return;ht.setup(V,H,pt,Y,wt);let Me,ye=Z;if(wt!==null&&(Me=E.get(wt),ye=dt,ye.setIndex(Me)),V.isMesh)H.wireframe===!0?(mt.setLineWidth(H.wireframeLinewidth*pe()),ye.setMode(O.LINES)):ye.setMode(O.TRIANGLES);else if(V.isLine){let nn=H.linewidth;nn===void 0&&(nn=1),mt.setLineWidth(nn*pe()),V.isLineSegments?ye.setMode(O.LINES):V.isLineLoop?ye.setMode(O.LINE_LOOP):ye.setMode(O.LINE_STRIP)}else V.isPoints?ye.setMode(O.POINTS):V.isSprite&&ye.setMode(O.TRIANGLES);if(V.isBatchedMesh)if(te.get("WEBGL_multi_draw"))ye.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let nn=V._multiDrawStarts,Pt=V._multiDrawCounts,fn=V._multiDrawCount,me=wt?E.get(wt).bytesPerElement:1,qi=zt.get(H).currentProgram.getUniforms();for(let sn=0;sn<fn;sn++)qi.setValue(O,"_gl_DrawID",sn),ye.render(nn[sn]/me,Pt[sn])}else if(V.isInstancedMesh)ye.renderInstances(It,Be,V.count);else if(Y.isInstancedBufferGeometry){let nn=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Pt=Math.min(Y.instanceCount,nn);ye.renderInstances(It,Be,Pt)}else ye.render(It,Be)};function lu(A,F,Y,H){D!==null&&A.isNodeMaterial&&D.setObject(H,A),lt===!0&&K.setState(A,Y,!1),A.transparent===!0&&A.side===ln&&A.forceSinglePass===!1?(A.side=Je,A.needsUpdate=!0,fr(A,F,H),A.side=Bi,A.needsUpdate=!0,fr(A,F,H),A.side=ln):fr(A,F,H)}this.compile=function(A,F,Y=null){Y===null&&(Y=A),D!==null&&D.renderStart(A,F,Y),w=J.get(Y),w.init(F),M.push(w),Y.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(w.pushLight(V),V.castShadow&&w.pushShadow(V))}),A!==Y&&A.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(w.pushLight(V),V.castShadow&&w.pushShadow(V))}),w.setupLights(),D!==null&&D.updateLights(w.state.lightsArray),Et=this.localClippingEnabled,lt=K.init(this.clippingPlanes,Et),lt===!0&&K.setGlobalState(this.clippingPlanes,F),D!==null&&ft.render(w.state.shadowsArray,Y,F);let H=new Set;return A.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let xt=V.material;if(xt)if(Array.isArray(xt))for(let Ct=0;Ct<xt.length;Ct++){let pt=xt[Ct];lu(pt,Y,F,V),H.add(pt)}else lu(xt,Y,F,V),H.add(xt)}),w=M.pop(),D!==null&&D.renderEnd(),H},this.compileAsync=function(A,F,Y=null){let H=this.compile(A,F,Y);return new Promise(V=>{function xt(){if(H.forEach(function(Ct){let wt=zt.get(Ct).currentProgram;(wt===void 0||wt.isReady())&&H.delete(Ct)}),H.size===0){V(A);return}setTimeout(xt,10)}te.get("KHR_parallel_shader_compile")!==null?xt():setTimeout(xt,10)})};let pc=null;function xp(A){pc&&pc(A)}function cu(){Xi.stop()}function hu(){Xi.start()}let Xi=new md;Xi.setAnimationLoop(xp),typeof self<"u"&&Xi.setContext(self),this.setAnimationLoop=function(A){pc=A,rt.setAnimationLoop(A),A===null?Xi.stop():Xi.start()},rt.addEventListener("sessionstart",cu),rt.addEventListener("sessionend",hu),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){Gt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;D!==null&&D.renderStart(A,F);let Y=rt.enabled===!0&&rt.isPresenting===!0,H=R!==null&&(it===null||Y)&&R.begin(T,it);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(F),F=rt.getCamera()),A.isScene===!0&&A.onBeforeRender(T,A,F,it),w=J.get(A,M.length),w.init(F),w.state.textureUnits=Vt.getTextureUnits(),M.push(w),_t.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?ut.setFromArrayCamera(F):nt.setFromProjectionMatrix(_t,Rn,F.reversedDepth),Et=this.localClippingEnabled,lt=K.init(this.clippingPlanes,Et),b=gt.get(A,x.length),b.init(),x.push(b),this.info.render.frame++,rt.enabled===!0&&rt.isPresenting===!0){let Ct=T.xr.getDepthSensingMesh();Ct!==null&&mc(Ct,F,-1/0,T.sortObjects)}mc(A,F,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(w.state.lightsArray),T.sortObjects===!0&&b.sort(Bt,Se),oe=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,oe&&L.addToRenderList(b,A),this.info.autoReset===!0&&this.info.reset(),lt===!0&&K.beginShadows();let V=w.state.shadowsArray;if(ft.render(V,A,F),lt===!0&&K.endShadows(),(H&&R.hasRenderPass())===!1){let Ct=b.opaque,pt=b.transmissive;if(w.setupLights(),F.isArrayCamera){let wt=F.cameras;if(pt.length>0)for(let Lt=0,Yt=wt.length;Lt<Yt;Lt++){let le=wt[Lt];fu(Ct,pt,A,le)}oe&&L.render(A);for(let Lt=0,Yt=wt.length;Lt<Yt;Lt++){let le=wt[Lt];uu(b,A,le,le.viewport)}}else pt.length>0&&fu(Ct,pt,A,F),oe&&L.render(A),uu(b,A,F)}it!==null&&k===0&&(Vt.updateMultisampleRenderTarget(it),Vt.updateRenderTargetMipmap(it)),H&&R.end(T),A.isScene===!0&&A.onAfterRender(T,A,F),ht.resetDefaultState(),X=-1,tt=null,M.pop(),M.length>0?(w=M[M.length-1],Vt.setTextureUnits(w.state.textureUnits),lt===!0&&K.setGlobalState(T.clippingPlanes,w.state.camera)):w=null,x.pop(),x.length>0?b=x[x.length-1]:b=null,D!==null&&D.renderEnd()};function mc(A,F,Y,H){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)Y=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)w.pushLight(A),A.castShadow&&w.pushShadow(A);else if(A.isSprite){let Ct=F.isArrayCamera?ut:nt;if(!A.frustumCulled||A.intersectsFrustum(Ct)){H&&Dt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(_t);let pt=st.update(A),wt=A.material;wt.visible&&b.push(A,pt,wt,Y,Dt.z,null,F)}}else if(A.isMesh||A.isLine||A.isPoints){let Ct=F.isArrayCamera?ut:nt;if(!A.frustumCulled||A.intersectsFrustum(Ct)){let pt=st.update(A),wt=A.material;if(H&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Dt.copy(A.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Dt.copy(pt.boundingSphere.center)),Dt.applyMatrix4(A.matrixWorld).applyMatrix4(_t)),Array.isArray(wt)){let Lt=pt.groups;for(let Yt=0,le=Lt.length;Yt<le;Yt++){let It=Lt[Yt],ce=wt[It.materialIndex];ce&&ce.visible&&b.push(A,pt,ce,Y,Dt.z,It,F)}}else wt.visible&&b.push(A,pt,wt,Y,Dt.z,null,F)}}}let xt=A.children;for(let Ct=0,pt=xt.length;Ct<pt;Ct++)mc(xt[Ct],F,Y,H)}function uu(A,F,Y,H){let{opaque:V,transmissive:xt,transparent:Ct}=A;w.setupLightsView(Y),lt===!0&&K.setGlobalState(T.clippingPlanes,Y),H&&mt.viewport(Q.copy(H)),V.length>0&&Ia(V,F,Y),xt.length>0&&Ia(xt,F,Y),Ct.length>0&&Ia(Ct,F,Y),mt.buffers.depth.setTest(!0),mt.buffers.depth.setMask(!0),mt.buffers.color.setMask(!0),mt.setPolygonOffset(!1)}function fu(A,F,Y,H){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[H.id]===void 0){let It=te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[H.id]=new bn(1,1,{generateMipmaps:!0,type:It?qn:xn,minFilter:_i,samples:Math.max(4,_e.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ue.workingColorSpace})}let xt=w.state.transmissionRenderTarget[H.id],Ct=H.viewport||Q;xt.setSize(Ct.z*T.transmissionResolutionScale,Ct.w*T.transmissionResolutionScale);let pt=T.getRenderTarget(),wt=T.getActiveCubeFace(),Lt=T.getActiveMipmapLevel();T.setRenderTarget(xt),T.getClearColor($),yt=T.getClearAlpha(),yt<1&&T.setClearColor(16777215,.5),T.clear(),oe&&L.render(Y);let Yt=T.toneMapping;T.toneMapping=ei;let le=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),w.setupLightsView(H),lt===!0&&K.setGlobalState(T.clippingPlanes,H),Ia(A,Y,H),Vt.updateMultisampleRenderTarget(xt),Vt.updateRenderTargetMipmap(xt),te.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let ce=0,Be=F.length;ce<Be;ce++){let Me=F[ce],{object:ye,geometry:nn,material:Pt,group:fn}=Me;if(Pt.side===ln&&ye.layers.test(H.layers)){let me=Pt.side;Pt.side=Je,Pt.needsUpdate=!0,du(ye,Y,H,nn,Pt,fn),Pt.side=me,Pt.needsUpdate=!0,It=!0}}It===!0&&(Vt.updateMultisampleRenderTarget(xt),Vt.updateRenderTargetMipmap(xt))}T.setRenderTarget(pt,wt,Lt),T.setClearColor($,yt),le!==void 0&&(H.viewport=le),T.toneMapping=Yt}function Ia(A,F,Y){let H=F.isScene===!0?F.overrideMaterial:null;for(let V=0,xt=A.length;V<xt;V++){let Ct=A[V],{object:pt,geometry:wt,group:Lt}=Ct,Yt=Ct.material;Yt.allowOverride===!0&&H!==null&&(Yt=H),pt.layers.test(Y.layers)&&du(pt,F,Y,wt,Yt,Lt)}}function du(A,F,Y,H,V,xt){D!==null&&V.isNodeMaterial&&D.setObject(A,V),A.onBeforeRender(T,F,Y,H,V,xt),A.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),V.onBeforeRender(T,F,Y,H,A,xt),V.transparent===!0&&V.side===ln&&V.forceSinglePass===!1?(V.side=Je,V.needsUpdate=!0,T.renderBufferDirect(Y,F,H,V,A,xt),V.side=Bi,V.needsUpdate=!0,T.renderBufferDirect(Y,F,H,V,A,xt),V.side=ln):T.renderBufferDirect(Y,F,H,V,A,xt),A.onAfterRender(T,F,Y,H,V,xt)}function pu(A){let F=0;for(let Y of A)Y.texture!==null&&F++;return F}function fr(A,F,Y){F.isScene!==!0&&(F=ae);let H=zt.get(A),V=w.state.lights,xt=w.state.shadowsArray,Ct=V.state.version,pt=et.getParameters(A,V.state,xt,F,Y,w.state.lightProbeGridArray),wt=et.getProgramCacheKey(pt),Lt=H.programs;H.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;let Yt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;H.envMap=C.get(A.envMap||H.environment,Yt),H.envMapRotation=H.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Lt===void 0&&(A.addEventListener("dispose",xe),Lt=new Map,H.programs=Lt,H.programVariants=new Map);let le=Lt.get(wt);if(le!==void 0){if(H.currentProgram===le&&H.lightsStateVersion===Ct)return gu(A,pt),le}else pt.uniforms=et.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,Y,pt),A.onBeforeCompile(pt,T),le=et.acquireProgram(pt,wt),Lt.set(wt,le),H.uniforms=pt.uniforms;let It=H.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(It.clippingPlanes=K.uniform),gu(A,pt),H.needsLights=Mp(A),H.lightsStateVersion=Ct,H.needsLights&&(It.ambientLightColor.value=V.state.ambient,It.lightProbe.value=V.state.probe,It.sunLights.value=V.state.sun,It.sunLightShadows.value=V.state.sunShadow,It.directionalLights.value=V.state.directional,It.directionalLightShadows.value=V.state.directionalShadow,It.spotLights.value=V.state.spot,It.spotLightShadows.value=V.state.spotShadow,It.rectAreaLights.value=V.state.rectArea,It.ltc_1.value=V.state.rectAreaLTC1,It.ltc_2.value=V.state.rectAreaLTC2,It.pointLights.value=V.state.point,It.pointLightShadows.value=V.state.pointShadow,It.hemisphereLights.value=V.state.hemi,It.sunShadowMatrix.value=V.state.sunShadowMatrix,It.sunShadowCascade.value=V.state.sunShadowCascade,It.directionalShadowMatrix.value=V.state.directionalShadowMatrix,It.spotLightMatrix.value=V.state.spotLightMatrix,It.spotLightMap.value=V.state.spotLightMap,It.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=pu(w.state.lightProbeGridArray),H.currentProgram=le,H.uniformsList=null,le}function _p(A,F,Y,H,V){let xt=zt.get(A),Ct=xt.currentProgram.id+","+H+","+V,pt=xt.programVariants.get(Ct);return pt===void 0?(pt=fr(A,F,Y),xt.programVariants.set(Ct,pt)):(xt.currentProgram=pt,xt.uniformsList=null,xt.outputColorSpace=H,xt.toneMapping=V),pt}function mu(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=Ks.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function gu(A,F){let Y=zt.get(A);Y.outputColorSpace=F.outputColorSpace,Y.batching=F.batching,Y.batchingColor=F.batchingColor,Y.instancing=F.instancing,Y.instancingColor=F.instancingColor,Y.instancingMorph=F.instancingMorph,Y.skinning=F.skinning,Y.morphTargets=F.morphTargets,Y.morphNormals=F.morphNormals,Y.morphColors=F.morphColors,Y.morphTargetsCount=F.morphTargetsCount,Y.numClippingPlanes=F.numClippingPlanes,Y.numIntersection=F.numClipIntersection,Y.vertexAlphas=F.vertexAlphas,Y.vertexTangents=F.vertexTangents,Y.toneMapping=F.toneMapping}function yp(A,F,Y,H,V){F.isScene!==!0&&(F=ae),Vt.resetTextureUnits();let xt=F.fog,Ct=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,pt=it===null?T.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ue.workingColorSpace,wt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Lt=C.get(H.envMap||Ct,wt),Yt=H.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,le=!!Y.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),It=!!Y.morphAttributes.position,ce=!!Y.morphAttributes.normal,Be=!!Y.morphAttributes.color,Me=ei;H.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(Me=T.toneMapping);let ye=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,nn=ye!==void 0?ye.length:0,Pt=zt.get(H),fn=w.state.lights;if(lt===!0&&(Et===!0||A!==tt)){let Ie=A===tt&&H.id===X;K.setState(H,A,Ie)}let me=!1,qi=!1;H.version===Pt.__version?Pt.needsLights&&Pt.lightsStateVersion!==fn.state.version||V.isBatchedMesh&&Pt.batching===!1||!V.isBatchedMesh&&Pt.batching===!0||V.isBatchedMesh&&Pt.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Pt.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Pt.instancing===!1||!V.isInstancedMesh&&Pt.instancing===!0||V.isSkinnedMesh&&Pt.skinning===!1||!V.isSkinnedMesh&&Pt.skinning===!0||V.isInstancedMesh&&Pt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Pt.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Pt.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Pt.instancingMorph===!1&&V.morphTexture!==null||Pt.envMap!==Lt||H.fog===!0&&Pt.fog!==xt||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==K.numPlanes||Pt.numIntersection!==K.numIntersection)||Pt.vertexAlphas!==Yt||Pt.vertexTangents!==le||Pt.morphTargets!==It||Pt.morphNormals!==ce||Pt.morphColors!==Be||Pt.morphTargetsCount!==nn||Pt.numLightProbeGrids!==pu(w.state.lightProbeGridArray)?me=!0:(Pt.outputColorSpace!==pt||Pt.toneMapping!==Me)&&(qi=!0):(me=!0,Pt.__version=H.version);let sn=Pt.currentProgram;(me===!0||qi===!0)&&(sn=qi===!0?_p(H,F,V,pt,Me):fr(H,F,V),D&&H.isNodeMaterial&&D.onUpdateProgram(H,sn,Pt));let Pa=!1,Ei=!1,Yi=!1,de=sn.getUniforms(),Ke=Pt.uniforms;if(mt.useProgram(sn.program)&&(Pa=!0,Ei=!0,Yi=!0),H.id!==X&&(X=H.id,Ei=!0),Pa||tt!==A){mt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),de.setValue(O,"projectionMatrix",A.projectionMatrix),de.setValue(O,"viewMatrix",A.matrixWorldInverse);let qe=de.map.cameraPosition;qe!==void 0&&qe.setValue(O,$t.setFromMatrixPosition(A.matrixWorld)),_e.logarithmicDepthBuffer&&de.setValue(O,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&de.setValue(O,"isOrthographic",A.isOrthographicCamera===!0),tt!==A&&(tt=A,Ei=!0,Yi=!0)}if(Pt.needsLights&&(fn.state.sunShadowMap.length>0&&de.setValue(O,"sunShadowMap",fn.state.sunShadowMap,Vt),fn.state.directionalShadowMap.length>0&&de.setValue(O,"directionalShadowMap",fn.state.directionalShadowMap,Vt),fn.state.spotShadowMap.length>0&&de.setValue(O,"spotShadowMap",fn.state.spotShadowMap,Vt),fn.state.pointShadowMap.length>0&&de.setValue(O,"pointShadowMap",fn.state.pointShadowMap,Vt)),V.isSkinnedMesh){de.setOptional(O,V,"bindMatrix"),de.setOptional(O,V,"bindMatrixInverse");let Ie=V.skeleton;Ie&&(Ie.boneTexture===null&&Ie.computeBoneTexture(),de.setValue(O,"boneTexture",Ie.boneTexture,Vt))}V.isBatchedMesh&&(de.setOptional(O,V,"batchingTexture"),de.setValue(O,"batchingTexture",V._matricesTexture,Vt),de.setOptional(O,V,"batchingIdTexture"),de.setValue(O,"batchingIdTexture",V._indirectTexture,Vt),de.setOptional(O,V,"batchingColorTexture"),V._colorsTexture!==null&&de.setValue(O,"batchingColorTexture",V._colorsTexture,Vt));let Un=Y.morphAttributes;if((Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)&&j.update(V,Y,sn),(Ei||Pt.receiveShadow!==V.receiveShadow)&&(Pt.receiveShadow=V.receiveShadow,de.setValue(O,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(Ke.envMapIntensity.value=F.environmentIntensity),Ke.dfgLUT!==void 0&&(Ke.dfgLUT.value=T_()),Ei){if(de.setValue(O,"toneMappingExposure",T.toneMappingExposure),Pt.needsLights&&vp(Ke,Yi),xt&&H.fog===!0&&ct.refreshFogUniforms(Ke,xt),ct.refreshMaterialUniforms(Ke,H,vt,Ot,w.state.transmissionRenderTarget[A.id]),Pt.needsLights&&Pt.numLightProbeGrids>0){let Ie=_,qe=0;for(let oi of w.state.lightProbeGridArray)oi.texture!==null&&(Ie.textures[qe]=oi.texture,Ie.min[qe]=oi.boundingBox.min,Ie.max[qe]=oi.boundingBox.max,Ie.resolution[qe]=oi.resolution,qe++);for(let oi in Ie)Ie[oi].length=qe;Ke.probesSH.value=Ie.textures,Ke.probesMin.value=Ie.min,Ke.probesMax.value=Ie.max,Ke.probesResolution.value=Ie.resolution}Ks.upload(O,mu(Pt),Ke,Vt)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Ks.upload(O,mu(Pt),Ke,Vt),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&de.setValue(O,"center",V.center),de.setValue(O,"modelViewMatrix",V.modelViewMatrix),de.setValue(O,"normalMatrix",V.normalMatrix),de.setValue(O,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){let Ie=H.uniformsGroups;for(let qe=0,oi=Ie.length;qe<oi;qe++){let _u=Ie[qe];Ut.update(_u,sn),Ut.bind(_u,sn)}}return sn}function vp(A,F){A.ambientLightColor.needsUpdate=F,A.lightProbe.needsUpdate=F,A.sunLights.needsUpdate=F,A.sunLightShadows.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Mp(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return it},this.setRenderTargetTextures=function(A,F,Y){let H=zt.get(A);H.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),zt.get(A.texture).__webglTexture=F,zt.get(A.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Y,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let Y=zt.get(A);Y.__webglFramebuffer=F,Y.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,Y=0){it=A,W=F,k=Y;let H=null,V=!1,xt=!1;if(A){let pt=zt.get(A);if(pt.__useDefaultFramebuffer!==void 0){mt.bindFramebuffer(O.FRAMEBUFFER,pt.__webglFramebuffer),Q.copy(A.viewport),St.copy(A.scissor),Nt=A.scissorTest,mt.viewport(Q),mt.scissor(St),mt.setScissorTest(Nt),X=-1;return}else if(pt.__webglFramebuffer===void 0)Vt.setupRenderTarget(A);else if(pt.__hasExternalTextures)Vt.rebindTextures(A,zt.get(A.texture).__webglTexture,zt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Yt=A.depthTexture;if(pt.__boundDepthTexture!==Yt){if(Yt!==null&&zt.has(Yt)&&(A.width!==Yt.image.width||A.height!==Yt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Vt.setupDepthRenderbuffer(A)}}let wt=A.texture;(wt.isData3DTexture||wt.isDataArrayTexture||wt.isCompressedArrayTexture)&&(xt=!0);let Lt=zt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Lt[F])?H=Lt[F][Y]:H=Lt[F],V=!0):A.samples>0&&Vt.useMultisampledRTT(A)===!1?H=zt.get(A).__webglMultisampledFramebuffer:Array.isArray(Lt)?H=Lt[Y]:H=Lt,Q.copy(A.viewport),St.copy(A.scissor),Nt=A.scissorTest}else Q.copy(kt).multiplyScalar(vt).floor(),St.copy(Qt).multiplyScalar(vt).floor(),Nt=re;if(Y!==0&&(H=z),mt.bindFramebuffer(O.FRAMEBUFFER,H)&&mt.drawBuffers(A,H),mt.viewport(Q),mt.scissor(St),mt.setScissorTest(Nt),V){let pt=zt.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+F,pt.__webglTexture,Y)}else if(xt){let pt=F;for(let wt=0;wt<A.textures.length;wt++){let Lt=zt.get(A.textures[wt]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+wt,Lt.__webglTexture,Y,pt)}}else if(A!==null&&Y!==0){let pt=zt.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,pt.__webglTexture,Y)}X=-1};function xu(A){let F=zt.get(A);return(F.__readFormat!==A.format||F.__readType!==A.type)&&(F.__readFormat=A.format,F.__readType=A.type,F.__formatReadable=_e.textureFormatReadable(A.format),F.__typeReadable=_e.textureTypeReadable(A.type)),F}this.readRenderTargetPixels=function(A,F,Y,H,V,xt,Ct,pt=0){if(!(A&&A.isWebGLRenderTarget)){Gt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let wt=zt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ct!==void 0&&(wt=wt[Ct],Array.isArray(wt)&&(wt=wt[0])),wt){mt.bindFramebuffer(O.FRAMEBUFFER,wt);try{let Lt=A.textures[pt],Yt=Lt.format,le=Lt.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+pt);let It=xu(Lt);if(It.__formatReadable===!1){Gt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(It.__typeReadable===!1){Gt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-H&&Y>=0&&Y<=A.height-V&&O.readPixels(F,Y,H,V,at.convert(Yt),at.convert(le),xt)}finally{let Lt=it!==null?zt.get(it).__webglFramebuffer:null;mt.bindFramebuffer(O.FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(A,F,Y,H,V,xt,Ct,pt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let wt=zt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ct!==void 0&&(wt=wt[Ct],Array.isArray(wt)&&(wt=wt[0])),wt)if(F>=0&&F<=A.width-H&&Y>=0&&Y<=A.height-V){mt.bindFramebuffer(O.FRAMEBUFFER,wt);let Lt=A.textures[pt],Yt=Lt.format,le=Lt.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+pt);let It=xu(Lt);if(It.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(It.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ce=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,ce),O.bufferData(O.PIXEL_PACK_BUFFER,xt.byteLength,O.STREAM_READ),O.readPixels(F,Y,H,V,at.convert(Yt),at.convert(le),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);let Be=it!==null?zt.get(it).__webglFramebuffer:null;mt.bindFramebuffer(O.FRAMEBUFFER,Be);let Me=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Of(O,Me,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,ce),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,xt),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(ce),O.deleteSync(Me),xt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,Y=0){let H=Math.pow(2,-Y),V=Math.floor(A.image.width*H),xt=Math.floor(A.image.height*H),Ct=F!==null?F.x:0,pt=F!==null?F.y:0;Vt.setTexture2D(A,0),O.copyTexSubImage2D(O.TEXTURE_2D,Y,0,0,Ct,pt,V,xt),mt.unbindTexture()},this.copyTextureToTexture=function(A,F,Y=null,H=null,V=0,xt=0){let Ct,pt,wt,Lt,Yt,le,It,ce,Be,Me=A.isCompressedTexture?A.mipmaps[xt]:A.image;if(Y!==null)Ct=Y.max.x-Y.min.x,pt=Y.max.y-Y.min.y,wt=Y.isBox3?Y.max.z-Y.min.z:1,Lt=Y.min.x,Yt=Y.min.y,le=Y.isBox3?Y.min.z:0;else{let de=Math.pow(2,-V);Ct=Math.floor(Me.width*de),pt=Math.floor(Me.height*de),A.isDataArrayTexture?wt=Me.depth:A.isData3DTexture?wt=Math.floor(Me.depth*de):wt=1,Lt=0,Yt=0,le=0}H!==null?(It=H.x,ce=H.y,Be=H.z):(It=0,ce=0,Be=0);let ye=at.convert(F.format),nn=at.convert(F.type),Pt;F.isData3DTexture?(Vt.setTexture3D(F,0),Pt=O.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Vt.setTexture2DArray(F,0),Pt=O.TEXTURE_2D_ARRAY):(Vt.setTexture2D(F,0),Pt=O.TEXTURE_2D),mt.activeTexture(O.TEXTURE0),mt.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,F.flipY),mt.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),mt.pixelStorei(O.UNPACK_ALIGNMENT,F.unpackAlignment);let fn=mt.getParameter(O.UNPACK_ROW_LENGTH),me=mt.getParameter(O.UNPACK_IMAGE_HEIGHT),qi=mt.getParameter(O.UNPACK_SKIP_PIXELS),sn=mt.getParameter(O.UNPACK_SKIP_ROWS),Pa=mt.getParameter(O.UNPACK_SKIP_IMAGES);mt.pixelStorei(O.UNPACK_ROW_LENGTH,Me.width),mt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Me.height),mt.pixelStorei(O.UNPACK_SKIP_PIXELS,Lt),mt.pixelStorei(O.UNPACK_SKIP_ROWS,Yt),mt.pixelStorei(O.UNPACK_SKIP_IMAGES,le);let Ei=A.isDataArrayTexture||A.isData3DTexture,Yi=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let de=zt.get(A),Ke=zt.get(F),Un=zt.get(de.__renderTarget),Ie=zt.get(Ke.__renderTarget);mt.bindFramebuffer(O.READ_FRAMEBUFFER,Un.__webglFramebuffer),mt.bindFramebuffer(O.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let qe=0;qe<wt;qe++)Ei&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,zt.get(A).__webglTexture,V,le+qe),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,zt.get(F).__webglTexture,xt,Be+qe)),O.blitFramebuffer(Lt,Yt,Lt+Ct,Yt+pt,It,ce,It+Ct,ce+pt,O.DEPTH_BUFFER_BIT,O.NEAREST);mt.bindFramebuffer(O.READ_FRAMEBUFFER,null),mt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(V!==0||A.isRenderTargetTexture||zt.has(A)){let de=zt.get(A),Ke=zt.get(F);mt.bindFramebuffer(O.READ_FRAMEBUFFER,P),mt.bindFramebuffer(O.DRAW_FRAMEBUFFER,B);for(let Un=0;Un<wt;Un++)Ei?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,de.__webglTexture,V,le+Un):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,de.__webglTexture,V),Yi?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ke.__webglTexture,xt,Be+Un):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ke.__webglTexture,xt),V!==0?O.blitFramebuffer(Lt,Yt,Lt+Ct,Yt+pt,It,ce,It+Ct,ce+pt,O.COLOR_BUFFER_BIT,O.NEAREST):Yi?O.copyTexSubImage3D(Pt,xt,It,ce,Be+Un,Lt,Yt,Ct,pt):O.copyTexSubImage2D(Pt,xt,It,ce,Lt,Yt,Ct,pt);mt.bindFramebuffer(O.READ_FRAMEBUFFER,null),mt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Yi?A.isDataTexture||A.isData3DTexture?O.texSubImage3D(Pt,xt,It,ce,Be,Ct,pt,wt,ye,nn,Me.data):F.isCompressedArrayTexture?O.compressedTexSubImage3D(Pt,xt,It,ce,Be,Ct,pt,wt,ye,Me.data):O.texSubImage3D(Pt,xt,It,ce,Be,Ct,pt,wt,ye,nn,Me):A.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,xt,It,ce,Ct,pt,ye,nn,Me.data):A.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,xt,It,ce,Me.width,Me.height,ye,Me.data):O.texSubImage2D(O.TEXTURE_2D,xt,It,ce,Ct,pt,ye,nn,Me);mt.pixelStorei(O.UNPACK_ROW_LENGTH,fn),mt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,me),mt.pixelStorei(O.UNPACK_SKIP_PIXELS,qi),mt.pixelStorei(O.UNPACK_SKIP_ROWS,sn),mt.pixelStorei(O.UNPACK_SKIP_IMAGES,Pa),xt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&O.generateMipmap(Pt),mt.unbindTexture()},this.initRenderTarget=function(A){zt.get(A).__webglFramebuffer===void 0&&Vt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Vt.setTextureCube(A,0):A.isData3DTexture?Vt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Vt.setTexture2DArray(A,0):Vt.setTexture2D(A,0),mt.unbindTexture()},this.resetState=function(){W=0,k=0,it=null,mt.reset(),ht.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Rn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ue._getDrawingBufferColorSpace(t),e.unpackColorSpace=ue._getUnpackColorSpace()}};var Gl=null,Wl=null,Td=0,Hl=new Map;function Ad(){Gl=N.read("models.bin");let s=new DataView(Gl).getUint32(0,!0);Wl=JSON.parse(N.str(Gl,4,s)),Td=4+s}var Xl=s=>!!Wl?.[s],Vl=class extends Ee{constructor(t){super(),this.gid=t,this.kind=9}clone(){return this}applyMatrix4(){return this}},A_=s=>new At(s).getHex()*256+255;function tr(s,t){if(s.endsWith(".far"))return Hl.get("far")??Hl.set("far",new Vl(0)).get("far");let e=t?s+t:s,n=Hl.get(e);if(n)return n;let i=Wl[s];if(!i)throw new Error("no model "+s);let[r,a,o,l,c]=i;return Hl.set(e,n=new Vl(N.model(Gl,Td+r,a,o,...l,...c,t?A_(t):-1))),n}function Rd(s){for(let t of Object.keys(Wl))if(!t.endsWith(".far"))if(t.startsWith("wheel."))for(let e of s)tr(t,e);else tr(t)}var fs=new Le,Cd=new Le,ds=(s,t,e=!0)=>{let n=new ve(tr(s,t),fs);return n.castShadow=e,n};function Pd(s,t=!1){let e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new Ee;l.morphTargetsRelative=o;let c=0;for(let h=0;h<s.length;++h){let f=s[h],u=0,d=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in f.attributes){if(!n.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(f.attributes[m]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in f.morphAttributes){if(!i.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[m].length!==s[0].morphAttributes[m].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+m+'" morph attribute.'),null;a[m]===void 0&&(a[m]=[]),a[m].push(f.morphAttributes[m]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let m;if(e)m=f.index.count;else if(f.attributes.position!==void 0)m=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,m,h),c+=m}}if(e){let h=0,f=[];for(let u=0;u<s.length;++u){let d=s[u].index;for(let m=0;m<d.count;++m)f.push(d.getX(m)+h);h+=s[u].attributes.position.count}l.setIndex(f)}for(let h in r){let f=Id(r[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,f)}for(let h in a){let f=a[h][0].length;if(f!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<f;++u){let d=[];for(let y=0;y<a[h].length;++y)d.push(a[h][y][u]);let m=Id(d);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}}return l}function Id(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let a=new t(r),o=new Ue(a,e,n),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let f=l/e;for(let u=0,d=h.count;u<d;u++)for(let m=0;m<e;m++){let y=h.getComponent(u,m);o.setComponent(u+f,m,y)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}var Hi=(s,t)=>s[0]?.gid!==void 0?s[0]:Pd(s,t);var Hh=new Map,er=(s,t)=>{if(!Hh.has(s)){let e=t();e.deleteAttribute("uv"),Hh.set(s,e.index?e.toNonIndexed():e)}return Hh.get(s)},R_=new ne,C_=new on,I_=new Qe,P_=new U,L_=new U,Ld=new At,Mi={toy:new Le({vertexColors:!0,roughness:.42,metalness:0,envMapIntensity:.55}),metal:new Le({vertexColors:!0,roughness:.22,metalness:.85,envMapIntensity:1}),matte:new Wn({vertexColors:!0}),glow:new In({vertexColors:!0,color:new At(1.9,1.9,1.9)})},fe=class{constructor(t="toy",e=!1){this.base=t,this.parts={},this.lo=e}shade(t,e=.62){let n=t.attributes.position,i=t.attributes.normal,r=t.attributes.color;t.computeBoundingBox();let a=t.boundingBox.min.y,o=Math.max(.01,Math.min(2.2,t.boundingBox.max.y-a));for(let l=0;l<n.count;l++){let c=Math.min(1,(n.getY(l)-a)/o),h=e+(1-e)*Math.min(1,c*.75+.35+i.getY(l)*.3);r.setXYZ(l,r.getX(l)*h,r.getY(l)*h,r.getZ(l)*h)}return t}add(t,e,n=[0,0,0],i=[0,0,0],r=[1,1,1],a=this.base){let o=t.clone();o.applyMatrix4(R_.compose(P_.set(...n),C_.setFromEuler(I_.set(...i)),L_.set(...typeof r=="number"?[r,r,r]:r)));let l=o.attributes.position.count,c=new Float32Array(l*3);Ld.set(e);for(let h=0;h<l;h++)Ld.toArray(c,h*3);return o.setAttribute("color",new Ue(c,3)),(this.parts[a]??=[]).push(o),this}box(t,e,n,i,r,a,o){return this.add(er("box",()=>new Pn(1,1,1)),t,r,a,[e,n,i],o)}soft(t,e,n,i,r,a,o,l=.18){if(this.lo)return this.box(t,e,n,i,r,a,o);let c=`soft${e.toFixed(2)},${n.toFixed(2)},${i.toFixed(2)},${l}`;return this.add(er(c,()=>{let h=Math.min(l,e/2.05,n/2.05,i/2.05),f=new Hs,u=e/2-h,d=n/2-h;f.absarc(u,d,h*.999,0,Math.PI/2),f.absarc(-u,d,h*.999,Math.PI/2,Math.PI),f.absarc(-u,-d,h*.999,Math.PI,Math.PI*1.5),f.absarc(u,-d,h*.999,Math.PI*1.5,Math.PI*2);let m=Math.min(h,.08),y=new Qr(f,{depth:i-2*m,bevelEnabled:!0,bevelSize:m*.9,bevelThickness:m,bevelOffset:-m*.9,bevelSegments:2,curveSegments:3});return y.translate(0,0,-i/2+m),y}),t,r,a,1,o)}ball(t,e,n,i=[1,1,1],r,a=16){return this.lo&&(a=7),this.add(er("ball"+a,()=>new wn(1,a,Math.round(a*.65))),t,n,[0,0,0],i.map(o=>o*e),r)}cyl(t,e,n,i,r,a,o,l=16){if(this.lo){if(Math.max(e,n)<.06)return this;l=Math.min(l,6)}return this.add(er(`cyl${(e/Math.max(e,n,1e-6)).toFixed(2)},${(n/Math.max(e,n,1e-6)).toFixed(2)},${l}`,()=>new gi(e/Math.max(e,n),n/Math.max(e,n),1,l)),t,r,a,[Math.max(e,n),i,Math.max(e,n)],o)}torus(t,e,n,i,r,a=Math.PI*2,o,l=1){return this.lo?this:this.add(er(`tor${this.base==="matte"}${e},${n},${a.toFixed(2)}`,()=>this.base==="matte"?new Di(e,n,5,11,a):new Di(e,n,8,22,a)),t,i,r,l,o)}lathe(t,e,n,i,r,a=20){return this.lo&&(a=8),this.add(er("lathe"+JSON.stringify(e)+a,()=>new ta(e.map(o=>new ot(...o)),a)),t,n,i,1,r)}geometry(){return this.shade(Hi(Object.values(this.parts).flat()))}build(t=!0){let e=new be;for(let[n,i]of Object.entries(this.parts)){let r=new ve(n==="glow"?Hi(i):this.shade(Hi(i),.7),Mi[n]);r.castShadow=t&&n!=="glow",r.receiveShadow=n!=="glow",e.add(r)}return e}};var Nd=Math.PI/2,ql=U,Dd=new Le({color:"#bfefff",transparent:!0,opacity:.26,roughness:.05,metalness:.2,depthWrite:!1}),Vh=Dd.clone();Vh.color.set("#6fd0f8");Vh.opacity=.34;var N_={mowgli:{w:1,h:1,eye:.045},mads:{w:.9,h:.84,eye:.045,tip:[.04,.46,.02]},luna:{w:.88,h:.86,eye:.15,earAt:[.19,.33,-.02]},robot:{w:1.02,h:.98,eye:.17},trex:{w:1.12,h:1.08,eye:.3},chicken:{w:1.12,h:.86,eye:.16,wing:!0,tip:[0,.39,.02]},nick:{w:1.12,h:1.1,eye:.045,prop:[0,.57,-.03]},patrick:{w:1,h:1.14,eye:.045,tip:[.29,.33,.02],hairAt:[0,.08,-.27]},adam:{w:1.28,h:1.06,eye:.045},bluejay:{w:.92,h:.94,eye:.13,wing:!0,glass:.6,capeAt:[0,.32,-.22]},bear:{w:1.12,h:.92,eye:.12,earAt:[.25,.34,-.02]}};function D_(s,t,e,n,i){let r=new gi(1,1,1,10).toNonIndexed(),a=r.attributes.position;for(let o=0;o<a.count;o++){let l=a.getX(o),c=a.getZ(o);if(Math.hypot(l,c)<.1)continue;let f=Math.round((Math.atan2(l,c)/6.283+1)*10)%2,u=f?.46:1;a.setX(o,l*u),a.setZ(o,c*u)}r.computeVertexNormals(),r.deleteAttribute("uv"),s.add(r,t,e,i?[0,0,0]:[Nd,0,0],[n,.04,n])}function Ud(s){let t=N_[s.id],e=new be,n=(d,m)=>ds(`${s.id}.${d}`,null,m),i=(...d)=>{let m=new be;return m.add(...d),m},r={c:t,x:{},id:s.id},a=i(n("body")),o=i(n("head"));if(a.scale.set(t.w,t.h,t.w),o.position.set(0,.784*t.h+.02,.02),e.add(a,o),Xl(s.id+".eyes")&&(r.eyes=n("eyes",!1),r.eyes.position.y=t.eye,o.add(r.eyes)),Xl(s.id+".smile")&&(r.smile=n("smile",!1),r.open=n("open",!1),r.open.visible=!1,o.add(r.smile,r.open)),t.glass){let d=new ve(new wn(t.glass,32,20,0,Math.PI*2,.42,Math.PI-.42),Vh);d.position.y=.1,d.renderOrder=3;let m=new ve(new Di(t.glass*Math.sin(.42),.022,8,32).rotateX(Nd),Dd);m.position.y=.1+t.glass*Math.cos(.42),m.renderOrder=4,o.add(d,m)}r.arms=[1,-1].map(d=>{let m=d>0?"L":"R",y=n("arm"+m,!1),g=n("hand"+m,!1),p=i(y,g);return p.position.set(d*.26*t.w,.46*t.h,.03),e.add(p),{arm:p,tube:y,hand:g,s:d,p:new ql(d*.2,.28,.54),t:new ql}});let l=i(ds("drv.wheel",null,!1));l.position.set(0,.28,.58),l.rotation.x=-.45,e.add(l),r.wheel=l;let c=r.x;for(let[d,m]of[["scarf",4],["tail",3],["ears",2],["feet",2],["tip",1],["prop",1],["hair",1],["cape",1],["ant",1],["jaw",1],["wag",1]])Xl(`${s.id}.${d}0`)&&(c[d]=Array.from({length:m},(y,g)=>i(n(d+g,d==="tail"||d==="hair"||d==="cape"))));let h=(d,m,y)=>{d.position.set(...y),m.add(d)},f=(d,m,y)=>{let g=e;d.forEach((p,v)=>{h(p,g,v?y:m),g=p})},u=(d,m,[y,g,p])=>d.forEach((v,S)=>h(v,m,[(S?1:-1)*y,g,p]));return c.scarf&&f(c.scarf,[.1,.56,-.16],[0,0,-.24]),c.tail&&f(c.tail,[0,.14,-.32],[0,.02,-.24]),c.ears&&u(c.ears,o,t.earAt),c.feet&&u(c.feet,e,[.38,.22,.86]),c.jaw&&h(c.jaw[0],o,[0,0,.02]),c.wag&&h(c.wag[0],e,[0,.12,-.3]),c.prop&&h(c.prop[0],o,t.prop),c.tip&&h(c.tip[0],o,t.tip),c.hair&&h(c.hair[0],o,t.hairAt),c.cape&&h(c.cape[0],e,t.capeAt),c.ant&&h(c.ant[0],o,[.16,.44,-.05]),r.head=o,r.torso=a,r.g=e,r.blink=Math.random()*3,e.userData.rig=r,_a(r,{},1,0),e}var Gh=new ql,U_=new ql(0,0,1),Gi=(s,t,e,n)=>s+(t-s)*(1-Math.exp(-e*n));function _a(s,t,e,n){let i=s.c,r=t.steer??0,a=Math.min(1.3,t.speed??0),[o,l]=s.arms,c=s.x,h=Math.min(1,a)+(t.boost?.5:0),f=i.h,u=(T,I=0)=>Math.sin(n*T+I),d=-r*1.5;s.wheel.rotation.z=Gi(s.wheel.rotation.z,-d*-1,14,e);let m=(T,I)=>T.t.set(Math.cos(d*-1+I)*.2,.28+Math.sin(-d+I)*.18,.55+Math.sin(-d+I)*.06);m(o,.25),m(l,Math.PI-.25);let y=-.05+Math.min(.12,a*.08),g=-r*.55,p=r*.16+(t.drift??0)*.18,v=0,S=r*.12+(t.drift??0)*.16,_=a*.06,b=!1,w=1,x=u(22+a*8)*.008*Math.min(1,a*2),M=(T,I,D=0)=>T.t.set(T.s*(.46+D*.12),I*f+D*.06,.12);if(t.hit)p=u(17)*.45,y=u(13)*.25,M(o,.95,u(19)),M(l,.95,u(19,1.5)),b=!0,w=.25;else if(t.done==="win")M(o,1.35,u(9)),M(l,1.35,u(9,1.3)),p=u(4.5)*.18,y=-.18,v=Math.abs(u(5.5))*.14,b=u(3)>-.4;else if(t.done==="lose")y=.42+u(1.6)*.04,p=u(1.3)*.08,M(o,.2),M(l,.2),o.t.z=l.t.z=.4,w=.55;else if(t.done)M(l,1.25,u(8)),p=u(3)*.12,b=u(2)>0;else if(t.air)M(o,1.3,u(14)),M(l,1.3,u(14,2)),y=-.25,b=!0,v=.05;else if(t.act==="throw"){let T=t.u;l.t.set(-.42,(1.15-T*.5)*f,t.back?.35-T*.95:-.3+T*1.05),y=.05,_=-.12+T*.3,b=T>.35,t.back&&(g=1.2)}else if(t.act==="cheer")M(l,1.35,u(16)),p=u(10)*.14,b=!0;else if(t.boost)y=-.24,_=-.16,b=!0;else if(t.drift){let T=t.drift>0?o:l;s.id!=="robot"&&T.t.set(T.s*.62,.72*f+u(12)*.03,.05)}else t.idle&&(g=u(.9)*.45,p=u(1.3)*.07,u(.55)>.45&&(M(l,1.2,u(10)),b=!0),v=u(2.4)*.012);t.look&&!t.hit&&!t.done&&(g=t.look),t.lookBack&&(g=2.3);let R=s.head.rotation;if(R.x=Gi(R.x,y,12,e),R.y=Gi(R.y,g,9,e),R.z=Gi(R.z,p,12,e),s.g.rotation.x=Gi(s.g.rotation.x,_,8,e),s.g.rotation.z=Gi(s.g.rotation.z,S,9,e),s.lift=Gi(s.lift??0,v+(t.done==="win"?.12:0),12,e),s.torso.position.y=s.lift,s.torso.scale.y=f*(1+u(3)*.012+x),s.head.position.y=.8*f*.98+.02+s.lift+x,i.wing&&(t.air||t.hit||t.done==="win"||t.idle&&b))for(let T of s.arms)T.t.x=T.s*.62,T.t.y+=u(26)*.2;for(let T of s.arms){T.p.lerp(T.t,1-Math.exp(-15*e)),T.arm.position.y=.46*f+s.lift,Gh.copy(T.p).sub(T.arm.position);let I=Gh.length();T.arm.quaternion.setFromUnitVectors(U_,Gh.multiplyScalar(1/I)),T.tube.scale.z=I,T.hand.position.z=I}s.blink-=e,s.blink<0&&(s.blink=1.6+Math.random()*3.2),s.eyes&&(s.eyes.scale.y=Math.max(.12,s.blink<.11?.1:w)),s.open&&(s.open.visible=b,s.smile.visible=!b),c.jaw&&(c.jaw[0].rotation.x=Gi(c.jaw[0].rotation.x,b?.62+u(22)*.05:.1+Math.max(0,u(1.7))*.08,14,e)),c.scarf&&c.scarf.forEach((T,I)=>{T.rotation.x=(I?.1:-.75)*(1-Math.min(1,h))*-1+u(9+h*9,-I*1.1)*(.1+h*.16),T.rotation.y=u(7+h*5,-I*.9)*(.08+h*.2)+r*.18}),c.prop&&(c.prop[0].rotation.y+=e*(2+a*22+(t.boost?22:0))),c.tip&&(c.tip[0].rotation.x=-.12-h*.35+u(8)*.07*(.4+h),c.tip[0].rotation.z=u(5)*.08-r*.25),c.hair&&(c.hair[0].rotation.x=h*.7+u(8)*.08*(.3+h),c.hair[0].rotation.z=u(6)*.06-R.z*.5),c.cape&&(c.cape[0].rotation.x=-1.15*(1-Math.min(1,h*.9))+u(13)*.1*(.3+h),c.cape[0].rotation.z=u(7)*.08*h),c.ears&&c.ears.forEach((T,I)=>{T.rotation.x=-h*.55+u(10,I*1.4)*.14*(.3+h)+(s.lift??0),T.rotation.z=-R.z*.6+(I?-1:1)*Math.max(0,u(.8,I*2)-.8)*1.2}),c.wag&&c.wag[0].rotation.set(-.7,0,u(t.done==="lose"?2:13)*(t.done==="lose"?.1:.7)),c.feet&&c.feet.forEach((T,I)=>{let D=I?1:-1;T.rotation.set(-.32+u(3,I)*.05,0,D*(-.2-(t.done==="win"?Math.abs(u(7,I))*.5:0))+u(t.air||t.hit?20:2.2,I*1.7)*(t.air||t.hit?.35:.07))}),c.ant&&(c.ant[0].rotation.z=-R.z*1.4-r*.35+u(18)*.05*(.4+h),c.ant[0].rotation.x=-h*.3),c.tail&&c.tail.forEach((T,I)=>{T.rotation.y=u(5+a*5,-I*.8)*.28+r*.2,T.rotation.x=.12+u(6,-I)*.05})}function Fd(){let s=new fe("glow");for(let t=0;t<4;t++){let e=t/4*6.283;D_(s,t%2?"#ffffff":"#ffd21f",[Math.cos(e)*.55,0,Math.sin(e)*.55],.13)}return s.build(!1)}var hn=Math.PI/2,F_={cart:[.72,"sport"],coop:[.92,"wood"],tub:[.62,"sport"],dog:[1,"sport"],barrel:[1.12,"wood"],jet:[.82,"sport"],skate:[.78,"skate"],taco:[.85,"sport"],truck:[.84,"truck"],sub:[.86,"sport"]},Od=new Ni(.2,1.3,10,1,!0).rotateX(-hn).translate(0,0,-.65),Bd=new wn(1.75,24,16),O_=new Le({color:"#9fe8ff",transparent:!0,opacity:.28,roughness:.05,metalness:.1,depthWrite:!1});for(let s of[Od,Bd])s.userData.shared=!0;function nr(s,t){let[e,n]=F_[s.id],i=n==="wood",r=i?.42:.36,a=i?.92:.8,o=new be,l=new be,c=Ud(t),h=c.userData.rig.c.h;l.add(ds(s.id+".body"),c),o.add(l),c.position.set(0,e+Math.max(0,1-h)*.9,-.42),c.scale.setScalar(1.24);let f=null;h<.95&&(f=ds("cushion",null,!1),f.position.copy(c.position),l.add(f));let u=(w,x,M,R)=>{let T=ds("wheel."+n,t.helmet);return T.position.set(w,x,M),R.add(T),T},d=[],m=new be;for(let w of[-1,1]){let x=u(w*a,r,.86,o);x.rotation.order="YXZ",d.push(x),u(w*a,0,0,m)}m.position.set(0,r,-.86),o.add(m);let y=new In({color:"#ffb52e",transparent:!0,opacity:.9,blending:xi,depthWrite:!1}),g=new be;for(let w of[-1,1]){let x=new ve(Od,y);x.position.set(w*.35,.62,-1.15),g.add(x)}g.visible=!1,g.userData.mat=y,o.add(g);let p=new ve(Bd,O_);p.position.y=.95,p.visible=!1,o.add(p);let v=Fd();v.position.set(0,e+1.75,-.4),v.visible=!1,o.add(v),c.updateMatrix();let S=[tr(s.id+".far",t.helmet).clone(),tr(t.id+".far").clone().applyMatrix4(c.matrix)],_=new ve(Hi(S),fs);_.castShadow=!0,_.visible=!1,o.add(_);let b=[l,m,...d];return{root:o,far:_,near:b,body:l,driver:c,rig:c.userData.rig,stars:v,front:d,rear:m,flames:g,bub:p,r}}var zd=()=>{let s=new fe;s.ball("#fffaf0",.5,[0,.6,0],[.85,.9,1.15]).ball("#fffaf0",.27,[0,1.15,.42]).ball("#fffaf0",.3,[0,.85,-.55],[.6,1,.7]);for(let t=-1;t<=1;t++)s.ball("#e8432e",.09,[0,1.42-Math.abs(t)*.05,.42+t*.11]);s.cyl("#f5b81f",.001,.1,.26,[0,1.12,.76],[hn,0,0]).torus("#22252e",.2,.05,[0,1.2,.5],[0,0,0]);for(let t of[-1,1])s.ball("#7ce0ff",.09,[t*.1,1.2,.62]).ball("#f0e6d0",.35,[t*.42,.65,-.02],[.3,.7,1.1]).cyl("#f07a1f",.04,.04,.35,[t*.16,.14,0]);return s.cyl("#c93b2c",.13,.16,.6,[0,.95,-.5],[hn,0,0]),s.build()},kd=()=>new fe("matte").ball("#f6fbff",.7,[0,.7,0]).ball("#dcebf7",.3,[.35,1.05,.3]).ball("#e6f1fa",.34,[-.4,.6,.4]).build(),Wh=()=>{let s=new fe;for(let t=0;t<4;t++){let e=t*hn+.4;for(let n=0;n<4;n++)s.ball(n===3?"#e0a81a":"#ffd92e",.21-n*.03,[Math.cos(e)*(.1+n*.22),.62-n*n*.065,Math.sin(e)*(.1+n*.22)],[1,.75,1],void 0,9)}return s.cyl("#ffe873",.12,.2,.5,[0,.8,0],[.12,0,0]).cyl("#7a5a1a",.05,.07,.16,[0,1.1,.03]),s.build()},Hd=()=>new fe().ball("#8d97a5",.34,[0,.95,0],[1,.85,1.1],void 0,8).ball("#b9c2cd",.16,[.1,1.12,.1],void 0,void 0,7).build(),Gd=()=>{let s=new fe,t="#e8322c";s.cyl("#f7f2e6",.27,.27,1.05,[0,.9,0],[hn,0,0]).ball(t,.27,[0,.9,.52],[1,1,1.9]).cyl(t,.28,.28,.14,[0,.9,.12],[hn,0,0]).cyl("#3a4250",.2,.27,.16,[0,.9,-.58],[hn,0,0]);for(let e=0;e<4;e++){let n=e*hn+hn/2;s.soft(t,.07,.36,.42,[Math.sin(n)*.36,.9+Math.cos(n)*.36,-.42],[0,0,-n])}for(let e of[-1,1])s.ball("#ffffff",.1,[e*.13,1.06,.62]).ball("#1d1f26",.055,[e*.13,1.08,.7]).box("#1d1f26",.15,.035,.04,[e*.13,1.17,.66],[0,0,e*.4]);return s.build()},ya={gear(){let s=new fe;va(s,"#e8b93a",1.75,1,10,[0,0,0]);let t=s.build(),e=new be,n=new be;return t.rotation.y=hn,n.add(t),n.position.y=1.75,e.add(n),e.userData.roll=n,e},spring(){let s=new fe;for(let t=0;t<7;t++)s.torus("#c3ccd8",.85,.13,[0,.3+t*.3,0],[hn+.15,0,0],void 0,"metal");s.cyl("#8a94a3",1.05,1.15,.25,[0,.12,0]).cyl("#e8432e",1.1,1.1,.5,[0,2.4,0]).ball("#e8432e",1,[0,2.75,0],[1,.95,1]);for(let t of[-1,1])s.ball("#ffffff",.27,[t*.36,3,.8]).ball("#1d1f26",.14,[t*.36,3.02,1.02]).cyl("#f5b81f",.02,.14,.5,[t*.5,3.75,0],[0,0,-t*.4]);return s.ball("#5a1a20",.24,[0,2.55,.92],[1.4,.7,.5]),s.build()},yeti(){let s=new fe,t="#eef6ff",e="#7fb4e6";s.ball(t,1.25,[0,1.75,0],[1,1.15,.85],void 0,20).ball(e,.8,[0,1.6,.55],[1,1.1,.75]).ball(t,.8,[0,3.25,.15],void 0,void 0,20).ball(e,.6,[0,3.15,.45],[1,.9,.8]);for(let n of[-1,1])s.ball("#ffffff",.17,[n*.24,3.38,.92]).ball("#1d1f26",.09,[n*.22,3.37,1.06]).cyl(t,.32,.38,1.7,[n*1.35,2.35,.1],[0,0,n*2.45]).ball(e,.4,[n*1.9,3,.1]).cyl(t,.42,.5,.9,[n*.55,.5,0]).ball(e,.5,[n*.55,.18,.25],[1,.5,1.4]).cyl("#d9c9a0",.001,.13,.5,[n*.5,4,.1],[0,0,-n*.4]);return s.ball("#5a1a20",.24,[0,2.95,.88],[1.3,.75,.5]).box("#ffffff",.09,.14,.05,[.13,3.05,1]).box("#ffffff",.09,.14,.05,[-.13,3.05,1]),s.build()},crab(){let s=new fe,t="#f0522f";s.ball(t,1.2,[0,1,0],[1.25,.7,.9],void 0,20).ball("#ffb08a",.9,[0,.8,.45],[1.1,.55,.75]);for(let e of[-1,1]){s.cyl(t,.08,.1,.7,[e*.4,1.9,.4]).ball("#ffffff",.25,[e*.4,2.3,.45]).ball("#1d1f26",.13,[e*.4,2.32,.64]).cyl(t,.16,.2,.9,[e*1.6,1.4,.5],[0,0,-e*.9]).ball(t,.55,[e*2.05,1.95,.6],[.8,1.1,.6]).box("#8a2412",.12,.6,.72,[e*2.05,2.4,.6]);for(let n=0;n<3;n++)s.cyl(t,.07,.11,1.1,[e*1.35,.45,-.5+n*.45],[0,0,e*.95])}return s.torus("#5a1a20",.3,.05,[0,1.05,1.05],[.1,0,Math.PI],Math.PI),s.build()},boulder(){let s=new fe("matte");s.add(new Wr(1.9,1),"#8d8a7a",[0,0,0]),s.parts.matte.at(-1).deleteAttribute("uv");for(let n=0;n<9;n++){let i=n*2.4,r=1-n/8*2,a=Math.sqrt(1-r*r);s.ball("#5f8f3a",.62,[Math.cos(i)*a*1.55,r*1.55,Math.sin(i)*a*1.55],[1,1,1],void 0,8)}let t=s.build(),e=new be;return t.position.y=1.85,e.add(t),e.userData.roll=t,e},drum(){let s=new fe;s.cyl("#c9302c",1.5,1.5,2.4,[0,0,0],[0,0,hn],void 0,24);for(let n of[-1,1]){s.cyl("#fbeecb",1.42,1.42,.1,[n*1.23,0,0],[0,0,hn],void 0,24).torus("#e8b93a",1.48,.1,[n*1.18,0,0],[0,hn,0],void 0,"metal");for(let i=0;i<12;i++){let r=i/12*Math.PI*2;s.ball("#e8b93a",.09,[n*.95,Math.cos(r)*1.5,Math.sin(r)*1.5],void 0,"metal",8)}}let t=s.build(),e=new be;return t.position.y=1.5,e.add(t),e.userData.roll=t,e}};function Yl(){let s=new fe,t=.78;for(let e of[-t,t])for(let n of[-t,t])s.box("#fff3d6",2*t+.16,.16,.16,[0,e,n]).box("#fff3d6",.16,2*t+.16,.16,[e,0,n]).box("#fff3d6",.16,.16,2*t+.16,[e,n,0]);s.ball("#ffd21f",.34,[0,0,0],[1,1,1]);for(let e=0;e<5;e++){let n=e/5*Math.PI*2;s.cyl("#ffd21f",.001,.2,.45,[Math.sin(n)*.36,Math.cos(n)*.36,0],[0,0,-n],void 0,6)}return s.geometry()}function Zl(){let s=new fe;return s.cyl("#ffc91f",.5,.5,.14,[0,0,0],[hn,0,0],void 0,18).cyl("#e09a10",.34,.34,.17,[0,0,0],[hn,0,0],void 0,14).box("#ffe27a",.1,.36,.2,[0,0,0]),s.geometry()}var We=Math.PI/2,ir={snow:{sky:["#2f86d8","#a9dbf5","#fdf3df"],fog:["#cfe8f5",170,620],sun:"#fff0d0",sunI:2.9,hemi:["#dff1ff","#8fb0d6",1.7],dir:[.55,.75,.35],road:"#5d6f8d",lane:"#ffffff",verge:"#eef6fc",ground:["#f7fbff","#d5e6f4"],curb:["#e8432e","#ffffff"],hill:34,wall:["#2f7de0","#ffffff"],speck:"#ffffff"},beach:{sky:["#1f9fd8","#8fe0e8","#fff1c9"],fog:["#c9eeee",200,700],sun:"#ffe7b0",sunI:3.1,hemi:["#e2f8ff","#e0b98a",1.5],dir:[-.5,.7,.45],road:"#7a6d72",lane:"#ffe08a",verge:"#f3d99a",ground:["#f6dfa6","#8fcf6a"],curb:["#12a89a","#fff3d6"],hill:13,wall:["#ff7a59","#fff3d6"],ocean:"#17a7bd",speck:null},jungle:{sky:["#2c9c8c","#a4dfb4","#fdf2bd"],fog:["#b5dcae",110,480],sun:"#fff2b8",sunI:2.7,hemi:["#dcf7d0","#4f7a3a",1.5],dir:[.4,.85,-.35],road:"#8a6b4a",lane:"#e6cf98",verge:"#7fb548",ground:["#5fa03c","#38772f"],curb:["#f5b81f","#5a3a20"],hill:26,wall:["#7a4e2a","#946437"],speck:"#f7ffb0"},night:{sky:["#0f1440","#3b2a78","#f0705a"],fog:["#3d2f74",130,560],sun:"#b9c4ff",sunI:1.7,hemi:["#8f8cff","#7a3f58",1.6],dir:[-.35,.8,-.45],road:"#7d7390",lane:"#ffcf6b",verge:"#5b5478",ground:["#3f5a4c","#2b3b4a"],curb:["#e8432e","#f5b81f"],hill:38,wall:["#8b819c","#a297b2"],speck:"#ffb84d",night:!0},robot:{sky:["#1c2a4a","#2f5674","#4f7f92"],fog:["#35586e",150,640],sun:"#ffe9c4",sunI:2.3,hemi:["#bfe6ff","#8a5f3a",1.7],dir:[.4,.85,.3],road:"#5a6a80",lane:"#ffe27a",verge:"#9aabbb",ground:["#1f7a5a","#165c4a"],curb:["#f5b81f","#23272f"],hill:9,wall:["#e8432e","#f7f2e6"],speck:"#ffd98a",indoor:!0}},Ma=(s,t)=>{let e=Math.sin(s*127.1+t*311.7)*43758.5453;return e-Math.floor(e)},$l=(s,t)=>{let e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=o=>o*o*(3-2*o);return he(he(Ma(e,n),Ma(e+1,n),a(i)),he(Ma(e,n+1),Ma(e+1,n+1),a(i)),a(r))};function Vd(s){let t=document.createElement("canvas");t.width=512,t.height=512;let e=t.getContext("2d");e.fillStyle=s.road,e.fillRect(0,0,512,512);let n=mr(4);for(let r=0;r<5200;r++){e.fillStyle=n()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.06)";let a=1+n()*3;e.fillRect(n()*512,n()*512,a,a*(1+n()*3))}if(s===ir.jungle)for(let r=0;r<512;r+=64)e.fillStyle="rgba(40,22,10,.35)",e.fillRect(0,r,512,4),e.fillStyle="rgba(255,235,190,.10)",e.fillRect(0,r+4,512,5);if(s===ir.night)for(let r=0;r<512;r+=64)for(let a=0;a<5;a++)e.strokeStyle="rgba(20,12,40,.28)",e.lineWidth=3,e.strokeRect(a*128-r/64%2*64,r,128,64);if(s.dirt){for(let r=0;r<260;r++)e.fillStyle=n()<.5?"rgba(0,0,0,.09)":"rgba(255,255,255,.09)",e.beginPath(),e.ellipse(n()*512,n()*512,4+n()*16,3+n()*8,0,0,7),e.fill();e.fillStyle="rgba(0,0,0,.13)";for(let r of[150,330])e.fillRect(r,0,36,512)}else{if(s===ir.robot)for(let r=0;r<512;r+=128){e.fillStyle="rgba(10,16,30,.4)",e.fillRect(0,r,512,4),e.fillStyle="rgba(255,255,255,.13)",e.fillRect(0,r+4,512,3);for(let a of[40,150,362,472])for(let o of[16,114])e.fillStyle="rgba(10,16,30,.45)",e.beginPath(),e.arc(a,r+o+1,6,0,7),e.fill(),e.fillStyle="#93a4b8",e.beginPath(),e.arc(a,r+o-1,4.5,0,7),e.fill()}e.fillStyle=s.lane,e.globalAlpha=.85,e.fillRect(14,0,9,512),e.fillRect(489,0,9,512),e.globalAlpha=.7,e.fillRect(250,60,12,200)}let i=new ss(t);return i.wrapS=i.wrapT=is,i.colorSpace=je,i.anisotropy=8,i}function va(s,t,e,n,i,[r,a,o]){let l="#"+new At(t).multiplyScalar(.72).getHexString();s.cyl(t,e*.86,e*.86,n,[r,a,o],[We,0,0],void 0,24).cyl(l,e*.62,e*.62,n+.06,[r,a,o],[We,0,0],void 0,20).cyl(t,e*.3,e*.3,n+.3,[r,a,o],[We,0,0],void 0,14);for(let c=0;c<i;c++){let h=c/i*Math.PI*2;s.box(t,e*3.1/i,e*.32,n,[r+Math.sin(h)*e*.93,a+Math.cos(h)*e*.93,o],[0,0,-h])}for(let c=0;c<5;c++){let h=c/5*Math.PI*2;s.box(t,e*.16,e*.44,n+.12,[r+Math.sin(h)*e*.44,a+Math.cos(h)*e*.44,o],[0,0,-h])}return s}function B_(s){let t=e=>{let n=new fe("matte");return e(n),n.geometry()};return s==="snow"?[{w:5,s:[.9,1.9],g:t(e=>{e.cyl("#6b4a35",.3,.42,1.6,[0,.8,0],void 0,void 0,7),[[2.5,2.6,2.3],[2,2.4,3.8],[1.45,2.2,5.2],[.85,1.7,6.5]].forEach(([n,i,r],a)=>{e.cyl(a%2?"#1f7a5c":"#24876a",.02,n,i,[0,r,0],[0,a,0],void 0,9),e.cyl("#f8fcff",.02,n*.66,i*.62,[0,r+i*.25,0],[0,a,0],void 0,9)})})},{w:1,s:[1,1.4],g:t(e=>{e.ball("#ffffff",1.1,[0,.9,0]).ball("#ffffff",.8,[0,2.3,0]).ball("#ffffff",.55,[0,3.35,0]).cyl("#f07a1f",.01,.12,.7,[0,3.35,.7],[We,0,0]).cyl("#22252e",.45,.45,.6,[0,4.05,0]).cyl("#22252e",.7,.7,.08,[0,3.76,0]).torus("#e8432e",.5,.14,[0,2.88,0],[We,0,0]);for(let n of[-1,1])e.ball("#22252e",.08,[n*.2,3.5,.48])})},{w:.55,s:[1,1.2],big:!0,g:t(e=>{e.box("#a4663a",8,4,6,[0,2,0]).box("#fff3d6",1.4,1.4,.2,[-2,2.3,3.05]).box("#ffd77a",1.1,1.1,.22,[-2,2.3,3.07]).box("#ffd77a",1.1,1.1,.22,[2,2.3,3.07]).box("#5a3520",1.3,2.4,.22,[0,1.2,3.05]).box("#7a4526",1,2.4,1,[2.6,6.4,-1]);for(let n of[-1,1])e.box("#f8fcff",5.4,.7,7.4,[n*2.25,5,0],[0,0,-n*.62])})}]:s==="beach"?[{w:4,s:[.9,1.5],g:t(e=>{for(let n=0;n<5;n++)e.cyl(n%2?"#a9794a":"#b98a58",.26-n*.02,.3-n*.02,1.9,[Math.sin(n*.35)*.9,.95+n*1.7,0],[0,0,-.18-n*.03],void 0,7);for(let n=0;n<9;n++){let i=n/9*Math.PI*2,r=n%2?"#2fa055":"#46bd6c",a=new Ni(1,1,4,1);for(let[o,l,c,h,f]of[[1,8.75,2.3,.62,1.35],[2.75,8.2,2,.5,2.15]])e.add(a.toNonIndexed(),r,[1.5+Math.cos(i)*o,l,Math.sin(i)*o],[0,-i,-f],[.16,c,h]),e.parts.matte.at(-1).deleteAttribute("uv")}e.ball("#6b4326",.34,[1.2,8.2,.35]).ball("#6b4326",.34,[1.75,8.2,-.25]).ball("#2fa055",.5,[1.5,8.7,0])})},{w:1.6,s:[1,1.2],g:t(e=>{e.cyl("#ffffff",.08,.08,4,[0,2,0]);for(let n=0;n<8;n++)e.add(new Ni(2.3,1.1,2,1,!1,n/8*Math.PI*2,Math.PI/4).toNonIndexed(),n%2?"#ff5f4a":"#fff3d6",[0,4.2,0]);for(let n of Object.values(e.parts).flat())n.deleteAttribute("uv");e.box("#12a89a",1.1,.18,2.6,[1.8,.4,0]).box("#12a89a",1.1,.18,1.1,[1.8,.75,-1.5],[.7,0,0])})},{w:.9,s:[1,1.25],big:!0,g:t(e=>{e.box("#fff3d6",6.5,4.6,5.5,[0,2.3,0]).box("#12a89a",7.1,.5,6.1,[0,4.75,0]).box("#3fc7e0",1.5,1.4,.2,[-1.8,2.6,2.8]).box("#3fc7e0",1.5,1.4,.2,[1.8,2.6,2.8]).box("#ff7a59",1.2,2.4,.2,[0,1.2,2.8]);for(let n=0;n<6;n++)e.box(n%2?"#ff7a59":"#ffffff",1.1,.12,1.7,[-2.75+n*1.1,3.75,3.5],[.35,0,0]);for(let n=0;n<3;n++)e.ball(["#f5b81f","#f06ba8","#2f7de0"][n],1,[-3.9-n*.55,1.7,1],[.12,1.7,.4])})}]:s==="jungle"?[{w:4,s:[.9,1.7],g:t(e=>{e.cyl("#5a3d26",.35,.75,7,[0,3.5,0],void 0,void 0,8);for(let n=0;n<4;n++){let i=n*1.57;e.cyl("#5a3d26",.05,.35,1.6,[Math.cos(i)*.7,.5,Math.sin(i)*.7],[Math.sin(i)*.6,0,-Math.cos(i)*-.6],void 0,5)}[[0,8,0,2.7],[1.9,7.1,.7,1.9],[-1.7,7.4,-.9,2],[.3,7,-2,1.7],[-.6,6.9,1.9,1.7]].forEach(([n,i,r,a],o)=>e.ball(["#2f8a3a","#3da046","#27752f","#47ad4a","#338f3c"][o],a,[n,i,r],[1,.72,1],void 0,9)),e.cyl("#7fc04a",.05,.05,3,[2.2,5.2,.8],void 0,void 0,5).cyl("#7fc04a",.05,.05,2.4,[-1.9,5.6,-.9],void 0,void 0,5)})},{w:3,s:[.8,1.6],g:t(e=>{for(let n=0;n<9;n++){let i=n/9*Math.PI*2;e.ball(n%2?"#48b04a":"#2f8f3f",1,[Math.cos(i)*1,.8,Math.sin(i)*1],[.28+Math.abs(Math.cos(i))*.9,.8,.28+Math.abs(Math.sin(i))*.9],void 0,7)}e.ball("#f06ba8",.34,[0,1.6,0]).ball("#ffd21f",.16,[0,1.9,0])})},{w:.7,s:[1,1.5],big:!0,g:t(e=>{["#a59c80","#b3aa8c","#9b9276","#b3aa8c"].forEach((n,i)=>e.box(n,9-i*2.1,1.8,9-i*2.1,[0,.9+i*1.8,0])),e.box("#4a4436",1.3,1.5,.3,[0,6.2,1.25]).box("#8a8168",2,7,1,[0,3.2,4],[-.62,0,0]).ball("#4f9a3c",1.4,[3.3,2.6,2.2],[1,.4,1],void 0,8).ball("#4f9a3c",1.2,[-2.4,4.5,1.5],[1,.4,1],void 0,8)})}]:s==="robot"?[{w:2.2,s:[.9,1.6],g:t(e=>{e.cyl("#22262e",1.1,1.1,3.4,[0,1.7,0]).cyl("#e8a02e",1.13,1.13,1.7,[0,3.6,0]).cyl("#d9dee6",1,1.1,.25,[0,4.55,0]).cyl("#d9dee6",.4,.4,.5,[0,4.85,0]).box("#ffffff",.7,.2,.1,[0,3.7,1.12]).box("#ffffff",.2,.7,.1,[0,3.7,1.12])})},{w:2.4,s:[.9,1.9],g:t(e=>{for(let n=0;n<9;n++)e.torus("#c3ccd8",.95-n*.03,.15,[0,.45+n*.52,0],[We+.16,0,0]);e.cyl("#8a94a3",1.3,1.4,.35,[0,.17,0]).cyl("#e8432e",1.1,1.1,.4,[0,5.1,0])})},{w:2.6,s:[.8,1.7],g:t(e=>{e.cyl("#4a5260",.12,.12,2.2,[.35,1.1,0],void 0,void 0,6).cyl("#4a5260",.12,.12,2.2,[-.35,1.1,0],void 0,void 0,6).cyl("#ff5a4a",.95,.95,1.2,[0,2.7,0],void 0,"glow").ball("#ff8a7a",.95,[0,3.3,0],void 0,"glow").cyl("#c9382c",1.12,1.12,.3,[0,2.1,0])})},{w:1.4,s:[.9,1.5],g:t(e=>{e.cyl("#b9c2cd",1.7,1.5,.9,[0,3.6,0],void 0,void 0,6).cyl("#8a94a3",.75,.75,3.4,[0,1.6,0],void 0,void 0,10).box("#3a424f",2.3,.25,.4,[0,4,0]);for(let n=0;n<6;n++)e.torus("#a8b2bf",.76,.09,[0,.4+n*.46,0],[We+.12,0,0])})},{w:1.1,s:[1,1.5],big:!0,g:t(e=>{e.box("#23272f",9,2.2,7,[0,1.6,0]).box("#3a424f",8.4,.2,6.4,[0,2.75,0]).cyl("#8fa3b5",.5,.5,.12,[-3.2,2.88,2.2]).box("#ffd98a",4.5,.06,.5,[.6,2.88,.6]).box("#ffd98a",3,.06,.5,[0,2.88,-.6]);for(let n=0;n<6;n++)for(let i of[-1,1])e.box("#d9c27a",.6,.25,1.2,[-3.6+n*1.44,1.3,i*3.9]).box("#d9c27a",.6,1.4,.25,[-3.6+n*1.44,.6,i*4.4])})},{w:1,s:[.9,1.4],big:!0,g:t(e=>{va(e,"#e8b93a",4.2,1.1,12,[0,4.6,0]),va(e,"#d8752e",2.4,1,9,[5.3,2.8,.2]),e.cyl("#4a5260",.6,.6,2.6,[0,4.6,0],[We,0,0]).box("#4a5260",1.4,5,1,[0,2.2,-1.2]).box("#4a5260",1,3,.8,[5.3,1.3,-1.1])})}]:[{w:3,s:[.9,1.6],g:t(e=>{e.cyl("#4a2f3a",.18,.4,3.4,[0,1.7,0],[0,0,.12],void 0,7).cyl("#4a2f3a",.12,.2,2,[.8,3.5,0],[0,0,-.9],void 0,6),[[-.4,4.4,0,1.6],[1.6,4.3,.3,1.25],[.5,5.2,-.4,1.35],[.2,3.9,1.1,1]].forEach(([n,i,r,a],o)=>e.ball(["#f29ac0","#e87aa8","#ffb8d4","#f29ac0"][o],a,[n,i,r],[1,.7,1],void 0,9))})},{w:2,s:[.9,1.5],g:t(e=>{for(let n=0;n<6;n++){let i=Math.sin(n*2.1)*.9,r=Math.cos(n*1.7)*.9;e.cyl("#5fa56a",.1,.13,6+n%3,[i,3,r],[r*.06,0,-i*.06],void 0,6).ball("#3f8a5a",.8,[i*1.4,5.6+n%3*.5,r*1.4],[1,.6,1],void 0,7)}})},{w:.6,s:[1,1.4],big:!0,g:t(e=>{for(let n=0;n<4;n++){let i=6-n*1.2,r=n*3;e.box("#b3392f",i*.72,2.2,i*.72,[0,r+1.1,0]).cyl("#2c4a5e",i*.35,i*.86,.95,[0,r+2.6,0],[0,Math.PI/4,0],void 0,4).box("#ffcf6b",i*.2,1.1,i*.74,[0,r+1.1,0],void 0,"glow").box("#ffcf6b",i*.74,1.1,i*.2,[0,r+1.1,0],void 0,"glow")}e.cyl("#f5b81f",.02,.2,1.8,[0,12.6,0])})}]}var sr=class{constructor(t,e,n){this.scene=t,this.T=e,this.th=ir[e.def.theme],this.q=n,this.g=new be,t.add(this.g),this.own=[];let i=this.th;t.fog=new Lr(i.fog[0],i.fog[1],i.fog[2]),t.background=new At(i.fog[0]),this.roads=[e,...e.branches],this.pts=[],this.findBridges(),this.lights(),this.sky(),this.ground(),this.road(),this.walls(),this.plant(),this.furniture(),this.things()}mesh(t,e,n=!1,i=!0){let r=new ve(t,e);return r.castShadow=n,r.receiveShadow=i,this.g.add(r),this.own.push(t),r}inst(t,e,n=Mi.matte,i=!0){let r=new Br(t,n,e);return r.castShadow=i,r.receiveShadow=!0,r.frustumCulled=!1,this.g.add(r),this.own.push(t,r),r}chunks(t,e,n,i=90,r=Mi.matte){let a=new Map;for(let o of e){let l=o.m.elements,c=`${Math.floor(l[12]/i)},${Math.floor(l[14]/i)}`;a.has(c)||a.set(c,[]),a.get(c).push(o)}for(let o of a.values()){let l=this.inst(t,o.length,r,n);o.forEach((c,h)=>{l.setMatrixAt(h,c.m),c.c&&l.setColorAt(h,c.c)}),l.frustumCulled=!0,l.computeBoundingSphere()}}findBridges(){for(let t of this.roads){t.up=new Uint8Array(t.n);for(let e=0;e<t.n;e++)t:for(let n of this.roads)for(let i=0;i<n.n;i+=2)if(t.y[e]-n.y[i]>7&&Math.hypot(t.x[e]-n.x[i],t.z[e]-n.z[i])<t.limit+n.limit+6){t.up[e]=1,t.anyUp=!0;break t}}for(let t of this.roads)for(let e=0;e<t.n;e+=2)this.pts.push([t.x[e],t.z[e],t.y[e],t.limit,t.up[e]]);for(let t of this.T.branches)this.cut(t)}cut(t){let e=this.T,n={};t.trim=(i,r,a)=>{let o=t.mi[Wt(a,0,t.n-1)];return o<0?99:Math.abs(e.locate(i,r,o,n).lat)},e.trims??=[],e.trims.push((i,r,a)=>{let o=99;for(let l of e.near[a])l.b===t&&(t.locate(i,r,l.j,n),n.s>.01&&n.s<t.length-.01&&(o=Math.min(o,Math.abs(n.lat)-t.hw)));return o})}clear(t,e,n,i){if(t!==this.T)return t.trim(e,n,i)-this.T.hw;let r=99;for(let a of t.trims??[])r=Math.min(r,a(e,n,i));return r}lights(){let t=this.th;this.sun=new Ws(t.sun,t.sunI),this.sunDir=new U(...t.dir).normalize(),this.sun.castShadow=!0;let e=this.sun.shadow.camera;e.left=e.bottom=-46,e.right=e.top=46,e.near=10,e.far=220,this.sun.shadow.mapSize.set(2048,2048),this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.05,this.g.add(this.sun,this.sun.target,new Vs(...t.hemi))}aimSun(t,e){let n=this.sun.target.position.copy(t).addScaledVector(e,22),i=92/2048;n.x=Math.round(n.x/i/8)*i*8,n.z=Math.round(n.z/i/8)*i*8,this.sun.position.copy(n).addScaledVector(this.sunDir,110),this.sun.target.updateMatrixWorld()}shell(){let t=this.center(),e=new en({side:Je,depthWrite:!1,fog:!1,vertexShader:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:`varying vec3 d; void main(){ vec3 n=normalize(d); float lon=atan(n.x,n.z)/6.28318*20., lat=asin(clamp(n.y,-1.,1.))/1.5708*7.; vec2 c=vec2(fract(lon),fract(lat)), q=min(c,1.-c)*vec2(1.,1.15); float id=mod(floor(lon)+floor(lat),2.);
        vec3 k=mix(vec3(.10,.20,.29),vec3(.13,.25,.34),id); if(mod(floor(lat)+20.,4.)<.5) k=mix(vec3(.55,.13,.09),vec3(.62,.17,.10),id); float edge=min(q.x*max(.25,cos(n.y*1.4)),q.y); k*=mix(.45,1.,smoothstep(.0,.035,edge)); k+=.07*smoothstep(.035,.05,edge)*(1.-smoothstep(.05,.075,edge));
        vec2 rv=abs(c-.5)-vec2(.40,.38); float rr=length(rv); k=mix(k,vec3(.62,.70,.76),smoothstep(.045,.032,rr)*.8); k*=1.-.35*smoothstep(.06,.045,length(rv+vec2(0.,.02)))*step(.045,rr);
        float g=0.; for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec3 e=normalize(vec3(s*.42,.40,1.)); float a=acos(clamp(dot(n,e),-1.,1.)); k=mix(k,vec3(.78,.62,.24),smoothstep(.262,.255,a)*smoothstep(.215,.222,a)); float in1=smoothstep(.216,.208,a); vec3 gl=mix(vec3(.75,1.,.98),vec3(.16,.72,.88),smoothstep(0.,.21,a)); vec2 w=n.xy-e.xy; gl*=1.-.55*smoothstep(.012,.006,min(abs(w.x),abs(w.y))); k=mix(k,gl*1.25,in1); g+=exp(-a*3.2)*.55; }
        if(n.z>0.&&abs(n.x/n.z)<.38&&n.y>.02&&n.y<.13){ float b=step(.35,fract(n.x/n.z*18.)); k=mix(vec3(.05,.07,.1),vec3(1.2,.72,.25),b); } k+=vec3(.35,.75,.85)*g*.55; k*=mix(.8,1.12,smoothstep(-.1,.8,n.y)); gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
        }`}),n=this.mesh(new wn(500,40,24),e,!1,!1);n.frustumCulled=!1,n.renderOrder=-10,this.own.push(e),this.cogs=[];let i=["#e8b93a","#d8752e","#8fa3b5","#c9493a","#4f9fb0"],r=new Wn({vertexColors:!0,fog:!0});this.own.push(r);for(let a=0;a<11;a++){let o=a/11*6.283+.25,l=a%2===0,c=l?62:36,h=new fe("matte");va(h,i[a%5],c,9,l?16:11,[0,0,0]);let f=this.mesh(h.geometry(),r,!1,!1);f.position.set(t.x+Math.sin(o)*(t.w/2+165),c*.72+a%3*16,t.z+Math.cos(o)*(t.d/2+165)),f.rotation.y=Math.atan2(t.x-f.position.x,t.z-f.position.z),this.cogs.push([f,(a%2?-1:1)*(l?.16:.27)])}}sky(){if(this.th.indoor)return this.shell();let t=this.th,e=new en({side:Je,depthWrite:!1,fog:!1,uniforms:{a:{value:new At(t.sky[0])},b:{value:new At(t.sky[1])},c:{value:new At(t.sky[2])},sd:{value:this.sunDir.clone().setY(t.night?.42:.38).normalize()},night:{value:t.night?1:0},sc:{value:new At(t.night?"#fff6dc":"#fffbe8")}},vertexShader:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:`varying vec3 d; uniform vec3 a,b,c,sd,sc; uniform float night;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
        void main(){ vec3 n=normalize(d); float y=n.y; vec3 k=mix(c,b,smoothstep(-.02,.2,y)); k=mix(k,a,smoothstep(.15,.75,y)); float s=dot(n,normalize(sd));
        k=mix(k,sc,smoothstep(.9965,.9975,s)); k+=sc*.35*pow(max(s,0.),night>.5?90.:28.)*(night>.5?.7:1.);
        if(night>.5){ vec3 q=floor(n*170.); float st=step(.9965,h(q)); k+=st*smoothstep(.05,.4,y)*vec3(1.,.95,.85)*.9; }
        gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
        }`}),n=this.mesh(new wn(500,32,20),e,!1,!1);n.frustumCulled=!1,n.renderOrder=-10,this.own.push(e);let i=mr(8),r=new fe("matte");for(let[d,m,y,g]of[[0,0,0,1],[1.2,-.1,.2,.8],[-1.2,-.15,0,.75],[.5,.45,-.2,.7],[2,-.3,0,.5],[-1.9,-.32,.1,.5]])r.ball(t.night?"#6a5aa8":"#ffffff",g,[d,m,y],[1.2,.75,1],void 0,8);let a=26,o=this.inst(r.geometry(),a,new Wn({vertexColors:!0,fog:!1,emissive:t.night?"#2a1f55":"#8fa8b8",emissiveIntensity:.55}),!1),l=new ne,c=this.center();for(let d=0;d<a;d++){let m=i()*6.28,y=260+i()*260,g=13+i()*20;o.setMatrixAt(d,l.makeRotationY(i()*6).scale(new U(g,g*.7,g)).setPosition(c.x+Math.cos(m)*y,95+i()*90,c.z+Math.sin(m)*y))}let h=new fe("matte"),f={snow:["#8fb4d8","#ffffff"],beach:["#6fc0a8","#8fd6b0"],jungle:["#3f8a62","#6aab78"],night:["#3a2f72","#54458f"]}[this.T.def.theme];for(let d=0;d<34;d++){let m=d/34*6.283+i()*.1,y=440+i()*60,g=(this.T.def.theme==="beach"?34:105)*(.55+i()*.8),p=g*(this.T.def.theme==="beach"?2.6:.95),v=[c.x+Math.cos(m)*y,g/2-12,c.z+Math.sin(m)*y];this.T.def.theme==="beach"&&Math.sin(m)<.35||(h.cyl(f[0],.5,p,g,v,[0,i()*3,0],void 0,6),(this.T.def.theme==="snow"||this.T.def.theme==="night")&&h.cyl(f[1],.6,p*.4,g*.4,[v[0],v[1]+g*.302,v[2]],[0,i()*3,0],void 0,6))}let u=this.mesh(h.geometry(),new Wn({vertexColors:!0,fog:!1,flatShading:!0,emissive:t.fog[0],emissiveIntensity:.28}),!1,!1);u.frustumCulled=!1}center(){if(this._c)return this._c;let t=this.T,e=[Math.min(...t.x),Math.max(...t.x)],n=[Math.min(...t.z),Math.max(...t.z)];return this._c={x:(e[0]+e[1])/2,z:(n[0]+n[1])/2,w:e[1]-e[0],d:n[1]-n[0],minY:Math.min(...t.y)}}land(t,e){let n=this.T,i=this.th,r=1/0,a=0,o=1/0;for(let[m,y,g,p,v]of this.pts){if(v)continue;let S=Math.hypot(m-t,y-e)-p;S<r&&(r=S,a=g),S<9&&g<o&&(o=g)}let l=this.center(),c=Math.hypot((t-l.x)/(l.w/2+120),(e-l.z)/(l.d/2+120)),h=l.minY-3+($l(t/55,e/55)*.65+$l(t/21,e/21)*.35)*i.hill;i.ocean&&(h=he(h,-9,Wt((c-.62)*3.2-(e>l.z+60?.8:0),0,1)));let f=(o<1/0?o:a)-1.7,u=Wt((r-7)/42,0,1),d=u*u*(3-2*u);return this._near=r,he(f,h,d)}ground(){let t=this.th,e=this.center(),n=e.w+420,i=e.d+420,r=Math.round(n/7),a=Math.round(i/7),o=new Vn(n,i,r,a).rotateX(-We).translate(e.x,0,e.z),l=o.attributes.position,c=new Float32Array(l.count*3),h=new At(t.ground[0]),f=new At(t.ground[1]),u=new At;for(let p=0;p<l.count;p++){let v=l.getX(p),S=l.getZ(p),_=this.land(v,S);l.setY(p,_);let b=t.ocean?Wt((_-5)/6+$l(v/18,S/18)-.4,0,1):$l(v/24,S/24);u.copy(h).lerp(f,b).multiplyScalar(.94+Ma(v,S)*.1),u.toArray(c,p*3)}o.setAttribute("color",new Ue(c,3)),o.computeVertexNormals(),this.landGeo=o;let d=o.index.array,m=5,y=Array.from({length:m*m},()=>[]);for(let p=0;p<d.length;p+=3){let v=d[p],S=Wt(Math.floor(((l.getX(v)-e.x)/n+.5)*m),0,m-1),_=Wt(Math.floor(((l.getZ(v)-e.z)/i+.5)*m),0,m-1);y[_*m+S].push(d[p],d[p+1],d[p+2])}let g;for(let p of y){if(!p.length)continue;let v=new Ee;for(let b of["position","normal","color"])v.setAttribute(b,o.attributes[b]);v.setIndex(p);let S=new Cn,_=new U;for(let b of p)S.expandByPoint(_.fromBufferAttribute(l,b));v.boundingBox=S,v.boundingSphere=S.getBoundingSphere(new Gn),this.mesh(v,t.indoor?g??=this.board():Mi.matte)}if(t.ocean){this.seaU={t:{value:0}};let p=new Le({color:t.ocean,roughness:.18,metalness:.05});this.own.push(p),p.onBeforeCompile=v=>{v.uniforms.t=this.seaU.t,v.vertexShader=v.vertexShader.replace("#include <common>",`#include <common>
varying vec2 wp;`).replace("#include <begin_vertex>",`#include <begin_vertex>
wp=position.xz;`),v.fragmentShader=v.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 wp; uniform float t;`).replace("#include <color_fragment>",`#include <color_fragment>
float w=sin(wp.x*.11+t+sin(wp.y*.07+t*.6)*2.)+sin(wp.y*.16-t*.8+sin(wp.x*.05)*2.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.95,.92),smoothstep(1.55,1.9,w)*.7); diffuseColor.rgb*=.92+.08*w*.5;`)},this.mesh(new Vn(1400,1400).rotateX(-We).translate(e.x,.6,e.z),p,!1,!0)}}board(){let t=new Wn({vertexColors:!0});return this.own.push(t),t.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec2 wp;`).replace("#include <begin_vertex>",`#include <begin_vertex>
wp=position.xz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 wp; float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }`).replace("#include <color_fragment>",`#include <color_fragment>
{ vec2 u=wp/9.; vec2 c=floor(u), f=fract(u)-.5; float t=9.; float h=hh(c), aa=fwidth(u.x)+.004; if(h<.62) t=min(t,abs(f.y)); if(hh(c+7.)<.5) t=min(t,abs(f.x)); if(h>.45) t=min(t,abs(f.y-.18)); float line=1.-smoothstep(.035,.035+aa,t); float dt=length(f); float dot1=(1.-smoothstep(.13,.13+aa,dt))*step(.6,hh(c+3.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.60,.16),clamp(line*.38+dot1*.8,0.,1.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.10,.09),(1.-smoothstep(.055,.055+aa,dt))*step(.6,hh(c+3.))); }`)},t.customProgramCacheKey=()=>"board",t}ribbon(t,{uv:e=!1,period:n=2,skip:i,P:r=this.T,trim:a=null}={}){let o=r,l=[],c=o.closed?o.n:o.n-1,h=[],f=[],u=[],d=[],m=t.length,y=new At,g=Math.round(o.length/16),p=(_,b)=>{let w=o.I(_),x=o.ang[w],M=-Math.cos(x),R=Math.sin(x),T=o.ramp(w*o.ds+1e-4);for(let[I,D,z,P,B]of t)h.push(o.x[w]+M*I,o.y[w]-I*o.bank[w]+D+(B?0:T),o.z[w]+R*I),a!==null&&l.push(this.clear(o,o.x[w]+M*I,o.z[w]+R*I,w)-a),e?u.push(.5+I/o.hw*.5,_/o.n*g):y.set(P&&Math.floor(b/n)%2?P:z).toArray(f,f.length)},v=!e&&t.some(_=>_[3]);if(v)for(let _=0;_<c;_++)p(_,_),p(_+1,_);else for(let _=0;_<=c;_++)p(_,_);for(let _=0;_<c;_++){if(i?.(_))continue;let b=v?_*2*m:_*m;for(let w=0;w<m-1;w++){let x=b+w,M=x+m;d.push(x,x+1,M,x+1,M+1,M)}}let S=new Ee;return S.setAttribute("position",new ie(h,3)),e?S.setAttribute("uv",new ie(u,2)):S.setAttribute("color",new ie(f,3)),a!==null&&S.setAttribute("cut",new ie(l,1)),S.setIndex(d),S.computeVertexNormals(),S}road(){let t=this.T,e=this.th,n=t.hw,i=t.limit,r=Vd(e),a=new Le({map:r,roughness:.9,side:ln}),o=new Wn({vertexColors:!0,side:ln});this.own.push(r,a,o);let l=b=>(b.onBeforeCompile=w=>{w.vertexShader=w.vertexShader.replace("#include <common>",`#include <common>
attribute float cut; varying float vCut;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCut = cut;`),w.fragmentShader=w.fragmentShader.replace("#include <common>",`#include <common>
varying float vCut;`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
if (vCut < 0.0) discard;`)},b.customProgramCacheKey=()=>"cut",b),c={snow:"#9fb4cf",beach:"#d9b77a",jungle:"#6e4c30",night:"#6a4a5c",robot:"#5b6675"}[t.def.theme],h=Vd({road:c,lane:c,dirt:!0}),f=new Le({map:h,roughness:1,side:ln}),u=l(a.clone()),d=l(o.clone());l(f),this.own.push(h,f,u,d);let m=document.createElement("canvas");m.width=256,m.height=512;{let b=m.getContext("2d");b.fillStyle="#23272f",b.fillRect(0,0,256,512);for(let w=0;w<512;w+=32)b.fillStyle="#343b47",b.fillRect(0,w,256,7);b.strokeStyle="#ff9d2e",b.lineWidth=26,b.lineJoin="miter";for(let w of[60,316])b.beginPath(),b.moveTo(48,w),b.lineTo(128,w+84),b.lineTo(208,w),b.stroke()}let y=new ss(m);y.wrapS=y.wrapT=is,y.colorSpace=je,y.anisotropy=8;let g=l(new Le({map:y,roughness:.8,side:ln}));this.own.push(y,g),t.branches.some(b=>b.belt)&&(this.beltTex=y);let p=(b,w)=>"#"+new At(b).multiplyScalar(w).getHexString(),v=p(e.verge,.86),S=p(e.ground[0],.9);for(let b of this.roads){let w=b.hw,x=b.limit,M=b!==t,R=[];for(let T=0;T<=8;T++)R.push([-w+T/4*w,.02]);this.mesh(this.ribbon(R,{uv:!0,P:b,trim:M?-.06:null}),M?b.belt?g:b.rough?f:u:a);for(let T of[-1,1]){let I=b.belt?["#f5b81f","#23272f"]:b.rough?[p(c,.8),p(c,.62)]:e.curb;this.mesh(this.ribbon([[T*(w-.05),.03,...I],[T*(w+.2),.12,...I],[T*(w+.75),.02,...I]],{period:1,P:b,trim:0}),d),this.mesh(this.ribbon([[T*(w+.7),0,p(e.verge,.86),p(v,.86)],[T*(w+1.6),0,e.verge,v],[T*(x-1.2),0,e.verge,v],[T*x,0,p(e.verge,.55),p(v,.55)]],{period:4,P:b,trim:M?t.limit-t.hw-.4:.6}),d),this.mesh(this.ribbon([[T*x,0,e.verge],[T*(x+2.5),-1.1,S],[T*(x+10),-7,S]],{P:b,trim:M?t.limit-t.hw:3.6,skip:D=>b.up[D]}),d),b.anyUp&&this.mesh(this.ribbon([[T*x,.1,"#6e4a2c","#86603a"],[T*(x+.4),.1,"#6e4a2c","#86603a"],[T*(x+.4),-1.6,"#6e4a2c","#86603a"],[0,-1.6,"#5a3d26","#6b4a2e",!0]],{period:1,P:b,trim:M?t.limit-t.hw:3.6,skip:D=>!b.up[D]}),d,!0)}}for(let b of t.branches)this.fork(b);let _=this.roads.flatMap(b=>b.ramps.map(w=>[b,w]));for(let[b,w]of _){let x=b.hw,M=new fe("matte");for(let D=0;D<5;D++)for(let z=0;z<2;z++){let P=w.s+2+z*4.5,B=(D-2)*(x/2.6),W=b.point(P,B),k=Math.atan2(b.height(P+1,B)-b.height(P-1,B),2);for(let it of[-1,1]){let X=b.point(P,B+it*.5);M.box("#ffd21f",.42,.05,1.8,[X.x,X.y+.1,X.z],[-k,X.a+it*.62,0],"glow")}}let R=M.build(!1);this.g.add(R);let T=new fe,I=b.point(w.s+w.len-.05,0);T.box("#e8432e",x*2,w.h+.4,.35,[I.x,I.y-w.h/2-.1,I.z],[0,I.a,0]);for(let D=0;D<9;D++){let z=b.point(w.s+w.len+.1,(D-4)*x/4.6);T.ball("#fff3d6",.24,[z.x,I.y-w.h*.45,z.z],void 0,void 0,8)}this.g.add(T.build())}this.padMat=new en({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{t:{value:0}},vertexShader:"varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`varying vec2 v; uniform float t; void main(){ float c=fract(v.y*3.-abs(v.x-.5)*1.6-t*2.2); float b=smoothstep(.45,.5,c); vec3 k=mix(vec3(.02,.42,.75),vec3(.25,1.,.9),b); float e=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); gl_FragColor=vec4(pow(mix(vec3(1.),k,e),vec3(2.2))*(1.+b*.9),.95);
#include <colorspace_fragment>
}`}),this.own.push(this.padMat);for(let b of t.pads){let w=new Vn(4.4,6.4,4,6),x=w.attributes.position;for(let M=0;M<x.count;M++){let R=b.path.point(b.s+x.getY(M),b.lat+x.getX(M));x.setXYZ(M,R.x,R.y+.07,R.z)}this.padMat.side=ln,this.mesh(w,this.padMat,!1,!1)}}verge(t){let e=0;for(let{b:n}of this.T.near[t])e=Math.max(e,n.limit-n.hw);return e}fork(t){let e=this.T,n=new fe,i=t.kind==="short",r=Math.min(t.n-1,t.z0+1),a=t.point(r*t.ds,-t.side*(t.limit+1.1)),o=t.point(Math.max(0,r*t.ds-34),0).a,l=[Math.sin(o),Math.cos(o)],c=[-Math.cos(o),Math.sin(o)],h=(u,d,m=0)=>[a.x+c[0]*u+l[0]*m,a.y+d,a.z+c[1]*u+l[1]*m],f=i?"#e8432e":"#2f7de0";for(let u of[-1.5,1.5])n.cyl("#5a3d26",.12,.15,3.6,h(u,1.8));n.soft("#fff3d6",4.6,2.1,.22,h(0,3.4),[0,o,0]).soft(f,4.2,1.7,.26,h(0,3.4),[0,o,0]);for(let u=0;u<(i?3:2);u++)for(let d of[-1,1])n.box("#ffe27a",.95,.2,.3,h(t.side*(-1.05+u*(i?1:1.5)),3.4+d*.3),[0,o,d*t.side*.75],"glow");this.g.add(n.build())}walls(){let t=this.T,e=this.th,n=t.def.theme,i=new fe("matte");n==="snow"?i.cyl("#ffffff",.56,.56,2.92,[0,.46,0],[We,Math.PI/8,0],void 0,8):n==="robot"?i.cyl("#ffffff",.46,.46,2.96,[0,.5,0],[We,0,0],void 0,10).cyl("#cfd6de",.6,.6,.42,[0,.5,1.3],[We,0,0],void 0,10):n==="beach"?i.box("#ffffff",.25,.32,3,[0,.95,0]).box("#ffffff",.25,.32,3,[0,.4,0]).cyl("#ffffff",.2,.2,1.3,[0,.6,0],void 0,void 0,8):n==="jungle"?i.cyl("#ffffff",.4,.4,3,[0,.4,0],[We,0,0],void 0,8).cyl("#ffffff",.34,.34,3,[0,1,0],[We,0,0],void 0,8):i.box("#ffffff",1,1.1,3.02,[0,.5,0]).box("#ffffff",1,.75,1.5,[0,1.4,0]);let r=Math.floor(t.length/3),a=[],o=new ne,l=new Qe(0,0,0,"YXZ"),c=new on,h=new U(1,1,1),f=new U,u=new At(e.wall[0]),d=new At(e.wall[1]),m=[];for(let y of this.roads){let g=Math.floor(y.length/3);for(let p=0;p<g;p++)for(let v of[-1,1]){let S=(p+.5)/g*y.length,_=v*(y.limit+.15),b=y.point(S,_),w=y.I(Math.round(S/y.ds));if(this.clear(y,b.x,b.z,w)<(y===t?this.verge(w):t.limit-t.hw)-.2)continue;let M=y.sample(y.y,S)-_*y.sample(y.bank,S),R=Math.atan2(y.sample(y.y,S+1.5)-y.sample(y.y,S-1.5),3);l.set(-R,b.a,0);let T=1-v*y.sample(y.k,S)*y.limit;h.z=Wt(T*1.02,.4,2),a.push({m:new ne().compose(f.set(b.x,M,b.z),c.setFromEuler(l),h),c:Math.floor(p/2)%2?u:d}),p%6===0&&m.push([b.x,M,b.z,b.a,y,S,v])}}if(this.chunks(i.geometry(),a,!1),e.night){let y=new fe("matte");y.cyl("#4a2f2a",.09,.09,4.2,[0,2.1,0],void 0,void 0,6).box("#4a2f2a",.1,.1,1.2,[0,4.15,.4]);let g=new fe("glow");g.ball("#ff6a3c",.55,[0,3.35,.9],[1,.85,1],void 0,8).cyl("#ffd98a",.25,.25,1.05,[0,3.35,.9],void 0,void 0,8).cyl("#f5b81f",.03,.03,.5,[0,2.6,.9]);let p=m.map(([_,b,w,x,,,M])=>({m:new ne().makeRotationY(x+M*We).setPosition(_,b+1,w)}));this.chunks(y.geometry(),p,!1,120),this.chunks(Hi(g.parts.glow),p,!1,120,Mi.glow);let v=new en({transparent:!0,depthWrite:!1,blending:xi,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:"varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }",fragmentShader:"varying vec2 v; void main(){ float d=max(0.,1.-length(v)*2.); gl_FragColor=vec4(vec3(1.,.34,.1)*d*d*.75,1.); }"}),S=this.inst(new Vn(15,15).rotateX(-We),m.length,v,!1);this.own.push(v),S.receiveShadow=!1,m.forEach(([,,,,_,b,w],x)=>{let M=_.point(b,w*(_.limit-4)),R=Math.atan2(_.sample(_.y,b+3)-_.sample(_.y,b-3),6);l.set(-R,M.a,Math.atan(_.sample(_.bank,b))),S.setMatrixAt(x,o.compose(f.set(M.x,M.y+.1,M.z),c.setFromEuler(l),h.set(1,1,1)))})}}plant(){let t=this.T,e=mr(21),n=this.center(),i=B_(t.def.theme),r=this.q==="low"?260:460,a=i.reduce((y,g)=>y+g.w,0),o=new ne,l=new on,c=new U(0,1,0),h=new U,f=new U,u=[];for(let y of i){let g=Math.round(r*y.w/a),p=[];for(let v=0;v<g*14&&p.length<g;v++){let S,_;if(e()<.7){let T=e()*t.length,I=t.point(T,(e()<.5?-1:1)*(t.limit+(y.big?13:4)+e()*e()*55));S=I.x,_=I.z}else S=n.x+(e()-.5)*(n.w+260),_=n.z+(e()-.5)*(n.d+260);let b=this.land(S,_),w=y.s[0]+e()*(y.s[1]-y.s[0]),x=1/0;for(let[T,I,,D]of this.pts)x=Math.min(x,Math.hypot(T-S,I-_)-D);if(x<(y.big?11:3.6)||this.th.ocean&&b<1.4)continue;let M=y.big?9:3;if(u.some(T=>Math.hypot(T[0]-S,T[1]-_)<M+T[2]))continue;u.push([S,_,y.big?6:1]);let R=y.big?Math.atan2(t.x[0]-S,t.z[0]-_):e()*6.28;p.push(o.compose(f.set(S,b-.25,_),l.setFromAxisAngle(c,R),h.setScalar(w)).clone())}this.chunks(y.g,p.map(v=>({m:v})),!0)}let d=this.landGeo.attributes.position,m=this.landGeo.attributes.color;for(let y=0;y<d.count;y++){let g=1,p=d.getX(y),v=d.getZ(y);for(let S of u){let _=(S[0]-p)**2+(S[1]-v)**2;_<64&&(g*=.8+.2*(_/64))}g<1&&(g=Math.max(.55,g),m.setXYZ(y,m.getX(y)*g,m.getY(y)*g,m.getZ(y)*g))}}furniture(){let t=this.T,e=this.th,n=new fe,i=t.point(0,0),r=t.limit+.8,a=(y,g,p=0)=>{let v=t.point(p,y);return[v.x,i.y+g,v.z]};for(let y of[-1,1])n.cyl("#fff3d6",.55,.7,9,a(y*r,4.5)).ball("#f5b81f",.9,a(y*r,9.4));n.soft("#e8432e",r*2,2.3,.7,a(0,8.1),[0,i.a,0],void 0,.4);for(let y=0;y<26;y++)for(let g=0;g<2;g++)n.box((y+g)%2?"#1d1f26":"#ffffff",1,.5,.05,a(-r+1.2+y*(r*2-2.4)/25,7.35+g*.5,-.4),[0,i.a,0]);this.g.add(n.build()),this.sign(i,a(0,8.75,-.42));let o=new fe("matte");for(let y=0;y<16;y++)for(let g=0;g<3;g++){let p=t.point(g*1.05-1,-t.hw+(y+.5)*t.hw/8);o.box((y+g)%2?"#1d1f26":"#ffffff",t.hw/8,.04,1.05,[p.x,p.y+.045,p.z],[0,p.a,0])}this.g.add(o.build(!1));let l=new fe("matte"),c=[];for(let y of[-1,1])for(let g=0;g<4;g++){let p=t.point(-22,y*(t.limit+3+g*1.5));l.box(g%2?e.curb[0]:"#fff3d6",1.55,.7+g*.8,34,[p.x,i.y+.1+g*.4,p.z],[0,p.a,0]);for(let v=0;v<24;v++){let S=t.point(-22+(v-11.5)*1.35,y*(t.limit+3+g*1.5));c.push([S.x,i.y+.45+g*.8,S.z,S.a+y*We])}}this.g.add(l.build(!1));let h=new fe("matte");h.cyl("#ffffff",.2,.32,.8,[0,.4,0],void 0,void 0,7).ball("#e0b08a",.24,[0,1,0],void 0,void 0,8).cyl("#ffffff",.07,.07,.6,[.3,.95,0],[0,0,-.5],void 0,5).cyl("#ffffff",.07,.07,.6,[-.3,.95,0],[0,0,.5],void 0,5),this.crowd=this.inst(h.geometry(),c.length,Mi.matte,!1),this.seats=c;let f=["#e8432e","#f5b81f","#2f7de0","#59b33c","#f06ba8","#fff3d6","#8a5cf0"],u=new At;c.forEach((y,g)=>this.crowd.setColorAt(g,u.set(f[g*5%7]))),this.balloons=[];let d=this.center();[["#e8432e","#fff3d6"],["#f5b81f","#12a89a"],["#2f7de0","#ffffff"],["#f06ba8","#ffe27a"]].forEach(([y,g],p)=>{let v=new fe("matte");for(let b=0;b<8;b++)v.add(new wn(7,4,12,b/8*Math.PI*2,Math.PI/4).toNonIndexed(),b%2?y:g,[0,0,0],[0,0,0],[1,1.15,1]);v.parts.matte.forEach(b=>b.deleteAttribute("uv")),v.cyl(y,3.2,1.4,4.2,[0,-8.3,0],void 0,void 0,12).box("#8a5a2b",2.2,1.7,2.2,[0,-12.6,0]),e.indoor&&(v.parts={},v.cyl("#22262e",.25,.25,90,[0,52,0],void 0,void 0,6).cyl("#e8b93a",2.2,2.8,3.4,[0,6.4,0]).cyl("#8a6a1a",2.9,2.9,.5,[0,4.8,0]).ball("#fff0b8",4.6,[0,.6,0],[1,1.12,1],"glow"));let S=v.build(!1),_=p*1.7+.5;S.position.set(d.x+Math.cos(_)*(d.w*.38+30),58+p*9,d.z+Math.sin(_)*(d.d*.38+30)),S.userData.y=S.position.y,this.g.add(S),this.balloons.push(S)})}sign(t,e){let n=document.createElement("canvas");n.width=1024,n.height=96;let i=n.getContext("2d");i.fillStyle="#fff3d6",i.font='84px "Lilita One", sans-serif',i.textAlign="center",i.textBaseline="middle",i.fillText(this.T.def.name.toUpperCase(),512,52);let r=new ss(n);r.colorSpace=je;let a=new In({map:r,transparent:!0}),o=this.mesh(new Vn(12,1.125),a,!1,!1);o.position.set(...e),o.rotation.y=t.a+Math.PI,this.own.push(r,a)}things(){let t=this.T;this.boxes=this.inst(Yl(),Math.max(1,t.boxes.length),new Le({vertexColors:!0,roughness:.35,emissive:"#5a4210",emissiveIntensity:.6})),this.glass=this.inst(new Pn(1.5,1.5,1.5),Math.max(1,t.boxes.length),new Le({color:"#29c7b8",transparent:!0,opacity:.38,roughness:.1,depthWrite:!1}),!1),this.coins=this.inst(Zl(),Math.max(1,t.coins.length),new Le({vertexColors:!0,roughness:.25,metalness:.35,emissive:"#6b4300",emissiveIntensity:.7})),this.boxes.count=this.glass.count=t.boxes.length,this.coins.count=t.coins.length,this.haz=t.hazards.map(e=>{let n=ya[e.kind]();return this.g.add(n),n})}update(t,e,n){let i=this.T,r=this._M??=new ne,a=this._E??=new Qe,o=this._Q??=new on,l=this._P??=new U,c=this._S??=new U;this.padMat.uniforms.t.value=t,this.beltTex&&(this.beltTex.offset.y=t*.7%1);for(let[h,f]of this.cogs??[])h.rotateZ(f*e);this.seaU&&(this.seaU.t.value=t),i.boxes.forEach((h,f)=>{let u=h.off>0?Wt(1-h.off/.25,0,1):1;r.compose(l.set(h.x,h.y+1.25+Math.sin(t*2.4+f)*.12,h.z),o.setFromEuler(a.set(.25,t*1.3+f,.2)),c.setScalar(Math.max(.001,u))),this.boxes.setMatrixAt(f,r),this.glass.setMatrixAt(f,r)}),this.boxes.instanceMatrix.needsUpdate=this.glass.instanceMatrix.needsUpdate=!0,i.coins.forEach((h,f)=>{r.compose(l.set(h.x,h.y+.85,h.z),o.setFromEuler(a.set(0,t*3.2+f*.35,0)),c.setScalar(h.off>0?.001:1)),this.coins.setMatrixAt(f,r)}),this.coins.instanceMatrix.needsUpdate=!0,i.hazards.forEach((h,f)=>{let u=this.haz[f],d=i.point(h.s,h.lat,this._hp??={}),m=Math.cos(t*h.speed+h.phase)*h.amp*h.speed;u.position.set(d.x,d.y,d.z);let y=u.userData.roll;if(y)u.rotation.y=d.a-We,y.rotation.x+=m*e/1.6;else if(h.kind==="yeti"){let g=t*7;u.rotation.set(0,d.a+Math.PI+(Math.abs(m)>1.6?Math.sign(m)*.9:0),Math.sin(g)*.09),u.position.y+=Math.abs(Math.sin(g))*.28}else if(h.kind==="spring"){let g=Math.abs(Math.sin(t*4.6+f));u.rotation.set(0,d.a+Math.PI,0),u.position.y+=g*1.5,u.scale.set(1.08-g*.12,.72+g*.36,1.08-g*.12)}else u.rotation.set(0,d.a+Math.PI,Math.sin(t*14)*.05),u.position.y+=Math.abs(Math.sin(t*12))*.12}),((this._f=(this._f??0)+1)&1)===0&&(this.seats.forEach(([h,f,u,d],m)=>{r.makeRotationY(d).setPosition(h,f+Math.max(0,Math.sin(t*6+m*1.9))*.28,u),this.crowd.setMatrixAt(m,r)}),this.crowd.instanceMatrix.needsUpdate=!0,this.crowd.frustumCulled||(this.crowd.computeBoundingSphere(),this.crowd.boundingSphere.radius+=2,this.crowd.frustumCulled=!0));for(let[h,f]of this.balloons.entries())f.position.y=f.userData.y+Math.sin(t*.4+h)*3,f.rotation.y=t*.05+h}dispose(){this.scene.remove(this.g),this.g.traverse(t=>{t.geometry?.dispose?.(),t.isInstancedMesh&&t.dispose()});for(let t of this.own)t.dispose?.();this.sun.shadow.map?.dispose()}};var Jl=class{constructor(t,e=1400){this.max=e,this.i=0,this.p=new Float32Array(e*3),this.c=new Float32Array(e*4),this.s=new Float32Array(e),this.d=Array.from({length:e},()=>({life:0,vx:0,vy:0,vz:0,g:0,drag:0,t:1,s:1,grow:0,a:1}));let n=new Ee;n.setAttribute("position",new Ue(this.p,3)),n.setAttribute("col",new Ue(this.c,4)),n.setAttribute("size",new Ue(this.s,1)),this.mat=new en({transparent:!0,depthWrite:!1,uniforms:{h:{value:720}},vertexShader:"attribute vec4 col; attribute float size; varying vec4 vc; uniform float h; void main(){ vc=col; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(size*h*projectionMatrix[1][1]*.5/max(.1,-m.z),0.,h*.35); if(col.a<.01) gl_Position=vec4(2.,2.,2.,1.); }",fragmentShader:`varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=vc.a*smoothstep(1.,.55,d); if(a<.01) discard; gl_FragColor=vec4(vc.rgb,a);
#include <colorspace_fragment>
}`}),this.pts=new zr(n,this.mat),this.pts.frustumCulled=!1,this.pts.renderOrder=5,t.add(this.pts),this.C=new At}puff(t,e,n,i){let r=this.i;this.i=(r+1)%this.max;let a=this.d[r],o=i.spread??0,l=()=>(Math.random()-.5)*2;this.p.set([t+l()*(i.jit??0),e+l()*(i.jit??0)*.5,n+l()*(i.jit??0)],r*3),this.C.set(i.color).multiplyScalar(i.glow??1),this.c.set([this.C.r,this.C.g,this.C.b,i.a??1],r*4),Object.assign(a,{life:i.life*(.7+Math.random()*.6),t:i.life,vx:(i.vx??0)+l()*o,vy:(i.vy??0)+l()*o*(i.flat??1),vz:(i.vz??0)+l()*o,g:i.g??0,drag:i.drag??0,s:i.size,grow:i.grow??0,a:i.a??1})}burst(t,e,n,i,r){for(let a=0;a<t;a++)this.puff(e,n,i,Array.isArray(r.color)?{...r,color:r.color[a%r.color.length]}:r)}update(t){for(let n=0;n<this.max;n++){let i=this.d[n];if(i.life<=0){this.c[n*4+3]=0;continue}i.life-=t,i.vy-=i.g*t;let r=Math.exp(-i.drag*t);i.vx*=r,i.vy*=r,i.vz*=r,this.p[n*3]+=i.vx*t,this.p[n*3+1]+=i.vy*t,this.p[n*3+2]+=i.vz*t;let a=Math.max(0,i.life/i.t);this.c[n*4+3]=i.a*Math.min(1,a*1.6),this.s[n]=i.s*(1+i.grow*(1-a))}let e=this.pts.geometry.attributes;e.position.needsUpdate=e.col.needsUpdate=e.size.needsUpdate=!0}};var Wd={hen:zd,snow:kd,stone:Hd,missile:Gd},Xd=["#ffffff","#3fd0ff","#ff9d1f","#ff4fc3"],si=U,rr=class{constructor(t){this.canvas=t;let e=this.r=new Bl({canvas:t,antialias:!1,powerPreference:"high-performance"});e.toneMapping=ra,e.toneMappingExposure=1.02,e.shadowMap.enabled=!0,e.shadowMap.type=as,e.shadowMap.autoUpdate=!1,e.autoClear=!1,e.info.autoReset=!1,this.light(),t.addEventListener("webglcontextlost",n=>{n.preventDefault(),!this.lost&&(this.lost=!0,this.onLost?.())}),t.addEventListener("webglcontextrestored",()=>{try{this.recover(),this.lost=!1,this.onBack?.(!0)}catch(n){console.warn(n),this.onBack?.(!1)}}),this.post=new null(e),this.scale=1,this.quality="auto",this.cams=[],this.views=1,addEventListener("resize",()=>this.resize()),this.resize()}light(){let t=new js(this.r);this.env=t.fromScene(new null,.05).texture,t.dispose()}recover(){this.light(),this.lighter();for(let t of[this.scene,this.garage?.scene])t&&(t.environment=this.env);this.scene&&(this.r.setRenderTarget(this.post.main),this.r.compile(this.scene,this.cams[0].cam),this.r.setRenderTarget(null))}lighter(){this.safe=!0,this.post.main.dispose(),this.post.main.samples=2,this.top=.75,this.scale=Math.min(this.scale,.75),this.resize()}resize(){this.W=innerWidth,this.H=innerHeight;let t=Math.min(devicePixelRatio||1,this.H>1100?1:2),e=Math.min(1,1440/(this.H*t));this.pr=Math.max(.4,t*e*this.scale),this.r.setPixelRatio(this.pr),this.r.setSize(this.W,this.H,!1)}govern(t){if(this.quality!=="auto"){let n=Math.min(this.top??1,this.quality==="fast"?.67:1);n!==this.scale&&(this.scale=n,this.resize());return}if(t>250||(this.acc=(this.acc??0)+t,this.cnt=(this.cnt??0)+1,this.acc<1500))return;let e=this.acc/this.cnt;this.acc=this.cnt=0,e>19.5&&this.scale>.55?(this.scale=Math.max(.55,this.scale-.12),this.good=0,this.resize()):e<17.2&&this.scale<(this.top??1)?++this.good>=6&&(this.scale=Math.min(this.top??1,this.scale+.08),this.good=0,this.resize()):this.good=0}rects(t){let{W:e,H:n}=this;return t<=1?[[0,0,e,n]]:t===2?e/n>1.2?[[0,0,e/2,n],[e/2,0,e/2,n]]:[[0,0,e,n/2],[0,n/2,e,n/2]]:[[0,0,e/2,n/2],[e/2,0,e/2,n/2],[0,n/2,e/2,n/2],[e/2,n/2,e/2,n/2]].slice(0,t)}look(t){let e=this.cams[0],n=this.race.karts[t];this.follow=[t],Object.assign(e,{id:t,a:n.a,y:null,shake:0,roll:0})}load(t,e){this.unload(),this.race=t,this.scene=new Nr,this.scene.environment=this.env,this.scene.environmentIntensity=t.track.def.theme==="night"?.45:.6,this.world=new sr(this.scene,t.track,this.quality==="fast"?"low":"high"),this.fx=new Jl(this.scene);let n=new Vr(1.35,20).rotateX(-Math.PI/2);this.blobMat=new In({color:"#0a1020",transparent:!0,opacity:.3,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3}),this.karts=t.karts.map(i=>{let r=nr(i.kart,i.driver);this.scene.add(r.root);let a=new ve(n,this.blobMat);return this.scene.add(a),{...r,blob:a,prev:this.pose(i),roll:0,squash:0,spin:0,pitch:0,flip:0}}),this.pool=Object.fromEntries(Object.keys(Wd).map(i=>[i,[]])),this.dropPool=[],this.follow=e,this.cams=e.map(i=>({id:i,cam:new Ze(62,1,.3,1100),a:t.karts[i]?.a??0,y:null,fov:62,shake:0,roll:0})),this.time=0,this.tour=0,this.post.theme(t.track.def.theme),this.post.size(this.W*this.pr,this.H*this.pr),this.r.setRenderTarget(this.post.main),this.r.compile(this.scene,this.cams[0].cam),this.r.setRenderTarget(null)}glow(){return this.quality==="high"||this.quality==="auto"&&this.scale>.7}unload(){this.scene&&(this.world.dispose(),this.scene.traverse(t=>{t.geometry&&!this.keep?.has(t.geometry)&&t.geometry.dispose()}),this.scene=null,this.race=null)}pose(t){return{x:t.x,y:t.y,z:t.z,a:t.a,lean:t.lean}}snapshot(){this.race.karts.forEach((t,e)=>{let n=this.karts[e].prev;n.x=t.x,n.y=t.y,n.z=t.z,n.a=t.a,n.lean=t.lean})}onEvent(t){let e=this.fx,n=t.k,i=n&&this.karts[n.id],r=this.cams.filter(o=>o.id===n?.id),a=o=>r.forEach(l=>l.shake=Math.max(l.shake,o));switch(t.type){case"hop":i.hop=.24;break;case"dodge":case"block":e.burst(22,n.x,n.y+1,n.z,{color:t.type==="dodge"?["#3fe0d0","#ffffff"]:["#ffd92e","#ffffff"],glow:1.5,size:.5,life:.5,spread:7});break;case"use":if(["soda","soda3","bubble","comet"].includes(t.item)||(i.act="throw",i.actT=0,i.actBack=t.item.startsWith("banana")&&!n.in.fwd||!!n.in.back),t.item.startsWith("soda")&&e.burst(26,n.x,n.y+1.1,n.z,{color:["#ffffff","#ffd6e8","#e8322c"],size:.4,life:.6,spread:6,g:7,vy:5}),t.item==="boom"){a(.5);for(let o=0;o<44;o++){let l=o/44*6.283;e.puff(n.x+Math.cos(l)*2,n.y+.7,n.z+Math.sin(l)*2,{color:["#3fd0ff","#ff4fc3","#ffd21f"][o%3],glow:2,size:.9,life:.45,vx:Math.cos(l)*24,vz:Math.sin(l)*24,drag:.5})}}break;case"land":i.squash=Wt(t.t*.5,.08,.32),t.t>.35&&(a(.25),e.burst(14,n.x,n.y+.2,n.z,{color:this.dust(),size:.9,life:.5,spread:5,flat:.3,drag:3,a:.7}));break;case"trick":i.flip=.55,i.flipKind=(this.race.uid+n.id)%2,e.burst(16,n.x,n.y+1,n.z,{color:["#ffd21f","#ffffff","#3fe0d0"],size:.4,life:.5,spread:6});break;case"mini":case"pad":case"slip":case"launch":case"trickBoost":e.burst(10,n.x,n.y+.6,n.z,{color:t.tier?Xd[t.tier]:"#ffb52e",size:.7,life:.4,spread:5});break;case"spin":if(i.spin=1,t.by&&t.by!==n){let o=this.karts[t.by.id];o.act="cheer",o.actT=0}a(.5),e.burst(18,n.x,n.y+1,n.z,{color:["#ffffff","#ffd21f"],size:.5,life:.6,spread:7,g:8,vy:4});break;case"burst":e.burst(24,n.x,n.y+1,n.z,{color:{snow:"#ffffff",stone:["#b9c2cd","#ffffff"],missile:["#ff7a2e","#ffd21f","#ffffff","#555a66"]}[t.kind]??["#fffaf0","#f0e0c0","#e8432e"],size:t.kind==="missile"?.95:.55,life:.8,spread:7,g:9,vy:4});break;case"pop":e.burst(18,n.x,n.y+1,n.z,{color:"#a8f0ff",size:.5,life:.5,spread:6});break;case"wall":a(.3*t.f+.1),e.burst(8,n.x,n.y+.5,n.z,{color:"#ffe08a",size:.25,life:.35,spread:6});break;case"bump":a(.15),i.squash=.1;break;case"box":e.burst(20,t.x,t.y+1.2,t.z,{color:["#29c7b8","#ffd21f","#fff3d6","#e8432e"],size:.45,life:.7,spread:7,g:10,vy:3});break;case"coin":e.burst(5,n.x,n.y+1.2,n.z,{color:"#ffd21f",size:.35,life:.4,spread:3,vy:3});break;case"finish":for(let o=0;o<(r.length?90:0);o++)e.puff(n.x,n.y+5,n.z,{color:["#e8432e","#f5b81f","#29c7b8","#f06ba8","#ffffff"][o%5],size:.4,life:2.4,spread:9,g:6,vy:6,drag:.8});break}}dust(){return{snow:"#ffffff",beach:"#f3dba0",jungle:"#a5814f",night:"#9d92b5",robot:"#c9d6e0"}[this.race.track.def.theme]}poseKart(t,e,n,i){let r=e.prev,a=he(r.x,t.x,n),o=he(r.y,t.y,n),l=he(r.z,t.z,n),c=r.a+gn(t.a-r.a)*n,h=he(r.lean,t.lean,n),f=t.path,u=e.root;e.pos=e.pos??new si,e.pos.set(a,o,l),e.a=c;let d=c-t.loc.a,m=(f.height(t.loc.s+1.6,t.loc.lat)-f.height(t.loc.s-1.6,t.loc.lat))/3.2,y=f.sample(f.bank,t.loc.s),g,p;if(t.air?(g=Wt(-t.vy*.035,-.35,.35),p=0):(g=-Math.atan(m*Math.cos(d)-y*-Math.sin(d)),p=Math.atan(y*Math.cos(d))),e.pitch+=(g-e.pitch)*Math.min(1,14*i),e.roll+=(p-e.roll)*Math.min(1,14*i),u.rotation.order="YXZ",u.position.copy(e.pos),u.rotation.set(e.pitch,c-h,e.roll),e.hop>0&&(e.hop-=i,u.position.y+=Math.sin(Wt(1-e.hop/.24,0,1)*Math.PI)*.55),t.spin>0?(e.spinA=(e.spinA??0)+i*11,u.rotation.y+=e.spinA):e.spinA=0,e.body.rotation.set(0,0,0),e.flip>0){e.flip-=i;let z=1-Wt(e.flip/.55,0,1),P=z*Math.PI*2;e.flipKind?e.body.rotation.y=P:e.body.rotation.x=-P}e.squash=Math.max(0,e.squash-i*1.4);let v=e.squash*Math.cos(e.squash*30),S=Math.sin(this.time*38+t.id)*.012;e.body.scale.set(1+v*.5,1-v+S,1+v*.5),e.body.rotation.z+=t.in.steer*.05*(t.drift?.4:1);let _=t.comet>0?1.25:t.slow>0&&this.race.time>2?.72:1;u.scale.setScalar(he(u.scale.x,_,Math.min(1,10*i))),e.wr=(e.wr??0)+t.v*i/e.r;let b=-t.in.steer*.42+h*.8;for(let z of e.front)z.rotation.set(e.wr,b,0);e.rear.rotation.x=e.wr,e.act&&(e.actT+=i/(e.act==="throw"?.38:1.1),e.actT>=1&&(e.act=null));let w=0;if(!t.drift&&t.v>8)for(let z of this.race.karts){let P=z.prog-t.prog,B=z.loc.lat-t.loc.lat;z!==t&&z.path===t.path&&Math.abs(P)<2.6&&Math.abs(B)<4.5&&(w=B>0?-1.1:1.1)}e.isFar||_a(e.rig,{steer:t.in.steer,speed:t.v/this.race.cls.speed,drift:t.drift,boost:t.boost>0||t.comet>0,air:t.air&&t.airT>.12,hit:t.spin>0,act:e.act,u:e.actT,back:e.actBack,look:w,lookBack:t.lookBack,idle:this.race.state==="count",done:t.done?t.rank<=3?"win":t.rank>=6?"lose":"ok":null},i,this.time+t.id*1.7),e.stars.visible=t.spin>0,t.spin>0&&(e.stars.rotation.y-=i*7);let x=t.boost>0||t.comet>0;e.flames.visible=x,x&&(e.flames.scale.set(1,1,.8+Math.random()*.7),e.flames.userData.mat.color.set(t.comet>0?["#ff4fc3","#ffd21f","#3fd0ff"][Math.floor(this.time*12)%3]:"#ffb52e").multiplyScalar(2.4)),e.bub.visible=t.bubble>0&&(t.bubble>2||Math.sin(this.time*18)>0),e.root.visible=!(t.safe>0&&t.spin<=0&&t.comet<=0&&Math.sin(this.time*34)<-.3);let M=f.height(t.loc.s,t.loc.lat);e.blob.position.set(a,M+.09,l),e.blob.rotation.set(e.pitch*.9,c,e.roll),e.blob.scale.setScalar(Wt(1.1-(o-M)*.12,.3,1.1));let R=this.fx,T=Math.sin(c-h),I=Math.cos(c-h),D=(z,P=1.05)=>[a-T*P-I*z,o+.15,l-I*P+T*z];if(t.drift&&!t.air)for(let z of[-.8,.8]){let P=D(z);(t.tier||Math.random()<.4)&&R.puff(...P,{color:Xd[t.tier],glow:t.tier?3:1,size:.16+t.tier*.07,life:.28,spread:3.2,vy:2.4,g:8}),Math.random()<.35&&R.puff(...P,{color:this.dust(),size:.6,life:.4,vy:.8,spread:.6,grow:1.4,a:.4})}t.off&&t.v>6&&Math.random()<.6&&R.puff(...D((Math.random()-.5)*1.6),{color:this.dust(),size:.7,life:.5,vy:2.2,spread:1.4,g:4,grow:1,a:.7}),x&&R.puff(...D((Math.random()-.5)*.8,1.8),{color:t.comet>0?["#ff4fc3","#ffd21f","#3fd0ff","#7fe04a"][Math.random()*4|0]:Math.random()<.5?"#ffcf4a":"#ff7a2e",glow:2,size:t.comet>0?.9:.45,life:.35,spread:1.2,vy:.6}),t.slow>0&&this.race.time<2&&Math.random()<.3&&R.puff(...D(0,1.4),{color:"#555a66",size:.8,life:.8,vy:1.6,spread:.6,grow:1.5,a:.6})}syncPools(t){let e={},n=this.fx;for(let i of this.race.shots){let r=this.pool[i.kind],a=(e[i.kind]=(e[i.kind]??0)+1)-1;r[a]||(r[a]=Wd[i.kind](),this.scene.add(r[a]));let o=r[a],l=this.time,c=i.kind==="hen";o.visible=!0,o.position.set(i.x,i.y+(i.up??0)+(c?.5+Math.sin(l*20)*.15:.1),i.z),o.rotation.set(0,(i.a??0)+(i.v<0?Math.PI:0),c?Math.sin(l*24)*.12:i.kind==="missile"?l*5:0);let h=o.position.y;c?n.puff(i.x,h+.8,i.z,{color:Math.random()<.6?"#ff9d1f":"#ffffff",size:.45,life:.4,spread:1}):i.kind==="missile"?(n.puff(i.x-Math.sin(i.a)*.9,h+.9,i.z-Math.cos(i.a)*.9,{color:Math.random()<.5?"#ffb52e":"#ff5f2e",glow:2,size:.55,life:.25,spread:.8}),Math.random()<.6&&n.puff(i.x-Math.sin(i.a)*1.4,h+.9,i.z-Math.cos(i.a)*1.4,{color:"#e8edf2",size:.6,life:.7,spread:.6,grow:1.4,a:.5})):n.puff(i.x,h+.5,i.z,{color:"#ffffff",size:i.kind==="stone"?.25:.4,life:.35,spread:1})}for(let[i,r]of this.karts.entries()){let a=this.race.karts[i].trail;a&&!r.shield&&(r.shield=Wh(),r.shield.position.set(0,.1,-2.1),r.root.add(r.shield)),r.shield&&(r.shield.visible=a)}for(let i in this.pool)for(let r=e[i]??0;r<this.pool[i].length;r++)this.pool[i][r].visible=!1;this.race.drops.forEach((i,r)=>{let a=this.dropPool[r]??=this.scene.add(Wh()).children.at(-1);if(a.visible=!0,a.rotation.set(0,i.id,0),i.fly>0){let o=1-i.fly/.55;a.position.set(he(i.sx,i.x,o),he(i.sy,i.y,o)+Math.sin(o*Math.PI)*3.2,he(i.sz,i.z,o)),a.rotation.set(o*9,i.id,0)}else a.position.set(i.x,i.y+.03,i.z)});for(let i=this.race.drops.length;i<this.dropPool.length;i++)this.dropPool[i].visible=!1}aim(t,e,n){let i=this.race,r=i.karts[t.id],a=this.karts[t.id],o=t.cam,l=e[2]/e[3],c,h,f=62;if(this.attract){this.tour+=n*11;let m=i.track,y=this.tour,g=m.point(y,Math.sin(y*.012)*6),p=m.point(y+26,0);c=new si(g.x,g.y+5.2+Math.sin(y*.02)*1.4,g.z),h=new si(p.x,p.y+1.8,p.z),t.sm=t.sm??h.clone(),t.sm.lerp(h,Math.min(1,2*n)),h=t.sm,f=58}else if(r.done){t.orb=(t.orb??0)+n*.5;let m=a.a+Math.PI-.4+Math.sin(t.orb)*.9;c=new si(a.pos.x-Math.sin(m)*7.8,a.pos.y+2.9,a.pos.z-Math.cos(m)*7.8),h=a.pos.clone().add(new si(0,1.2,0)),t.last=(t.last??c.clone()).lerp(c,Math.min(1,3*n)),c=t.last,f=52}else{let m=r.lookBack;t.sw=he(t.sw??0,r.drift?r.drift*.24:r.st*.05,1-Math.exp(-5*n));let y=a.a-t.sw;t.a+=gn(y-t.a)*(1-Math.exp(-7.5*n)),t.y===null&&(t.y=a.pos.y),t.y+=(a.pos.y-t.y)*(1-Math.exp(-(r.air?5:13)*n));let g=t.a+(m?Math.PI:0),p=(r.boost>0||r.comet>0)&&!r.spin,v=6.6+(l<1?1.4:0),S=3+(l<1?.7:0);f=p?80:62+Wt(r.v/i.cls.speed,0,1)*5,t.dist=he(t.dist??v,v+(p?1.3:0),Math.min(1,6*n));let _=g,b=t.dist,w=S;if(i.state==="count"){let R=Wt((-i.clock-.7)/2.9,0,1),T=R*R*(3-2*R);_+=T*2.6,b+=T*5,w+=T*3.5}c=new si(a.pos.x-Math.sin(_)*b,t.y+w,a.pos.z-Math.cos(_)*b);let x=r.path,M=x.height(r.loc.s-b*(m?-1:1),Wt(r.loc.lat,-x.limit,x.limit));if(c.y=Math.max(c.y,M+1.4),h=new si(a.pos.x+Math.sin(g)*5,t.y+1.35,a.pos.z+Math.cos(g)*5),i.state==="count"){let R=Wt((-i.clock-.7)/2.9,0,1);h.lerp(a.pos.clone().add(new si(0,1,0)),R)}}t.shake=Math.max(0,t.shake-n*1.4);let u=t.shake*t.shake*1.6;c.x+=(Math.random()-.5)*u,c.y+=(Math.random()-.5)*u,t.fov+=(f-t.fov)*Math.min(1,6*n),o.position.copy(c),o.lookAt(h);let d=Math.tan(t.fov*Math.PI/360)*(l>=1.5?1:l>=1?1.06:1.28);o.fov=Math.atan(d)*360/Math.PI,o.aspect=l,o.updateProjectionMatrix(),o.updateMatrixWorld()}render(t,e){if(!this.race||this.lost)return;this.time+=e;let n=this.race,i=this.r;n.karts.forEach((c,h)=>this.poseKart(c,this.karts[h],t,e)),this.paused||(this.syncPools(e),this.world.update(n.time,e,this.fx),this.ambient(),this.fx.update(e));let r=this.attract?1:this.cams.length,a=this.rects(r),o=this.pr;i.info.reset(),this.post.size(this.W*o,this.H*o),i.setRenderTarget(this.post.main),i.setScissorTest(!1),i.setClearColor("#0d3b45"),i.clear(),i.setScissorTest(!0);let l=r<=2||this.scale>.9&&this.quality!=="fast";this.world.sun.castShadow=l,this.blobMat.opacity=l?.18:.34;for(let c=0;c<r;c++){let h=this.cams[c],[f,u,d,m]=a[c];this.aim(h,a[c],e);let y=this._fw??=new si;h.cam.getWorldDirection(y),y.y=0,y.normalize(),l&&(this.world.aimSun(this.attract?h.cam.position:this.karts[h.id].pos,y),i.shadowMap.needsUpdate=!0),this.fx.mat.uniforms.h.value=m*this.pr;let g=r>2?8.5:r>1?13:24;for(let p of this.karts){let v=p===this.karts[h.id]&&!this.attract,S=p.pos.x-h.cam.position.x,_=p.pos.y+.8-h.cam.position.y,b=p.pos.z-h.cam.position.z,w=Math.hypot(S,_,b),x=w*(h.cam.fov/62)>g?1:0;if(!v&&!this.attract&&w<9){let M=this.karts[h.id].pos,R=M.x-h.cam.position.x,T=M.y+.8-h.cam.position.y,I=M.z-h.cam.position.z,D=Math.hypot(R,T,I),z=(S*R+_*T+b*I)/D,P=Math.sqrt(Math.max(0,w*w-z*z));(w<4.8||z>0&&z<D-1.4&&P<2.3)&&(x=2)}if(p.mode!==x){p.mode=x,p.isFar=x===1,p.far.visible=x>0,p.far.material=x===2?Cd:fs,p.far.castShadow=x!==2;for(let M of p.near)M.visible=x===0}}{let p=this.post.main,v=this.post.w/this.W,S=this.post.h/this.H,_=Math.round(f*v),b=Math.round((this.H-u-m)*S);p.viewport.set(_,b,Math.round((f+d)*v)-_,Math.round((this.H-u)*S)-b),p.scissor.copy(p.viewport),p.scissorTest=!0,i.setRenderTarget(p)}i.render(this.scene,h.cam)}this.post.main.scissorTest=!1,this.post.main.viewport.set(0,0,this.post.w,this.post.h),this.post.finish(r===1||r===2&&this.W/this.H<=1.2?1:2,r>2||r===2&&this.W/this.H<=1.2?2:1,this.glow(),this.over),i.setScissorTest(!1),i.setRenderTarget(null)}ambient(){let t=this.world.th.speck;if(t)for(let e of this.cams.slice(0,this.attract?1:4))for(let n=0;n<(this.world.th.night||this.world.th.indoor||this.race.track.def.theme==="jungle"?1:3);n++){let i=e.cam.position,r=this._am??=new si;e.cam.getWorldDirection(r);let a=this.race.track.def.theme==="snow";this.fx.puff(i.x+r.x*18+(Math.random()-.5)*34,i.y+(a?7:1)+Math.random()*6,i.z+r.z*18+(Math.random()-.5)*34,{color:t,size:a?.13:.16,life:a?2:2.6,vy:a?-3.5:.5,spread:.8,a:.85})}}};rr.prototype.addGhost=function(s,t){let e=nr(s,t),n=new Le({color:"#d8f6ff",transparent:!0,opacity:.3,depthWrite:!1,emissive:"#5fd0ff",emissiveIntensity:.35});e.root.traverse(i=>{i.isMesh&&(i.material=n,i.castShadow=!1)}),e.flames.visible=e.bub.visible=!1,this.scene.add(e.root),this.ghost=e.root};rr.prototype.moveGhost=function(s,t){let e=this.ghost;if(!e)return;let n=Math.min(s.length-2,Math.floor(t)),i=s[n],r=s[n+1];if(!r)return;let a=Math.min(1,t-n);e.position.set(he(i[0],r[0],a),he(i[1],r[1],a),he(i[2],r[2],a)),e.rotation.y=i[3]+gn(r[3]-i[3])*a,e.visible=t<s.length};var un={lit:0,road:1,verge:2,ground:3,board:4,belt:5,cloud:6,ridge:7,glow:8,model:9,grass:10,sea:11,pad:12,pool:13,sign:14,glass:15,flame:16,bubble:17,leaf:18},H_=s=>{let t=new At(s);return[t.r,t.g,t.b]},ba=256*15,qd=new Map;function jd(s){let t=qd.get(s);if(t)return t;let e=s.color?[s.color.r,s.color.g,s.color.b]:[1,1,1];return t=s===fs?{kind:un.model,c:e,a:1,cast:1}:s===Mi.glow?{kind:un.glow,c:[1,1,1],a:1}:s.blending===xi?{kind:un.flame,c:e,a:1,see:1,live:s}:s.transparent?{kind:s.opacity>.27&&s.opacity<.29?un.bubble:un.glass,c:e,a:s.opacity,see:1,em:s.emissiveIntensity>0&&s.emissive?.b>.5?.6:0}:{kind:un.lit,c:s.vertexColors?[1,1,1]:e,a:1,cast:1,rough:s.isMeshLambertMaterial?.85:s.roughness??.6,metal:s.metalness??0,em:s.emissiveIntensity&&s.emissive?.r>0?.12:0},qd.set(s,t),t}function Kh(s,t){let e=s.attributes.position,n=s.attributes.normal,i=s.attributes.color,r=new Int8Array(e.count*4),a=new Uint8Array(e.count*4),o=n?.array,l=i?.array,c=t.kind===un.flame?new Float32Array(e.count):null;for(let f=0;f<e.count;f++){o&&(r[f*4]=o[f*3]*127,r[f*4+1]=o[f*3+1]*127,r[f*4+2]=o[f*3+2]*127);for(let u=0;u<3;u++)a[f*4+u]=l?Math.sqrt(Math.min(1,l[f*3+u]))*255:255;a[f*4+3]=(t.rough??.5)*255,c&&(c[f]=e.array[f*3+2]/1.3)}let h=s.index?new Uint32Array(s.index.array):null;if(!h){h=new Uint32Array(e.count);for(let f=0;f<e.count;f++)h[f]=f}return Zh&&$h.push(s),s.gid=N.mesh(e.array,r,a,null,h,null,c,t.metal??0,0)}var Ce=new Float32Array(22*6e3),jl=0;function qh(s,t,e,n,i,r,a=0,o=0){let l=jl++*22;if(l+22>Ce.length){jl--;return}Ce[l]=s,Ce[l+1]=t,Ce[l+2]=e[0],Ce[l+3]=e[4],Ce[l+4]=e[8],Ce[l+5]=e[12],Ce[l+6]=e[1],Ce[l+7]=e[5],Ce[l+8]=e[9],Ce[l+9]=e[13],Ce[l+10]=e[2],Ce[l+11]=e[6],Ce[l+12]=e[10],Ce[l+13]=e[14],Ce[l+14]=n[0],Ce[l+15]=n[1],Ce[l+16]=n[2],Ce[l+17]=i,Ce[l+18]=r,Ce[l+19]=0,Ce[l+20]=a,Ce[l+21]=o}function ar(s,t,e,n){if(!s.visible)return;if(s.updateMatrix(),n?s.matrixWorld.multiplyMatrices(n,s.matrix):s.matrixWorld.copy(s.matrix),s.isMesh&&s.geometry.gid!==0){let r=jd(s.material),a=s.geometry.gid??Kh(s.geometry,r);r.live&&(r.c[0]=r.live.color.r,r.c[1]=r.live.color.g,r.c[2]=r.live.color.b),t&&qh(a,t+(r.see?4:0)+(r.cast&&!r.see?1:0)+(r.see||r.kind===un.lit?2:0),s.matrixWorld.elements,r.c,r.a,r.kind,r.em??0),e&&!r.see&&qh(a,e+6,s.matrixWorld.elements,[.55,.7,.85],.1,un.glass,-1)}let i=s.children;for(let r=0;r<i.length;r++)ar(i[r],t,e,s.matrixWorld)}var ke=new Float32Array(18*2048),Ql=0,Yd=new Map,Kl=new At,Yh=class{puff(t,e,n,i){if(Ql>=2048)return;let r=Yd.get(i.color);r||(Kl.set(i.color),Yd.set(i.color,r=[Kl.r,Kl.g,Kl.b]));let a=Ql++*18,o=i.glow??1;ke[a]=t,ke[a+1]=e,ke[a+2]=n,ke[a+3]=r[0]*o,ke[a+4]=r[1]*o,ke[a+5]=r[2]*o,ke[a+6]=i.a??1,ke[a+7]=i.size,ke[a+8]=i.life,ke[a+9]=i.vx??0,ke[a+10]=i.vy??0,ke[a+11]=i.vz??0,ke[a+12]=i.spread??0,ke[a+13]=i.flat??1,ke[a+14]=i.g??0,ke[a+15]=i.drag??0,ke[a+16]=i.grow??0,ke[a+17]=i.jit??0}burst(t,e,n,i,r){let a=Array.isArray(r.color);for(let o=0;o<t;o++)this.puff(e,n,i,a?{...r,color:r.color[o%r.color.length]}:r)}update(){}},G_={snow:{sunI:2.35,expo:.84,wet:0,mist:.08,spec:.8,h:[.5,.34]},beach:{sunI:2.7,expo:.84,wet:0,mist:.02,spec:.8,h:[.5,.36]},jungle:{sunI:2.9,expo:.92,wet:0,mist:.2,spec:.7,h:[.44,.36]},night:{sunI:1.15,expo:1.08,wet:.9,mist:.3,spec:1,h:[.36,.32]},robot:{sunI:1.9,expo:.95,wet:0,mist:.12,spec:1,h:[.5,.36]}},Zd,$d,Jd,Zh=!1,V_=null,$h=[],Xh=(s,t,e)=>Kh(s,{kind:un.lit,rough:t,metal:e}),W_={snow:0,beach:1.1,jungle:2.2,night:1.3,robot:0},Zn=class s{constructor(t,e,n){if(!Zh){Zh=!0,Zd=Xh(Yl(),.3,0),$d=Xh(Zl(),.2,1),Jd=Xh(new Pn(1.5,1.5,1.5),.1,0);for(let r of Object.values(ya))r().traverse(a=>{a.isMesh&&(a.geometry.gid??Kh(a.geometry,jd(a.material)))});s.grass=X_(),N.mark()}N.reset();for(let r of $h)r.gid=void 0;$h.length=0,q_(this,e,n),this.T=t,this.th=ir[t.def.theme],this.haz=t.hazards.map(r=>ya[r.kind]()),this.root=new be,this.root.add(...this.haz);let i=(r,a,o,l,c,h)=>({instanceMatrix:{},setMatrixAt:(f,u)=>{u.elements[0]*u.elements[0]+u.elements[2]*u.elements[2]>1e-4&&qh(r,ba+a,u.elements,l,c,o,h)}});this.boxes=i(Zd,3,un.lit,[1,1,1],1,.35),this.glass=i(Jd,6,un.glass,[.02,.57,.48],.2,.25),this.coins=i($d,3,un.lit,[1,1,1],1,.35),this.crowd={setMatrixAt(){},instanceMatrix:{},frustumCulled:!0},this.seats=[],this.balloons=[],this.padMat={uniforms:{t:{}}},this.sun={},this.own=[]}update(t,e,n){sr.prototype.update.call(this,t,e,n),ar(this.root,ba,0,null)}};function X_(){let s=[],t=[],e=[],n=[];for(let i=0;i<5;i++){let r=i*1.257+.3,a=Math.cos(r),o=Math.sin(r),l=Math.cos(r*2.3)*.16,c=Math.sin(r*2.9)*.16,h=.055,f=.75+.25*Math.sin(i*2.1),u=s.length/3;for(let[d,m,y]of[[h,0,0],[h*.7,f*.5,.1],[0,f,.32]])for(let g of d?[-1,1]:[0])s.push(l-o*g*d+a*y,m,c+a*g*d+o*y),e.push(0,m),n.push(a*90,60,o*90,0);t.push(u,u+1,u+2,u+2,u+1,u+3,u+2,u+3,u+4)}return N.mesh(new Float32Array(s),new Int8Array(n),null,null,new Uint32Array(t),new Float32Array(e),null,0,0)}function q_(s,t,e){let n=N.read(`course_${t.id}${e?"_m":""}.bin`),i=new DataView(n).getUint32(0,!0),r=JSON.parse(N.str(n,4,i)),a=4+i,o=r.theme,l=r.th,c=G_[o],h=new Map,f=([_,b])=>new Float32Array(n,a+_,b),u=([_,b])=>new Uint8Array(n,a+_,b),d=([_,b])=>new Uint32Array(n,a+_,b),m=r.texs.map(_=>N.tex(u(_))),y=[],g=[],p=new Set;for(let _ of r.items){let b=_.g;if(_.kind==="sea"){V_=s;let B=150,W=1500,k=new Float32Array((B+1)**2*3),it=new Uint32Array(B*B*6),X=0,tt=Q=>Math.sign(Q)*(Math.abs(Q)*.25+.75*Q*Q);for(let Q=0;Q<=B;Q++)for(let St=0;St<=B;St++)k[X++]=r.center[0]+tt(St/B*2-1)*W/2,k[X++]=.6,k[X++]=r.center[1]+tt(Q/B*2-1)*W/2;X=0;for(let Q=0;Q<B;Q++)for(let St=0;St<B;St++){let Nt=Q*(B+1)+St;it.set([Nt,Nt+B+1,Nt+1,Nt+1,Nt+B+1,Nt+B+2],X),X+=6}N.fixed(N.mesh(k,null,null,null,it,null,null,0,0),new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]),null,un.sea,0,0,0,1,1,1,6);continue}let w=b.p[0],x=h.get(w);if(x===void 0&&(x=N.mesh(f(b.p),new Int8Array(n,a+b.n[0],b.n[1]),u(b.c),null,d(b.i),b.u?f(b.u):null,b.k?f(b.k):null,_.metal,0),h.set(w,x)),_.kind==="ground"&&y.push(b),_.kind==="verge"&&o==="jungle"&&!p.has(w)){p.add(w);let B=b.k&&f(b.k),W=d(b.i),k=[];for(let it=0;it<W.length;it+=3)(!B||B[W[it]]>.2)&&k.push(W[it],W[it+1],W[it+2]);g.push([b,new Uint32Array(k)])}let M=_.m[1]>12&&_.kind==="lit"&&_.cast&&o!=="robot"&&!_.ic,R=un[_.kind];M&&(R=un.leaf);let T=["pad","pool","sign"].includes(_.kind),I=T||["road","verge","belt","grass"].includes(_.kind)||M,D=_.cast||["ground","board"].includes(_.kind)?1:0,z=_.anim===1?20+_.av[0]:_.anim===2?2:_.anim===3?3:0,P=_.kind==="lit"&&_.ic;N.fixed(x,f(_.m),_.ic?u(_.ic):null,R,_.t>=0?m[_.t]:0,0,z,1,1,1,(D||P?1:0)+(I?2:0)+(T?4:0))}let v=W_[o];if(v){let _=[],b=s.track??null,w=0;for(let x of y)w+=N.grass(Zn.grass,f(x.p),u(x.c),d(x.i),Zn.pts,v,o==="beach"?.6:.78,82,o==="beach"?1:0);for(let[x,M]of g)w+=N.grass(Zn.grass,f(x.p),u(x.c),M,Zn.tar,3.2,.3,46,1,1);N.log(`grass tufts ${w}`)}N.seal(),s.lamps=r.lamps;let S=(_,b=1)=>H_(_).map(w=>w*b);N.env(new Float32Array([...l.dir,c.sunI,...S(l.sun),l.night?1:0,...S(l.sky[0]),c.expo,...S(l.sky[1]),l.indoor?1:0,...S(l.sky[2]),c.wet,...S(l.hemi[0],c.h[0]*l.hemi[2]),c.spec,...S(l.hemi[1],c.h[1]*l.hemi[2]),["snow","beach","jungle","night","robot"].indexOf(o),...S(l.fog[0]),l.fog[1],l.fog[2]*1.25,c.mist,r.center[4]-2,0]))}var ri=new Float32Array(8*400),Qd=new Float32Array(192),tc=0,Jh=0,ps=(s,t,e,n,i,r,a,o=0)=>{let l=tc*8;l+8>ri.length||(tc++,ri[l]=s,ri[l+1]=t,ri[l+2]=e,ri[l+3]=n,ri[l+4]=i,ri[l+5]=r,ri[l+6]=a,ri[l+7]=o)};function Kd(s,t,e,n,i,r){let a=Jh++*24,o=t.matrixWorld.elements;Qd.set([...s,o[0],o[1],o[2],o[4],o[5],o[6],o[8],o[9],o[10],o[12],o[13],o[14],t.fov,t.aspect,e.x,e.y,e.z,n,i,r],a)}var Sa=class{constructor(){this.cams=[],this.W=1920,this.H=1080,this.fx=new Yh,this.stage=[],this.fade=1,this.r={info:{reset(){}}}}load(t,e){this.race=t,Zn.pts=(()=>{let n=[];for(let i of[t.track,...t.track.branches])for(let r=0;r<i.n;r+=2)n.push(i.x[r],i.z[r],i.limit);return new Float32Array(n)})(),Zn.tar=Zn.pts.slice();{let n=2;for(let i of[t.track,...t.track.branches])for(let r=0;r<i.n;r+=2,n+=3)Zn.tar[n]=i.hw}this.scene=new be,this.world=new Zn(t.track,t.track.def,t.mirror),this.karts=t.karts.map(n=>{let i=nr(n.kart,n.driver);return i.far.visible=!1,{...i,blob:{position:new U,rotation:new Qe,scale:new U},prev:this.pose(n),roll:0,squash:0,spin:0,pitch:0,flip:0}}),this.pool={hen:[],snow:[],stone:[],missile:[]},this.dropPool=[],this.follow=e,this.cams=e.map(n=>({id:n,cam:new Ze(62,1,.3,1100),a:t.karts[n]?.a??0,y:null,fov:62,shake:0,roll:0})),this.time=0,this.tour=0,this.ghost=null,this.fade=1,N.spawn(ke,-1)}unload(){this.race=null}render(t,e){jl=tc=Jh=0,this.fade=Math.max(0,this.fade-e*1.8),this.race&&this.course(t,e);for(let n of this.stage)this.booth(n,e);N.draw(Ce,jl),N.lights(ri,tc),N.views(Qd,Jh),N.spawn(ke,Ql,this.paused?0:e),Ql=0}course(t,e){this.time+=e;let n=this.race,i=this.world.th.night,r=i||this.world.th.indoor;n.karts.forEach((c,h)=>this.poseKart(c,this.karts[h],t,e)),this.paused||(this.syncPools(e),this.ambient()),this.world.update(n.time,this.paused?0:e,this.fx);let a=this.attract?1:this.cams.length,o=this.rects(a);for(let c=0;c<a;c++){let h=this.cams[c],[f,u,d,m]=o[c],y=n.karts[h.id];this.aim(h,o[c],e);let g=(y.boost>0||y.comet>0)&&!y.done&&!this.attract?1:0;h.bz=(h.bz??0)+(g-(h.bz??0))*Math.min(1,7*e),Kd([f/1920,u/1080,d/1920,m/1080],h.cam,this.karts[h.id].pos,h.bz*.8,this.fade,0)}n.karts.forEach((c,h)=>{let f=this.karts[h],u=ba,d=0;if(!this.attract)for(let S=0;S<a;S++){let _=this.cams[S];if(_.id===h)continue;let b=_.cam.position,w=this.karts[_.id].pos,x=f.pos.x-b.x,M=f.pos.y+.8-b.y,R=f.pos.z-b.z,T=Math.hypot(x,M,R);if(T>9)continue;let I=w.x-b.x,D=w.y+.8-b.y,z=w.z-b.z,P=Math.hypot(I,D,z),B=(x*I+M*D+R*z)/P,W=Math.sqrt(Math.max(0,T*T-B*B));(T<4.4||B>0&&B<P-1.4&&W<2.1)&&(u-=256<<S,d+=256<<S)}ar(f.root,u,d,null);let m=Math.sin(f.a),y=Math.cos(f.a),{x:g,y:p,z:v}=f.pos;if(ps(g,p+.5,v,2.6,0,0,0,1),!!f.root.visible){if(r){let S=i?1:.45;ps(g+m*5.5,p+1.3,v+y*5.5,11,3.6*S,3*S,2*S),ps(g-m*2.2,p+.7,v-y*2.2,4.5,2.2*S,.12*S,.08*S)}if(c.boost>0||c.comet>0){let S=.8+Math.random()*.4,_=c.comet>0?[[8,1,5],[8,6,1],[1,6,9]][Math.floor(this.time*9)%3]:[9,4.2,.9];ps(g-m*2.6,p+.8,v-y*2.6,9,_[0]*S,_[1]*S,_[2]*S)}else if(c.drift&&c.tier){let S=[0,[.6,4,7],[7,3,.4],[7,1,4.5]][c.tier];ps(g-m*1.3,p+.3,v-y*1.3,5,...S)}}}),this.ghost&&ar(this.ghost,ba,0,null);for(let c of this.scene.children)ar(c,ba,0,null);let l=this.world.lamps;for(let c=0;c<l.length;c+=3)ps(l[c],l[c+1]+3.2,l[c+2],13,6.5,2.5,.75);for(let c of n.shots)(c.kind==="missile"||c.kind==="hen")&&ps(c.x,c.y+1,c.z,8,7,3,.7)}booth(t,e){if(!t)return;let{m:n,r:i,i:r}=t;t.t=(t.t??r*2.3)+e,t.pop=Math.max(0,t.pop-e*3),n.root.rotation.y=Math.sin(t.t*.5)*.95+.15,n.root.position.y=Math.sin(t.pop*Math.PI)*.5,n.flames.visible=n.bub.visible=n.far.visible=!1,_a(n.rig,{idle:!0},e,t.t),ar(n.root,256<<4+r,0,null);let a=t.cam??=new Ze;a.position.set(0,2.35,7.2),a.lookAt(0,1.22,0),a.aspect=i[2]/i[3],a.fov=a.aspect<1.2?30*Math.min(1.6,1.2/a.aspect):30,a.updateMatrixWorld(),Kd([i[0]/1920,i[1]/1080,i[2]/1920,i[3]/1080],a,{x:0,y:1,z:0},0,0,r+1)}setStage(t,e,n,i){let r=e.id+n.id,a=this.stage[t];if(a?.key===r){a.r=i;return}this.stage[t]={key:r,m:nr(e,n),r:i,i:t,pop:1,t:a?.t}}};for(let s of["pose","snapshot","onEvent","dust","poseKart","syncPools","aim","ambient","rects","look","addGhost","moveGhost"])Sa.prototype[s]=rr.prototype[s];var bi={music:{yeti:51.20494,surf:51.09175,jungle:56.28082,dragon:47.25023,menu:39.91095,robot:48.00034},sprite:{boost:[.15,.764],spin:[1.064,1.001],hen:[2.215,1.356],box:[3.721,.448],goo:[4.319,.508],snow:[4.977,.431],comet:[5.558,1.364],crash:[7.072,.404],cheer:[7.626,3.83],roar:[11.606,1.296],a_3:[13.052,.515],a_2:[13.717,.635],a_1:[14.502,.623],a_go:[15.275,.323],a_final:[15.748,.947],a_win:[16.845,1.1],a_great:[18.096,1.259],a_title:[19.505,1.174],kidA_woohoo:[20.829,.894],kidA_yeah:[21.873,.763],kidA_whoa:[22.786,.725],kidA_ohno:[23.661,1.263],kidA_gotcha:[25.074,.601],kidA_didit:[25.825,.878],kidB_woohoo:[26.853,.995],kidB_yeah:[27.998,.287],kidB_whoa:[28.434,.43],kidB_ohno:[29.015,1.219],kidB_gotcha:[30.384,.634],kidB_didit:[31.169,.846],kidC_woohoo:[32.165,.927],kidC_yeah:[33.242,.754],kidC_whoa:[34.146,.744],kidC_ohno:[35.04,1.285],kidC_gotcha:[36.475,.616],kidC_didit:[37.242,.852]},loops:{engine:4,skid:3},pad:.12,cast:{mowgli_woohoo:[.15,1.017],mowgli_yeah:[1.287,1],mowgli_whoa:[2.406,1.03],mowgli_ohno:[3.557,1.36],mowgli_gotcha:[5.037,.674],mowgli_didit:[5.831,1.018],mowgli_pick:[6.969,1.18],mads_woohoo:[8.269,1.15],mads_yeah:[9.539,1.341],mads_whoa:[11.001,1.163],mads_ohno:[12.284,1.829],mads_gotcha:[14.233,.777],mads_didit:[15.13,1.7],mads_pick:[16.95,1.1],nick_woohoo:[18.17,1.112],nick_yeah:[19.402,1.16],nick_whoa:[20.682,1.267],nick_ohno:[22.069,1.345],nick_gotcha:[23.534,.698],nick_didit:[24.352,1.698],nick_pick:[26.17,2.043],patrick_woohoo:[28.332,1.378],patrick_yeah:[29.83,1.212],patrick_whoa:[31.162,1.436],patrick_ohno:[32.718,1.275],patrick_gotcha:[34.114,1.383],patrick_didit:[35.616,2.593],patrick_pick:[38.33,2.736],adam_woohoo:[41.185,.989],adam_yeah:[42.295,1.367],adam_whoa:[43.782,.72],adam_ohno:[44.622,2.082],adam_gotcha:[46.824,1.14],adam_didit:[48.084,1.806],adam_pick:[50.01,2.084],bear_woohoo:[52.214,1.144],bear_yeah:[53.478,1.249],bear_whoa:[54.846,1.375],bear_ohno:[56.341,1.285],bear_gotcha:[57.746,.772],bear_didit:[58.638,1.409],bear_pick:[60.166,.749],robot_woohoo:[61.035,1.546],robot_yeah:[62.701,.97],robot_whoa:[63.791,1.586],robot_ohno:[65.497,.924],robot_gotcha:[66.542,1.286],robot_didit:[67.948,1.54],robot_pick:[69.608,1.671],dog_yay:[71.399,1.011],dog_yay2:[72.53,.534],dog_sad:[73.185,1.15],rex_yay:[74.455,1.172],rex_yay2:[75.747,1.228],rex_sad:[77.095,1.162],hen_yay:[78.377,1.297],hen_yay2:[79.794,1.235],hen_sad:[81.149,.922],fish_yay:[82.19,1.012],fish_yay2:[83.322,.759],fish_sad:[84.201,1.168],soda:[85.489,1.024],slip:[86.634,.88],banana:[87.634,.484],sling:[88.238,.171],missile:[88.529,.93],blast:[89.579,.803],boom:[90.501,1.121],side:[91.742,.649],coin:[92.511,.37],hop:[93.001,.438],land:[93.559,.47],trick:[94.15,.402],tier:[94.672,.48],win:[95.272,2.015],lose:[97.407,1.972],lap:[99.499,.638]}};var ms=["yeti","surf","jungle","dragon","menu","robot"],Y_={mini:"boost",pad:"boost",slip:"boost",launch:"boost",trickBoost:"boost",wall:"crash",bump:"crash"},tp={soda:.7,slip:.7,banana:.7,sling:.7,missile:.65,blast:.8,boom:.85,side:.6,coin:.45,hop:.4,land:.5,trick:.55,tier:.4,win:.8,lose:.7,lap:.6,boost:.55,spin:.75,hen:.7,box:.55,snow:.8,comet:.7,crash:.5,cheer:.6,roar:1},Z_={move:[[520,620,.05,"t",.18,0]],ok:[[520,780,.08,"t",.25,0],[780,1040,.12,"t",.22,.07]],back:[[520,330,.12,"t",.2,0]],count:[[440,440,.22,"q",.2,0]],go:[[880,880,.55,"q",.22,0],[1320,1320,.5,"q",.1,0]],dodge:[[700,1500,.14,"t",.25,0],[1500,2200,.12,"t",.16,.09]],block:[[300,120,.14,"s",.45,0]],item:[[880,880,.08,"t",.2,0],[1174,1174,.2,"t",.2,.08]],pop:[[900,1900,.09,"s",.3,0]],bubble:[[400,1200,.3,"s",.22,0]],final:Array.from({length:5},(s,t)=>[784+t%2*262,784+t%2*262,.1,"q",.13,t*.1])},ec=class{constructor(){this.f={};for(let e of["sfx","cast","engine","skid"])this.f[e]=N.aload(e);this.said={},this.eng=[],this.cur=null,this.beep={};let t=24e3;for(let[e,n]of Object.entries(Z_)){let i=Math.max(...n.map(a=>a[5]+a[2]))+.03,r=new Float32Array(Math.ceil(i*t));for(let[a,o,l,c,h,f]of n){let u=0,d=Math.floor(l*t),m=Math.floor(f*t),y=Math.log(o/a)/d;for(let g=0;g<d;g++){u+=a*Math.exp(y*g)/t;let p=u%1,v=c==="s"?Math.sin(p*6.2832):c==="t"?1-4*Math.abs(p-.5):p<.5?.7:-.7;r[m+g]+=v*h*Math.min(1,g/120)*Math.exp(-5.5*g/d)}}this.beep[e]=N.apcm(r,t)}this.vol()}vol(){N.abus(0,qt.music/10*(this.low?.18:.5),.1),N.abus(1,qt.sfx/10*.8,.05)}duck(t){this.low=t,this.vol()}clip(t,e=1,n=1){let i=bi.cast[t],r=i??bi.sprite[t];return r?N.aplay(i?this.f.cast:this.f.sfx,r[0],r[1],e,n,1,0,0):0}announce(t){return this.clip("a_"+t,.95)}line(t,e){return{dog:1,rex:1,hen:1,fish:1}[t]?`${t}_${e==="ohno"?"sad":Math.random()<.5?"yay":"yay2"}`:`${t}_${e}`}shout(t,e,n=1){if(Math.random()>n)return;let i=N.now();i<(this.said[t.id]??0)||(this.said[t.id]=i+2600,this.clip(this.line(t.voice,e),.85))}hello(t){this.hi&&N.aend(this.hi,.05),this.hi=this.clip(this.line(t.voice,"pick"),.9)}play(t,e={}){let n=t==="spin"&&e.why==="banana"?"slip":t==="burst"&&e.kind==="missile"?"blast":Y_[t]??t;tp[n]&&this.clip(n,tp[n],.95+Math.random()*.1)||this.beep[t]!==void 0&&N.aplay(this.beep[t],0,0,1,1,1,0,0)}engines(t){let{engine:e,skid:n}=this.f;if(!N.aready(e)||!N.aready(n))return;let i=Math.sqrt(t.length||1);t.forEach((r,a)=>{let o=this.eng[a]??={m:N.aplay(e,bi.pad,0,0,1,1,bi.loops.engine,0),k:N.aplay(n,bi.pad,0,0,1,1,bi.loops.skid,0)};N.aset(o.m,(r.gas?.5:.32)/i,.62+r.v*.78+(r.gas?.06:0)+a*.03,.08),N.aset(o.k,(r.drift?.3:0)/i,.9+r.v*.15,.06)});for(let r=t.length;r<this.eng.length;r++)N.aset(this.eng[r].m,0,.7,.05),N.aset(this.eng[r].k,0,1,.05)}song(t,e=1){if(t===this.cur){this.tune&&N.aset(this.tune,1.1,e,.4),this.fast=e;return}if(this.cur=t,this.fast=e,this.tune&&N.aend(this.tune,.2),this.tune=0,!(t===null||t<0)){for(let n of ms)n!=="menu"&&n!==ms[t]&&this.f[n]!==void 0&&(N.adrop(this.f[n]),delete this.f[n]);this.f[ms[t]]??=N.aload(ms[t])}}tick(){let t=this.cur;t>=0&&t!==null&&!this.tune&&N.aready(this.f[ms[t]])&&(this.tune=N.aplay(this.f[ms[t]],bi.pad,0,1.1,this.fast,0,bi.music[ms[t]],0))}};var ep=new Map,Ea=(s,t=1)=>{let e=s+t,n=ep.get(e);return n===void 0&&ep.set(e,n=parseInt(s.slice(1),16)*256+Math.round(t*255)),n},Fe="#0d2f38",jh="#0d3b45",Tn="#fff3d6",ic="#fffaf0",Vi="#f5b81f",Qh="#e8432e";var Ta=["#f5b81f","#3fd0ff","#ff6fb1","#8be04e"],$_=JSON.parse((()=>{let s=N.read("icons.json");return N.str(s,0,s.byteLength)})()),se=(s,t,e,n,i,r,a=1,o=0)=>N.box(s,t,e,n,i,Ea(r,a),o),Tt=(s,t,e,n,{f:i=0,c:r=Fe,a=1,al:o=0,ol:l=0,oc:c=Fe,mx:h=0}={})=>N.text(String(s),t,e,n,i,Ea(r,a),o,l,Ea(c),h),or=(s,t,e,n,i=0,r=1)=>{let a=$_[s];a&&N.icon(a[0],a[1],a[2],a[3],t,e,n,i,Ea("#ffffff",r))},Si=(s,t,e,n,i=26,r=ic,a=7)=>{se(s,t+a,e,n,i,Fe),se(s,t,e,n,i,r)},np={A:"#3fa535",B:"#d8322c",X:"#2f7de0",Y:"#e8a81f"};function sc(s,t,e,n){let i=np[s];if(i)return se(t,e-n/2,n,n,n/2,i),Tt(s,t+n/2,e,n*.72,{c:"#ffffff",al:1}),n;let r=Math.max(n*1.35,N.textw(s,n*.58,0)+n*.6);return se(t,e-n/2,r,n,n*.32,"#23303a"),se(t,e-n/2,r,n,n*.32,"#8fa3ad",1,2.5),Tt(s,t+r/2,e,n*.58,{c:"#ffffff",al:1}),r}function lr(s,t,e,n,i={}){let r=s.split(/\{(\w+)\}/),a=n*.28,o=n*1.12,l=(f,u)=>u%2?(np[f]?o:Math.max(o*1.35,N.textw(f,o*.58,0)+o*.6))+a:f?N.textw(f,n,i.f??0)+a:0,c=r.reduce((f,u,d)=>f+l(u,d),0)-a,h=t-c*(i.al??0)*.5;return r.forEach((f,u)=>{u%2?sc(f,h,e,o):f&&Tt(f,h,e,n,{...i,al:0}),h+=l(f,u)}),c}var wa=new Map,rc=(s,t,e,n=14)=>{let i=wa.get(s);if(i===void 0)return wa.set(s,t),t;let r=i+(t-i)*(1-Math.exp(-n*e));return wa.set(s,r),r},ip=s=>{for(let t of wa.keys())t.startsWith(s)&&wa.delete(t)};function ac(s,t,e,n,i,r={}){let a=[""];for(let o of s.split(" ")){let l=a.at(-1)?a.at(-1)+" "+o:o;N.textw(l,n,r.f??0)>i&&a.at(-1)?a.push(o):a[a.length-1]=l}return a.forEach((o,l)=>Tt(o,t,e+l*n*1.25,n,r)),a.length*n*1.25}var nc=(s,t,e,n=1,i=0)=>N.line(s,t,Ea(e,n),i);function oc(s,t,e,n,i){let r=1e9,a=-1e9,o=1e9,l=-1e9,c=[s,...s.branches];for(let m of c)for(let y=0;y<m.n;y+=3)r=Math.min(r,m.x[y]),a=Math.max(a,m.x[y]),o=Math.min(o,-m.z[y]),l=Math.max(l,-m.z[y]);let h=Math.min(n/(a-r),i/(l-o)),f=t+n/2-(r+a)/2*h,u=e+i/2-(o+l)/2*h,d=m=>{let y=[];for(let g=0;g<m.n;g+=3)y.push(f+m.x[g]*h,u-m.z[g]*h);return m!==s&&y.push(f+m.x[m.n-1]*h,u-m.z[m.n-1]*h),new Float32Array(y)};return{main:d(s),side:s.branches.map(m=>[d(m),m.kind==="short"]),at:m=>[f+m.x*h,u-m.z*h]}}function lc(s,t){for(let[e]of s.side)nc(e,13*t,Fe,.9);nc(s.main,17*t,Fe,.95,1);for(let[e,n]of s.side)nc(e,6*t,n?"#f0a860":"#8fd8e0");nc(s.main,9.5*t,Tn,1,1)}var $n=(s,t)=>(s%t+t)%t,hr=(s,t,e)=>Math.max(t,Math.min(e,s)),cr=s=>{let t=Math.floor(s/60),e=s-t*60;return`${t}:${e.toFixed(2).padStart(5,"0")}`},su=s=>["th","st","nd","rd"][s%100>10&&s%100<14?0:s%10<4?s%10:0],J_=N.now();Ad();Rd([...new Set(Fn.map(s=>s.helmet))]);var Ae=new Sa,Zt=new ec;N.log(`models ready in ${(N.now()-J_).toFixed(0)} ms`);var q={screen:"title",players:[],mode:"cup",cls:1,mirror:!1,track:0,cup:null,race:null,paused:!1,acc:0},Ne=0,Wi=0,gs={},Nn=null,yn=null,sp=0,Dn=(s,t={})=>{q.screen=s,gs=t,Nn=null,ip(s+":"),Ae.stage.length=0,t.menu&&(Nn=t.menu)},_n={A:1,B:2,X:4,Y:8,LB:16,RB:32,View:64,Menu:128,Up:256,Down:512,Left:1024,Right:2048},ru=Array.from({length:4},()=>({on:0,lx:0,ly:0,lt:0,rt:0,b:0,was:0,dir:null,rep:0,latch:{}}));function K_(s){let t=[];for(let e=0;e<4;e++){let n=ru[e],i=e*8,r=s[i];if(n.on&&!r&&t.push({i:e,name:"gone"}),n.on=r,n.lx=s[i+1],n.ly=s[i+2],n.lt=s[i+5],n.rt=s[i+6],n.b=s[i+7]|0,!r){n.was=0;continue}let a=n.b&_n.Up||n.ly>.55?"up":n.b&_n.Down||n.ly<-.55?"down":n.b&_n.Left||n.lx<-.55?"left":n.b&_n.Right||n.lx>.55?"right":null;a!==n.dir?(n.dir=a,n.rep=Ne+420,a&&t.push({i:e,name:a})):a&&Ne>n.rep&&(n.rep=Ne+140,t.push({i:e,name:a}));let o=n.b&~n.was;n.was=n.b;for(let[l,c,h]of[["A","ok"],["B","back"],["X","x","item"],["Y","y"],["LB","lb","drift"],["RB","rb","drift"],["Menu","menu"],["View","view"]])o&_n[l]&&(t.push({i:e,name:c}),h&&(n.latch[h]=1),n.latch.any=1)}return t}function j_(s,t){let e=pr(),n=ru[s],i=n.latch;if(n.latch={},!n.on)return e;let r=n.lx;n.b&_n.Left&&(r=-1),n.b&_n.Right&&(r=1);let a=Math.abs(r);return e.steer=a<.14?0:Math.sign(r)*Math.pow((a-.14)/.86,1.35),e.gas=Math.max(n.rt,n.b&_n.A?1:0),e.brake=n.lt,e.drift=!!(n.b&(_n.LB|_n.RB)),e.item=!!(n.b&_n.X),e.back=!!(n.b&_n.Y)||n.ly<-.75,e.look=!!(n.b&_n.Y),e.fwd=!!(n.b&_n.Up)||n.ly>.6,e.driftP=!!i.drift,e.itemP=!!(i.item||t&&i.any),e}var Te=()=>34+qt.safe*10.8,hc=s=>Tt(s,Te()+14,Te()+34,78,{c:Tn,ol:7}),Ra=(...s)=>{let t=Te()+14;for(let[e,n]of s)t+=sc(e,t,1080-Te()-8,40)+12,t+=Tt(n,t,1080-Te()-8,34,{c:"#ffffff",ol:5,f:1})+38},ap=(s,t,e,n=0)=>{let i=N.textw("Mowgli",e,0),r=s-i*n/2;Tt("Mowgli",r,t,e,{c:Tn,ol:e*.075}),Tt("Kart",r+e*.95,t+e*.82,e,{c:Vi,ol:e*.075})};function uc(s,t,e,n,i,r=88,a=14){Nn.n=t.length,t.forEach((o,l)=>{let c=Nn.i===l,h=rc(`${q.screen}:${s}${l}`,c?1:0,Wi,18),f=e+h*18,u=n+l*(r+a);if(Si(f,u,i,r,24,c?Vi:q.screen==="pause"?"#efe3c4":ic),o.val!==void 0){Tt(o.t,f+34,u+r/2-(o.note?13:0),38,{}),o.note&&Tt(o.note,f+34,u+r/2+22,23,{f:1,a:.75,mx:i*.5});let d=f+i*.73;Tt(o.val,d,u+r/2,38,{al:1,mx:i*.36});for(let m of[-1,1])Tt(m<0?"\u25C0":"\u25B6",d+m*(i*.21),u+r/2,26,{f:1,al:1,a:c?1:.35})}else Tt(o.t,f+34,u+r/2-(o.note?14:0),o.big?44:40,o.mid?{al:0}:{}),o.note&&Tt(o.note,f+34,u+r/2+23,24,{f:1,a:.72})})}function Q_(s){if(!Nn)return;let t=gs.rows?.()??[],e=t[Nn.i];Nn.across&&(s={...s,name:{left:"up",right:"down"}[s.name]??s.name}),s.name==="menu"&&(s.name=q.screen==="pause"?"back":"ok"),s.name==="up"||s.name==="down"?(Nn.i=$n(Nn.i+(s.name==="up"?-1:1),t.length),Zt.play("move")):(s.name==="left"||s.name==="right")&&e?.ch?(e.ch(s.name==="left"?-1:1),Zt.play("move")):s.name==="ok"?e?.go?(Zt.play("ok"),e.go(s)):e?.ch&&(e.ch(1),Zt.play("move")):s.name==="back"&&gs.back&&(Zt.play("back"),gs.back())}function op(){if(q.attract)return;let s=dn[Math.floor(Math.random()*dn.length)];fp(new _s({def:s,cls:On[1],entries:up([]),seed:Math.random()*1e6|0,laps:99}),[0]),q.race.clock=-.02,q.attract=Ae.attract=!0,yn=null,Zt.song(4)}function au(){op(),Dn("title",{draw(){ap(960,330,250,1);let s=.75+.25*Math.sin(Ne/260);lr(ru.some(t=>t.on)?"Press {A} to play":"Turn on a controller to play",960,760,62,{c:"#ffffff",ol:7,al:1,a:s})},key(s){["ok","menu","x"].includes(s.name)&&(Zt.play("ok"),after(350,()=>Zt.announce("title")),q.players=[fc(s.i)],ai())}})}function ai(){op(),Zt.song(4);let s=[{t:"Grand Prix",note:"All five courses, one trophy",go:()=>Aa("cup")},{t:"Quick Race",note:"Pick a course and go",go:()=>Aa("single")},{t:"Watch a Race",note:"Ten computer racers. Sit back and enjoy",go:()=>{q.mode="watch",dc()}},{t:"Time Trial",note:"Just you, the clock and your ghost",go:()=>Aa("trial")},{t:"How to Play",go:lp},{t:"Settings",go:()=>ou(ai)}];Dn("home",{menu:{i:sp},rows:()=>s,back:au,draw(){sp=Nn.i;let t=Te()+20;ap(t,Te()+66,124),uc("r",s,t,Te()+256,700,94,13);let e=1920-Te()-400,n=1080-Te()-340;Si(e,n,390,330,30),Tt("Trophies",e+34,n+48,44),On.forEach((i,r)=>{let a=qt.trophies[i.id],o=n+116+r*74;or("cup",e+30,o-32,64,0,a?1:.28),Tt(i.name,e+112,o-13,32),Tt(a?`${a}${su(a)} place`:"Not won yet",e+112,o+17,23,{f:1,a:.7})}),Ra(["A","Choose"])}})}function lp(){let s=[["RT","Go. A works too"],["LT","Brake and reverse"],["RB","Hop. Hold it to drift, let go for a boost"],["X","Use your item"],["Y","Look behind, or shoot backwards with X"],["Menu","Pause"]],t=["Press gas just before GO for a rocket start","Drift longer: sparks turn blue, orange, then pink","Let go just as they change for a perfect boost","Tap RB in the air off a jump for a trick","Sit behind someone to catch their slipstream","Red arrow signs are shortcuts, blue a second route","Hop as a missile reaches you to dodge it"];Dn("how",{menu:{i:0},rows:()=>[{go:ai}],back:ai,draw(){hc("How to play");let e=Te()+110,n=Te()+10,i=(1920-2*n-60)/3,r=1080-e-Te()-90;for(let l=0;l<3;l++)Si(n+l*(i+30),e,i,r,30);Tt("Controller",n+36,e+54,46),s.forEach(([l,c],h)=>{sc(l,n+34,e+130+h*92,50),ac(c,n+160,e+130+h*92-(c.length>26?15:0),26,i-180,{f:1})});let a=n+i+30;Tt("Going faster",a+36,e+54,46),t.forEach((l,c)=>{se(a+34,e+104+c*86,46,46,23,Vi),Tt(c+1,a+57,e+127+c*86,32,{al:1}),ac(l,a+100,e+127+c*86-(l.length>30?14:0),26,i-130,{f:1})});let o=a+i+30;Tt("Items",o+36,e+54,46),Object.entries($i).filter(([l])=>!l.endsWith("3")).forEach(([l,c],h)=>{let f=e+86+h*((r-110)/11);or(l,o+28,f,54),Tt(c.name,o+100,f+16,26),Tt(c.note,o+100,f+41,19,{f:1,a:.75,mx:i-130})}),Ra(["A","Got it"])}})}function ou(s){let t={auto:"Automatic",fast:"Smoothest",high:"Sharpest"},e=Object.keys(t),n=r=>a=>{r(a),Ki(),Zt.vol(),gp()},i=()=>[{t:"Music",val:qt.music||"Off",ch:n(r=>qt.music=hr(qt.music+r,0,10))},{t:"Sound",val:qt.sfx||"Off",ch:n(r=>qt.sfx=hr(qt.sfx+r,0,10))},{t:"Picture",val:t[qt.quality],note:qt.quality==="auto"?"Lowers the detail only when needed":"",ch:n(r=>qt.quality=e[$n(e.indexOf(qt.quality)+r,3)])},{t:"TV edge",val:qt.safe,note:"Raise this if your TV cuts off the corners",ch:n(r=>qt.safe=hr(qt.safe+r,0,8))},{t:"Performance numbers",val:qt.fps?"Show":"Hide",ch:n(()=>qt.fps=!qt.fps)},{t:"Done",go:s}];Dn("settings",{menu:{i:0},rows:i,back:s,draw(){hc("Settings"),uc("r",i(),Te()+20,Te()+130,900,96,16),Ra(["A","Choose"],["B","Back"])}})}function fc(s){let t=q.players.length,e=qt.last[t]??{},n=e.driver??t;for(;q.players.some(i=>i.driver===n);)n=$n(n+1,Fn.length);return{pad:s,driver:n,kart:e.kart??$n(t*2,Jn.length),assist:e.assist??0,row:0,ready:!1}}function Aa(s){q.mode=s,q.players.forEach(n=>{n.ready=!1,n.row=0}),s==="trial"&&(q.players.length=1);let t=s==="trial"?1:4,e=(n,i)=>{if(n.row===0){let r=n.driver;do r=$n(r+i,Fn.length);while(q.players.some(a=>a!==n&&a.driver===r));n.driver=r,Zt.hello(Fn[r])}else n.row===1?n.kart=$n(n.kart+i,Jn.length):n.assist=$n(n.assist+i,Zi.length);Zt.play("move")};Dn("garage",{key(n){let i=q.players.find(r=>r.pad===n.i);if(!i){(n.name==="ok"||n.name==="menu")&&q.players.length<t&&(q.players.push(fc(n.i)),Zt.play("ok"));return}if(n.name==="back"){Zt.play("back"),i.ready?i.ready=!1:i!==q.players[0]?(q.players.splice(q.players.indexOf(i),1),Ae.stage.length=0):ai();return}i.ready&&n.name!=="ok"||(n.name==="up"||n.name==="down"?(i.row=$n(i.row+(n.name==="up"?-1:1),3),Zt.play("move")):n.name==="left"||n.name==="right"?e(i,n.name==="left"?-1:1):(n.name==="ok"||n.name==="menu")&&(i.ready=!0,Zt.play("ok"),q.players.every(r=>r.ready)&&(q.players.forEach((r,a)=>qt.last[a]={driver:r.driver,kart:r.kart,assist:r.assist}),Ki(),after(420,()=>q.screen==="garage"&&q.players.every(r=>r.ready)&&dc()))))},draw(){se(0,0,1920,1080,0,Fe,.16),hc(t===1?"Choose your ride":"Who\u2019s racing?");let n=Te()+10,i=t===1?640:(1920-2*n-78)/4,r=Te()+96,a=1080-r-Te()-66;for(let o=0;o<t;o++){let l=t===1?960-i/2:n+o*(i+26),c=q.players[o],h=Ta[o];if(!c){se(l,r,i,a,34,jh,.55),se(l,r,i,a,34,"#ffffff",.35,4),lr("Press {A}",l+i/2,r+a/2-34,46,{c:"#ffffff",al:1}),Tt("to join",l+i/2,r+a/2+30,46,{c:"#ffffff",al:1}),Ae.stage[o]=null;continue}let f=Jn[c.kart],u=Fn[c.driver],d=Fa(f,u),m=438,y=r+a-m-14;Ae.setStage(o,f,u,[l+8,r+8,i-16,a-m-26]),se(l,r,i,a,34,h,1,7),Tt(`P${o+1}`,l+28,r+46,56,{c:h,ol:6}),Tt(`Controller ${c.pad+1}`,l+i-26,r+40,24,{f:1,c:"#ffffff",al:2,ol:4}),se(l+14,y,i-28,m,26,jh);let g=(p,v,S,_)=>{let b=c.row===p&&!c.ready;b&&se(l+26,_-2,i-52,74,18,h),Tt(v,l+i/2,_+15,21,{f:1,al:1,c:b?Fe:Tn,a:.85}),Tt(S,l+i/2,_+47,38,{al:1,c:b?Fe:Tn,mx:i-150});for(let w of[-1,1])Tt(w<0?"\u25C0":"\u25B6",l+i/2+w*(i/2-54),_+40,25,{f:1,al:1,c:b?Fe:Tn,a:b?1:.4})};g(0,"Driver",u.name,y+14),g(1,"Kart",f.name,y+92),[["Speed",d.speed,.95,1.065],["Pickup",d.accel,.78,1.18],["Corners",d.turn,.9,1.11],["Weight",d.weight,.45,2.05]].forEach(([p,v,S,_],b)=>{let w=l+34+b%2*(i/2-24),x=y+192+(b>>1)*31,M=i/2-140;Tt(p,w,x,22,{f:1,c:Tn}),se(w+88,x-7,M,14,7,"#ffffff",.18),se(w+88,x-7,Math.max(14,M*rc(`garage:s${o}${b}`,hr(.15+.85*(v-S)/(_-S),.08,1),Wi,12)),14,7,h)}),g(2,"Driving help",Zi[c.assist].name,y+250),ac(c.row===2||c.ready?Zi[c.assist].note:u.trait,l+i/2,y+340,21,i-70,{f:1,c:Tn,al:1}),se(l+28,y+m-62,i-56,50,18,c.ready?"#3fa535":ic),c.ready?Tt("Ready!",l+i/2,y+m-37,36,{al:1,c:"#ffffff"}):lr("{A} Ready",l+i/2,y+m-37,34,{al:1})}Ra(["A","Ready"],["B","Back"])}})}var rp=new Map;function cp(s,t,e,n,i){let r=[s.id,t,e,n,i].join(),a=rp.get(r);if(!a){let o=new _s({def:s,cls:On[1],entries:[{kart:Jn[0],driver:Fn[0],human:-1}],seed:1}).track;rp.set(r,a=oc(o,t,e,n,i))}return a}var hp={snow:"#7fc4ee",beach:"#3fc4c0",jungle:"#5fae4c",night:"#6a55b8",robot:"#5f7f98"};function dc(){let s=q.mode==="cup",t=()=>[...s?[]:[{t:"Course",val:dn[q.track].name,ch:e=>q.track=$n(q.track+e,dn.length),go:()=>Nn.i=3}],{t:"Speed",val:On[q.cls].name,note:On[q.cls].note,ch:e=>q.cls=$n(q.cls+e,3)},{t:"Mirror",val:q.mirror?"On":"Off",note:q.mirror?"Every bend goes the other way":"",ch:()=>q.mirror=!q.mirror},{t:"Start",go:()=>{s&&(q.cup={i:0,pts:new Map,grid:null}),ur()}}];Dn("courses",{menu:{i:s?2:0},rows:t,back:()=>q.mode==="watch"?ai():Aa(q.mode),draw(){se(0,0,1920,1080,0,Fe,.35),hc(s?"Grand Prix":"Pick a course");let e=Te()+10,n=(1920-2*e-96)/5;dn.forEach((o,l)=>{let c=s||l===q.track,h=rc("courses:c"+l,c?1:0,Wi),f=e+l*(n+24),u=Te()+118-h*10,d=336;se(f,u+8,n,d,30,Fe),se(f,u,n,d,30,hp[o.theme]),c?se(f,u,n,d,30,Vi,1,7):se(f,u,n,d,30,Fe,.45),lc(cp(o,Math.round(f)+34,Math.round(Te()+144),n-68,180),.85),Tt(o.name,f+n/2,u+d-66,38,{c:"#ffffff",al:1,ol:5,mx:n-30}),Tt(s?`Race ${l+1}`:o.place,f+n/2,u+d-28,23,{f:1,c:"#ffffff",al:1,ol:3,mx:n-30})});let i=dn[q.track],r=qt.best[i.id+On[q.cls].id],a=Te()+512;Tt(s?"Five races. Most points takes the trophy.":i.blurb+(r?`  Best ${cr(r)}`:""),e+10,a,32,{f:1,c:"#ffffff",ol:5,mx:1920-2*e}),uc("r",t(),e+6,a+38,980,s?84:76,13),Ra(["A","Choose"],["B","Back"])}})}function up(s){let t=new Set(s.map(a=>a.driver.id)),e=new Set(s.map(a=>a.kart.id)),n=a=>a.map(o=>[Math.random(),o]).sort((o,l)=>o[0]-l[0]).map(o=>o[1]),i=n(Fn.filter(a=>!t.has(a.id))),r=[...n(Jn.filter(a=>!e.has(a.id))),...n(Jn)];return[...i.slice(0,10-s.length).map((a,o)=>({kart:r[o],driver:a,human:-1})),...s]}function fp(s,t){Zt.duck(!1),q.race=s,q.acc=0,q.paused=Ae.paused=!1,q.attract=Ae.attract=!1,q.ghost=null;let e=N.now();Ae.load(s,t),N.log(`${s.track.def.name} ready in ${(N.now()-e).toFixed(0)} ms`)}var eu=()=>dn[q.track].id+On[q.cls].id+(q.mirror?"m":"");function ur(){let s=q.mode==="cup"?dn[q.cup.i]:dn[q.track];Ae.race=null,q.race=null,q.attract=!1,yn=null,Zt.song(-1),Zt.engines([]);let t=0;Dn("loading",{draw(){se(0,0,1920,1080,0,hp[s.theme]),lc(cp(s,560,150,800,500),1.9),Tt(s.name,960,780,120,{c:"#ffffff",al:1,ol:9}),Tt(`${s.place} \xB7 ${On[q.cls].name}`,960,880,44,{f:1,c:"#ffffff",al:1,ol:5}),++t===3&&ty(s)}})}function ty(s){let t=q.mode==="watch",e=t?[]:q.players.map((o,l)=>({kart:Jn[o.kart],driver:Fn[o.driver],human:l,assist:Zi[o.assist].id})),n=q.mode==="cup",i=q.mode==="trial"?e:n&&q.cup.grid?q.cup.grid:up(e);n&&(q.cup.grid=i);let r=new _s({def:s,cls:On[q.cls],entries:i,mode:q.mode==="trial"?"trial":"race",mirror:q.mirror,seed:Math.random()*1e9|0,laps:q.laps});r.mirror=q.mirror;let a=t?[r.karts[0].id]:q.players.map((o,l)=>r.karts.find(c=>c.human===l).id);if(t&&(r.patience=14),q.auto=!0,q.cut=0,q.over=0,fp(r,a),q.mode==="trial"){q.rec=[];let o=qt.ghosts[eu()];o&&(q.ghost=o,Ae.addGhost(Jn.find(l=>l.id===o.kart),Fn.find(l=>l.id===o.driver)))}dp(),yn=new iu(r,a),t||q.players.forEach((o,l)=>Zi[o.assist].id==="little"||yn?.say(a[l],"{RT} go  {RB} drift  {X} item",3200))}function dp(){Dn("race",{key(s){if(s.name==="menu")Ca();else if(q.mode==="watch"&&q.race.state!=="over"){let t={left:-1,right:1,ok:0}[s.name];t!==void 0&&ey(t)}},draw(){if(yn?.draw(),q.mode==="watch"){let s=1080-Te()-40,t=q.race.karts[Ae.cams[0].id].driver.name;se(540,s-44,840,88,44,Fe,.8),Tt("\u25C0",590,s,32,{f:1,c:Tn,al:1}),Tt(t,760,s,46,{c:"#ffffff",al:1,mx:280}),Tt("\u25B6",930,s,32,{f:1,c:Tn,al:1}),lr(q.auto?"Auto camera":"{A} Auto camera",1160,s,32,{f:1,c:Tn,al:1})}}})}function Ca(s){if(q.screen!=="race"||!q.race||q.race.state==="over")return;q.paused=Ae.paused=!0,Zt.engines([]),Zt.duck(!0);let t=()=>{dp(),q.paused=Ae.paused=!1,Zt.duck(!1)},e=[{t:q.mode==="watch"?"Keep watching":"Keep racing",go:t},{t:"Restart",go:ur},{t:"Settings",go:()=>ou(()=>{q.screen="race",Ca(s)})},{t:"Quit to menu",go:()=>{q.race=null,ai()}}];Dn("pause",{menu:{i:0},rows:()=>e,back:t,draw(){se(0,0,1920,1080,0,Fe,.55),Si(600,220,720,610,44),Tt(s??"Paused",660,296,72,{mx:600}),uc("r",e,650,366,600,92,16)}})}function nu(s){s.id!==Ae.cams[0].id&&(Ae.look(s.id),yn&&(yn.p[0].id=s.id))}function ey(s){if(Zt.play("move"),q.auto=!s,!s){q.cut=0;return}let t=[...q.race.karts].sort((e,n)=>e.rank-n.rank);nu(t[$n(t.findIndex(e=>e.id===Ae.cams[0].id)+s,t.length)])}function ny(){let s=q.race;if(!q.auto||Ne<q.cut||s.state!=="race")return;let t=[...s.karts].sort((i,r)=>i.rank-r.rank);if(q.cut=Ne+7e3+Math.random()*4e3,s.laps*s.track.length-t[0].prog<260)return q.cut=Ne+15e3,nu(t[0]);let e=t[0],n=-1;for(let i=1;i<t.length;i++){let r=(t[i].id===Ae.cams[0].id?.3:1)*(12/(6+t[i-1].prog-t[i].prog))*(1.4-i*.07)*(.6+Math.random());r>n&&(n=r,e=t[i])}nu(e)}var iu=class{constructor(t,e){this.r=t;let n=e.length,i=Ae.rects(n);this.p=e.map((o,l)=>({id:o,i:l,r:i[l],k:n>2?.62:n>1?.8:1,flip:n>2&&i[l][0]>0,msg:null,bump:0})),this.n=n;let r=n>2?190:n>1?210:300,a=Te();this.map=n>2?[oc(t.track,960-r/2,540-r/2,r,r)]:this.p.map(o=>oc(t.track,o.r[0]+o.r[2]-(o.r[0]+o.r[2]>1900?a:30)-r,o.r[1]+o.r[3]-(o.r[1]+o.r[3]>1070?a:30)-r,r,r)),this.big=null}say(t,e,n=1500){let i=this.p.find(r=>r.id===t);i&&(i.msg={t:e,at:Ne,end:Ne+n})}count(t){this.big={t:String(t),at:Ne}}draw(){let t=this.r,e=Te();this.n>1&&(se(957,0,6,1080,0,Fe),this.n>2&&se(0,537,1920,6,0,Fe));for(let n of this.p){let i=t.karts[n.id],[r,a,o,l]=n.r,c=n.k,h=r+(r===0?e:24),f=r+o-(r+o>1900?e:24),u=a+(a===0?e:20),d=a+l-(a+l>1070?e:20),m=n.flip,y=Ta[i.human]??"#ffffff",g=176*c,p=i.roll>0?xs[Math.floor(Ne/70)%xs.length]:i.item,v=m?f-g:h;if(se(v,u,g,g,38*c,Fe,p?.82:.4),se(v,u,g,g,38*c,p?Tn:"#ffffff",p?1:.35,6*c),p){let D=g*(.82+(i.roll>0?.05*Math.sin(Ne/40):0));or(p,v+(g-D)/2,u+(g-D)/2,D),i.item&&i.uses>1&&!(i.roll>0)&&Tt(i.uses,v+g-6,u+g-14*c,62*c,{c:"#ffffff",ol:7*c,al:1})}this.n>1&&Tt(`P${i.human+1}`,m?v-16*c:v+g+16*c,u+26*c,50*c,{c:y,ol:6*c,al:m?2:0});let S=hr(i.lap,1,t.laps),_=this.n>2,b=_?r+o/2:f,w=_?1:2,x=62*c,M=`/${t.laps}`,R=N.textw("Lap ",x,0)+N.textw(S,x*1.5,0)+N.textw(M,x,0),T=b-R*w*.5;if(T+=Tt("Lap ",T,u+44*c,x,{c:"#ffffff",ol:8*c}),T+=Tt(S,T,u+36*c,x*1.5,{c:"#ffffff",ol:8*c}),Tt(M,T,u+44*c,x,{c:"#ffffff",ol:8*c}),Tt(cr(i.done?i.finish:t.time).slice(0,-1),b,u+112*c,46*c,{c:"#ffffff",ol:7*c,al:w}),n.rank!==i.rank&&(n.rank=i.rank,n.bump=1),n.bump=Math.max(0,n.bump-Wi*3.5),t.mode!=="trial"){let D=["#ffffff","#ffd43a","#dfe8f0","#f0a05a"][i.rank]??"#ffffff",z=226*c*(1+.28*n.bump),P=N.textw(i.rank,z,0),B=su(i.rank),W=N.textw(B,80*c,0),k=m?f-P-W-6:h;Tt(i.rank,k,d-178*c,z,{c:D,ol:13*c}),Tt(B,k+P+4,d-226*c,80*c,{c:D,ol:9*c})}let I=m?f-130*c:h;if(or("coin",I,d-66*c,62*c),Tt(i.coins,I+74*c,d-34*c,58*c,{c:"#ffffff",ol:7*c}),t.shots.some(D=>D.tgt===i&&i.prog-D.prog<90)&&Ne%260<160&&(se(r+o/2-44*c,d-150*c,88*c,88*c,44*c,Qh),Tt("!",r+o/2,d-106*c,84*c,{c:"#ffffff",al:1})),i.wrong>.8&&(se(r+o/2-210*c,a+l*.42-44*c,420*c,88*c,30*c,Qh),Tt("Turn around",r+o/2,a+l*.42,60*c,{c:"#ffffff",al:1})),n.msg){let D=(Ne-n.msg.at)/180,z=Math.min(1,(n.msg.end-Ne)/180);if(z<=0)n.msg=null;else{let P=D<1?.6+.55*D:1.15-.15*Math.min(1,(D-1)*1.5);lr(n.msg.t,r+o/2,a+l*.27,84*c*P,{c:"#ffffff",al:1,ol:9*c,a:z})}}}if(this.n>2&&se(838,418,244,244,122,Fe,.9),this.map.forEach(n=>{lc(n,this.n>1?.62:.95);let i=this.n>1?.7:1;[...t.karts].sort((r,a)=>r.human-a.human).forEach(r=>{let[a,o]=n.at(r),l=r.human>=0||q.mode==="watch"&&r.id===this.p[0].id,c=(l?30:20)*i;se(a-c/2-3,o-c/2-3,c+6,c+6,c,Fe),se(a-c/2,o-c/2,c,c,c/2,r.human>=0?Ta[r.human]:r.driver.helmet)})}),this.big){let n=(Ne-this.big.at)/1e3;if(n>.95)this.big=null;else{let i=1.7-Math.min(1,n*5)*.7+Math.max(0,n-.7),r=Math.min(1,(.95-n)*5);Tt(this.big.t,960,420,330*i,{c:this.big.t==="GO!"?Vi:"#ffffff",al:1,ol:22,a:r})}}}};function iy(s){for(let t of s.events){if(Ae.onEvent(t),q.attract)continue;let e=t.k,n=q.mode==="watch",i=e&&(e.human>=0||n&&e.id===Ae.cams[0].id),r=i?q.players[e.human]?.pad:void 0;if(t.type==="count"?(yn?.count(t.n),Zt.announce(t.n)||Zt.play("count")):t.type==="go"&&(yn?.count("GO!"),Zt.announce("go"),Zt.play("go"),Zt.song(s.track.def.music)),t.type==="use"&&(i||t.item==="roar")?Zt.play(t.item.replace("3",""),t):i&&!["use","jump","drift","finish","lap","roared"].includes(t.type)&&Zt.play(t.type,t),t.type==="spin"&&t.by?.human>=0&&t.by!==e&&Zt.shout(t.by.driver,"gotcha"),!i)continue;let a={spin:[1,.8,.38],wall:[.6,.3,.14],bump:[.4,.3,.09],land:[.35,.2,.09],mini:[.2,.7,.22],pad:[.2,.7,.26],tier:[0,.35,.07],roared:[.8,.8,.5],launch:[.3,.8,.35]}[t.type];if(a&&r!==void 0&&N.rumble(r,...a),t.type==="lap"){let c=t.lap===s.laps;yn?.say(e.id,c?"Final lap!":`Lap ${t.lap}`),(!c||!Zt.announce("final"))&&Zt.play(c?"final":"lap"),c&&Zt.song(s.track.def.music,1.1)}let o={dodge:"Dodged!",block:"Blocked!",launch:"Rocket start!",stall:"Too early!",roared:"ROAR!",side:e.path.belt?"Conveyor! Boost!":t.kind==="short"?"Shortcut!":"High road!"}[t.type]??(t.perfect?"Perfect!":t.type==="item"&&t.item?$i[t.item].name:null);o&&yn?.say(e.id,o,900),t.type==="finish"&&(yn?.say(e.id,s.mode==="trial"?"Finish!":`${t.rank}${su(t.rank)} place!`,6e3),Zt.play(t.rank<=3?"win":"lose"),Zt.play("cheer"),Zt.announce(t.rank===1?"win":"great"),t.rank<=3&&after(1300,()=>Zt.shout(e.driver,"didit")));let l={launch:["woohoo",1],mini:["woohoo",t.tier===3?.8:.15],trick:["yeah",.6],spin:["ohno",.9],jump:["whoa",.35],roared:["whoa",.8]}[t.type];l&&Zt.shout(e.driver,...l)}s.events.length=0}function pp(s,t,e,n){s.forEach((i,r)=>{let a=hr((Ne-gs.at)/1e3*3-r*.16,0,1);if(a<=0)return;let o=380+(1-a)*60,l=e+r*n;i.human>=0&&se(o-22,l-n/2+3,1204,n-6,18,Ta[i.human],.9),Tt(r+1,o+30,l,38,{al:2,a}),se(o+52,l-15,30,30,15,Fe),se(o+55,l-12,24,24,12,i.driver.helmet),Tt(i.driver.name,o+100,l,38,{a,mx:340}),Tt(i.kart.name,o+460,l,26,{f:1,a:a*.72}),t(i,r,o,l)})}function mp(){let s=q.race,t=q.mode==="cup",e=[...s.finishers].sort((l,c)=>l.rank-c.rank),n=s.track.def.id+s.cls.id,i=!1;Zt.engines([]),yn=null;for(let l of e)l.human>=0&&!q.mirror&&(!qt.best[n]||l.finish<qt.best[n])&&s.laps===s.track.def.laps&&(qt.best[n]=l.finish,i=!0);let r=[{t:"Go again",go:ur},{t:"Change course",go:dc},{t:"Main menu",go:ai}],a=(l,c)=>{let h=380;l.forEach((f,u)=>{let d=N.textw(f.t,40,0)+76;Si(h,c,d,80,24,Nn.i===u?Vi:"#efe3c4"),Tt(f.t,h+d/2,c+40,40,{al:1}),h+=d+20})};if(q.mode==="trial"){let l=s.karts[0],c=qt.ghosts[eu()];return(!c||l.finish<c.t)&&(qt.ghosts[eu()]={t:l.finish,kart:l.kart.id,driver:l.driver.id,p:q.rec}),Ki(),Dn("results",{at:Ne,menu:{i:0,across:!0},rows:()=>r,draw(){Si(320,250,1280,580,46),Tt(i?"New best!":"Finished",380,330,72),Tt(cr(l.finish),380,470,170),Tt(l.lapTimes.map((h,f)=>`Lap ${f+1}  ${cr(h)}`).join("     "),380,590,32,{f:1}),c&&Tt(`Ghost to beat was ${cr(c.t)}`,380,645,30,{f:1,a:.75}),a(r,700)}})}Ki(),t&&e.forEach((l,c)=>q.cup.pts.set(l.driver.id,(q.cup.pts.get(l.driver.id)??0)+gc[c]));let o=t?[{t:"Standings",go:()=>sy(e,a)}]:r;Dn("results",{at:Ne,menu:{i:0,across:!0},rows:()=>o,draw(){Si(320,60,1280,960,46),Tt(s.track.def.name,380,134,72),i&&(se(1290,104,260,60,30,Vi),Tt("New best time",1420,134,32,{al:1})),pp(e,(l,c,h,f)=>{Tt(cr(l.finish),h+960,f,36,{al:2}),t&&Tt(`+${gc[c]}`,h+1140,f,38,{al:2})},222,68),a(o,912)}})}function sy(s,t){let e=q.cup,n=[...s].sort((a,o)=>e.pts.get(o.driver.id)-e.pts.get(a.driver.id)),i=e.i===dn.length-1;if(e.grid=n.map(({kart:a,driver:o,human:l,assist:c})=>({kart:a,driver:o,human:l,assist:c})),i){let a=n.findIndex(l=>l.human>=0)+1,o=On[q.cls].id;(!qt.trophies[o]||a<qt.trophies[o])&&(qt.trophies[o]=a),Ki(),Zt.play(a<=3?"win":"lose")}let r=[{t:i?"Main menu":`Next: ${dn[e.i+1].name}`,go:()=>{i?ai():(e.i++,ur())}}];Dn("results",{at:Ne,menu:{i:0,across:!0},rows:()=>r,draw(){Si(320,60,1280,960,46),i&&or("cup",370,86,96),Tt(i?`${n[0].driver.name} wins the Grand Prix!`:`After race ${e.i+1} of ${dn.length}`,i?482:380,134,66,{mx:1060}),pp(n,(a,o,l,c)=>Tt(`${e.pts.get(a.driver.id)} pts`,l+1140,c,38,{al:2}),222,68),t(r,912)}})}var He={s:1,ms:0,n:0,good:0};function gp(){He.s=qt.quality==="fast"?.67:1,N.quality(He.s,qt.quality==="fast"?1:2)}function ry(s){if(qt.quality!=="auto"||s>200||(He.ms+=s,++He.n<90))return;let t=He.ms/He.n;He.ms=He.n=0,t>18.2&&He.s>.5?(He.s=Math.max(.5,He.s-.1),He.good=0,N.quality(He.s,2)):t<17&&He.s<1?++He.good>7&&(He.good=0,He.s=Math.min(1,He.s+.1),N.quality(He.s,2)):He.good=0}var cc=0,tu=60;globalThis.frame=(s,t)=>{N.wipe(),Wi=Math.min(.1,s),Ne+=Wi*1e3;let e=N.now(),n=cc?e-cc:16;cc=e,tu+=(1e3/Math.max(1,n)-tu)*.05,timers();for(let r of K_(new Float32Array(t))){if(r.name==="gone"){q.screen==="race"&&q.players.some(a=>a.pad===r.i)&&Ca("Controller disconnected");continue}(gs.key??Q_)(r)}let i=q.race;if(i&&!q.paused){for(q.acc=Math.min(q.acc+Wi,.1);q.acc>=Ji;){q.acc-=Ji,Ae.snapshot();let r=q.attract?[]:q.players.map(o=>j_(o.pad,Zi[o.assist].id==="little"));q.bot&&i.karts.forEach(o=>{o.human>=0&&(o.assist="little",r[o.human].gas=1)});for(let o of i.karts)o.human>=0&&(o.lookBack=!!r[o.human]?.look);let a=i.state;if(i.step(r),iy(i),q.mode==="trial"&&!q.attract&&i.state==="race"){let o=Math.round(i.time/Ji),l=i.karts[0];o%6===0&&!l.done&&q.rec.push([+l.x.toFixed(1),+l.y.toFixed(1),+l.z.toFixed(1),+l.a.toFixed(2)]),q.ghost&&Ae.moveGhost(q.ghost.p,i.time/(Ji*6))}i.state==="over"&&a!=="over"&&(q.over=Ne)}i.state==="over"&&q.screen==="race"&&Ne-q.over>900&&mp(),q.mode==="watch"&&!q.attract&&q.screen==="race"&&ny(),q.attract||Zt.engines(q.screen==="race"?Ae.cams.map(r=>{let a=i.karts[r.id];return{v:Math.abs(a.v)/i.cls.speed,gas:a.in.gas>.1,drift:!!a.drift}}):[])}if(Zt.tick(),gs.draw?.(),Ae.render(q.paused?1:q.acc/Ji,q.paused?0:Wi),q.screen==="race"&&!q.paused&&ry(n),qt.fps){let r=`${tu.toFixed(0)} fps, ${N.stats()}`;se(20,1036,N.textw(r,24,1)+30,36,12,"#000000",.7),Tt(r,35,1054,24,{f:1,c:"#ffffff"})}};globalThis.away=s=>{s?(Ca(),Ki()):cc=0};var ay=(s,t={})=>{Object.assign(q,{track:dn.findIndex(e=>e.id===s),mode:t.mode??"single",cls:t.cls??1,mirror:!!t.mirror,bot:1,laps:t.laps}),q.players=[];for(let e=0;e<(t.players??1);e++)q.players.push({...fc(e),driver:(t.driver??0)+e,kart:(t.kart??0)+e});q.cup=q.mode==="cup"?{i:0,pts:new Map,grid:null}:null,ur()},oy=s=>{let t=new ArrayBuffer(128);for(let e=0;e<4;e++)new Float32Array(t)[e*8]=e<q.players.length?1:0;for(let e=0;e<s*60;e++)frame(1/60,t)};globalThis.T={quick:ay,skip:oy,G:q,view:Ae,save:qt,audio:Zt,title:au,home:ai,garage:Aa,courses:dc,race:ur,how:lp,settings:ou,results:mp,mk:fc,pause:Ca,TRACKS:dn,hud:()=>yn};gp();au();})();
