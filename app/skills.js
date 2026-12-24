// Skills: learned by your own attributes, raised with skill points, used from the skill buttons.
(()=>{
const D=()=>G.data.skills,P=()=>G.P,ATN={STR:'Strength',AGI:'Agility',VIT:'Vitality',INT:'Intelligence'};let by={};
G.skills=()=>D();G.ATN=ATN;G.sk=id=>by[id]||(by=Object.fromEntries(D().map(s=>[s.id,s])))[id];
G.known=id=>G.allSkills||(P().sk&&P().sk[id]>0);G.slv=id=>(P().sk&&P().sk[id])||1;
G.sval=(s,l=G.slv(s.id))=>s.v+s.add*(l-1);G.kv=id=>G.data.skills&&P()&&P().sk&&G.known(id)?G.sval(G.sk(id)):0;
// what a skill needs in the hands, in words
const AN=n=>(/^[aeiou]/i.test(n)?'an ':'a ')+n.toLowerCase();G.needs=s=>{const l=G.data.groups[s.g],m=l.match(/^Dual (.+)/);return m?`two ${m[1]}s`:l.split(' and ').map(AN).join(' and ')};
const SLOTS=G.barSize=8;
// a skill is yours once your own attribute, without gear, reaches its number
G.learn=quiet=>{const p=P();if(!p)return;p.sk=p.sk||{};p.bar=p.bar||[];while(p.bar.length<SLOTS)p.bar.push(null);let n=[];for(const s of D())if(!p.sk[s.id]&&p.at[s.at]>=s.need){p.sk[s.id]=1;n.push(s);if(G.works(s))put(s)}if(n.length){G.calc();G.emit('skills',n);if(!quiet){const w=n.filter(G.works);for(const s of w.slice(0,3))G.emit('learned',s)}}G.swapBar()};
// each weapon setup keeps its own skill buttons
G.swapBar=()=>{const p=P();if(!p.sk)return;const k=G.grps.join('+');p.bars=p.bars||{};if(p.bkey==null)p.bkey=k;if(!k||p.bkey==k)return;p.bars[p.bkey]=p.bar;p.bkey=k;p.bar=p.bars[k];if(!p.bar){p.bar=Array(SLOTS).fill(null);const l=D().filter(s=>s.kind!='Passive'&&G.known(s.id)&&G.works(s));for(const g of G.grps.slice().reverse())for(const s of l.filter(s=>s.g==g&&s.need<=60).slice(0,Math.ceil(SLOTS/G.grps.length)))put(s);l.forEach(put)}G.emit('skills')};
const put=s=>{const b=P().bar;if(s.kind=='Passive'||b.includes(s.id))return b.includes(s.id);for(let i=0;i<SLOTS;i++)if(!b[i]){b[i]=s.id;return true}return false};
G.barToggle=id=>{const b=P().bar,i=b.indexOf(id),s=G.sk(id);if(i>=0)b[i]=null;else{if(!put(s)){G.emit('toast','All skill buttons are full. Take one off first.');return}}SND('equip');G.emit('skills');G.save()};
G.raise=id=>{const p=P();if(p.sp<1||!p.sk[id]||p.sk[id]>=10)return;p.sp--;p.sk[id]++;SND('level');G.calc();G.emit('skills',null,id);G.emit('raised',id);G.save()};
G.resetCost=()=>P().lv<20?0:P().lv*10;
G.resetPts=k=>{const p=P(),c=G.resetCost();if(p.coin<c)return false;p.coin-=c;const back=()=>{for(const id in p.sk){const s=G.sk(id);if(p.at[s.at]<s.need){p.sp+=p.sk[id]-1;delete p.sk[id];p.bar=p.bar.map(b=>b==id?null:b);for(const k in p.bars||{})p.bars[k]=p.bars[k].map(b=>b==id?null:b)}}for(const[k]of G.SLOTS)if(p.eq[k]&&G.cant(p.eq[k])&&p.bag.some(b=>!b)){G.unequip(k)}};
 if(k=='at'){let n=0;for(const a in p.at){n+=p.at[a]-5;p.at[a]=5}p.pts+=n;back()}else for(const id in p.sk){p.sp+=p.sk[id]-1;p.sk[id]=1}G.calc();p.hp=Math.min(p.hp,G.S.maxhp);G.emit('skills');G.emit('stats');G.save();return true};
G.cdOf=id=>Math.max(0,((P().scd||{})[id]||0)-G.time);G.cdMax=s=>s.cd*(1-Math.min(50,G.S.cdr)/100);
G.works=s=>(G.grps||[]).includes(s.g);G.usable=id=>{const s=G.sk(id);return s&&G.known(id)&&G.works(s)};
const alive=m=>m&&m.s!=4,dist=m=>Math.hypot(m.x-P().x,m.y-P().y),around=(r,f)=>(G.act||[]).filter(m=>m.s!=4&&dist(m)<r+m.d.w*.34&&(!f||f(m)));
const pick=r=>{const t=P().tgt;return alive(t)&&dist(t)<r&&R.los([P().x,P().y],[t.x,t.y])?t:G.nearest(r)};
const K=(n,x,y,o={})=>G.fxp('k_'+n,x,y,{an:6,d:.5,k:1,...o});
const PINK=[1,.62,.8],GOLD=[1,.8,.35];
const petals=(x,y,n)=>{for(let i=0;i<n&&G.sp.length<420;i++){const a=Math.random()*6.28,v=60+Math.random()*230;G.sp.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-90,t:0,d:.6+Math.random()*.5,r:4+Math.random()*5,c:Math.random()<.3?[1,.95,1]:PINK})}};
const hit=(m,s,o={})=>alive(m)?G.strike(m,'main',G.sval(s)/100,{far:1,sk:s,...o,k:(o.k||1)*((o.c||P().cast||{}).k||1)}):undefined;
const ghost=()=>{const p=P();(G.gh=G.gh||[]).push({x:p.x,y:p.y,z:p.z||0,t:0})};
// c.go: dash to a point between two times. c.h: timed moments
const dashTo=(c,x,y,t0,t1)=>{c.go={x0:P().x,y0:P().y,x,y,t0,t1}};
const toward=(m,gap)=>{const p=P(),dx=m.x-p.x,dy=m.y-p.y,l=Math.hypot(dx,dy)||1,k=Math.max(0,l-gap);return[p.x+dx/l*k,p.y+dy/l*k*1]};
const DO={
 skl_sword_step_cut:{r:300,one:1,c(c,m,s){const g=toward(m,62);dashTo(c,g[0],g[1],0,.14);c.d=.42;c.h=[[.16,()=>{const f=m.x<P().x;K('step_cut',(P().x+m.x)/2,m.y-m.d.h*.45,{k:1.05,f,d:.42});G.spark(m.x,m.y-m.d.h*.5,GOLD,14,260);hit(m,s)}]]}},
 skl_sword_guard_break:{r:260,one:1,c(c,m,s){const g=toward(m,64);dashTo(c,g[0],g[1],0,.2);c.d=.62;c.h=[[.34,()=>{K('guard_break',m.x,m.y-m.d.h*.5,{k:.95,d:.6});G.spark(m.x,m.y-m.d.h*.5,GOLD,22,320);R.shake=7;G.put(m,'dfd',5,20);hit(m,s);if(alive(m))G.num(m.x,m.y-m.d.h-44,'Defence down','#ffcf8a')}]]}},
 skl_sword_wide_sweep:{r:240,c(c,m,s){const p=P();c.d=.5;c.h=[[.16,()=>{const sx=p.d==1?(p.f?-1:1):0,sy=p.d==0?1:p.d==2?-1:0;K('wide_sweep',p.x+sx*74,p.y-54+sy*56,{k:1.55,f:p.f,d:.46});SND('swing');for(const o of around(165,o=>(o.x-p.x)*sx+(o.y-p.y)*sy>-34))hit(o,s);R.shake=4}]]}},
 skl_sword_falling_arc:{r:360,one:1,c(c,m,s){const g=toward(m,44);dashTo(c,g[0],g[1],.05,.5);c.lock=1;c.jump=[.05,.55,150];c.d=.9;P().inv=.6;c.h=[[.34,()=>K('falling_arc',m.x,m.y-m.d.h*.5-20,{k:1.7,d:.62})],[.55,()=>{R.shake=16;SND('crit');for(let i=0;i<3;i++)G.spark(m.x,m.y-20,GOLD,26,420,120);G.fxp('x_white',m.x,m.y-m.d.h*.4,{d:.4,k:1.7});hit(m,s)}]]}},
 skl_dual_twin_cut:{r:300,one:1,c(c,m,s){const g=toward(m,62);dashTo(c,g[0],g[1],0,.13);c.d=.46;c.h=[[.15,()=>{K('twin_cut',m.x,m.y-m.d.h*.5,{k:1.1,d:.46});petals(m.x,m.y-m.d.h*.5,8);hit(m,s)}],[.28,()=>{SND('swing');hit(m,s)}]]}},
 skl_dual_cross_step:{r:320,one:1,c(c,m,s){const p=P(),dx=m.x-p.x,dy=m.y-p.y,l=Math.hypot(dx,dy)||1;dashTo(c,m.x+dx/l*105,m.y+dy/l*80,.02,.24);c.lock=1;p.inv=.4;c.d=.44;c.h=[[.12,()=>{K('cross_step',m.x,m.y-m.d.h*.5,{k:1.35,f:dx<0,d:.48});SND('dodge');hit(m,s)}],[.24,()=>{petals(m.x,m.y-m.d.h*.5,10);hit(m,s)}]]}},
 skl_dual_whirling_edges:{r:300,c(c,m,s){const p=P();c.free=1;c.d=1;c.spin=1;K('whirling_edges',p.x,p.y-50,{k:1.75,d:1,on:1,loop:2.5});c.h=[.1,.34,.58,.82].map(t=>[t,()=>{SND('swing');petals(p.x,p.y-50,5);for(const o of around(150))hit(o,s)}])}},
 skl_dual_petal_storm:{r:340,one:1,c(c,m,s){const g=toward(m,66);dashTo(c,g[0],g[1],0,.16);c.lock=1;P().inv=1.7;c.d=1.75;c.spin=1;c.h=[[.16,()=>K('petal_storm',m.x,m.y-m.d.h*.5,{k:1.9,d:1.5,loop:2})]];for(let i=0;i<8;i++)c.h.push([.24+i*.17,()=>{const a=i*2.4;if(alive(m)){K(i%2?'twin_cut':'cross_step',m.x+Math.cos(a)*22,m.y-m.d.h*.5+Math.sin(a)*18,{k:.75,f:i%2,d:.3})}petals(m.x,m.y-m.d.h*.5,11);SND('swing');R.shake=i==7?12:3;hit(m,s)}])}}};
G.DO=DO;G.sktools={alive,dist,around,pick,K,petals,hit,ghost,dashTo,toward};
G.pasOn=s=>G.known(s.id)&&G.works(s)&&!(s.id=='skl_sword_firm_stance'&&P().eq.off);
const start=(s,free)=>{const p=P();if(!free)p.mp-=s.mp;p.scd=p.scd||{};p.scd[s.id]=G.time+G.cdMax(s)*G.hk.cdMul(s)};
const buff=s=>{start(s,G.hk.free(s));G.castBuff(s);G.hk.cast(s,null);G.emit('buffs')};
const autoBuff=()=>{const p=P(),A=G.auto;if(!A.buff||p.dead||p.cast||!(p.ic>0||p.atk)||!G.nearest(G.S.rng?G.S.reach+40:320))return;for(const s of D())if(s.tag=='Buff'&&G.works(s)&&!A.skip[s.id]&&G.known(s.id)&&!G.buffLeft(s.id)&&G.cdOf(s.id)<=0&&p.mp>=s.mp&&(!G.BUF[s.id].heal||p.hp<G.S.maxhp*.7)){buff(s);return}};
G.useSkill=i=>{const p=P();if(!p||p.dead||p.cast||p.roll>0)return;const id=p.bar&&p.bar[i];if(!id){G.emit('toast','Put a skill on this button in the Skills window.');return}
 const s=G.sk(id),T=t=>G.emit('toast',t);if(!G.known(id))return;if(!G.works(s)){T(`${s.name} needs ${G.needs(s)}.`);return}if(G.cdOf(id)>0)return;if(p.mp<s.mp){T('Not enough Mana.');return}
 if(s.tag=='Buff'){buff(s);p.used=(p.used||0)+1;G.emit('used',id);return}
 const d=DO[id],rr=typeof d.r=='function'?d.r():d.r,m=rr?pick(rr):null;if(rr&&!m){T('No monster close enough.');return}start(s,G.hk.free(s));p.path=null;p.goal=null;p.atk=null;p.auto=false;if(m){p.tgt=m;G.face(p,m.x,m.y)}p.t=0;const c=p.cast={id,t:0,d:.4,h:[],m,k:1};G.hk.cast(s,c);d.c(c,m,s);if(G.S.ps.has('Never Still')&&!c.go)c.free=1;SND('swing');p.used=(p.used||0)+1;G.emit('used',id)};
// one tick of the running skill; false once it is over
G.castStep=dt=>{const p=P(),c=p.cast;c.t+=dt;if(c.go){const g=c.go,k=Math.min(1,Math.max(0,(c.t-g.t0)/(g.t1-g.t0)));if(k>0){const e=1-(1-k)*(1-k),x=g.x0+(g.x-g.x0)*e,y=g.y0+(g.y-g.y0)*e;G.move(p,x-p.x,y-p.y);c.gt=(c.gt||0)-dt;if(c.gt<0&&k<1){c.gt=.028;ghost()}}if(k>=1)c.go=null}
 if(c.jump){const[a,b,h]=c.jump,k=(c.t-a)/(b-a);p.z=k>0&&k<1?Math.sin(k*3.14)*h:0}while(c.h.length&&c.t>=c.h[0][0])c.h.shift()[1]();if(p.cast!=c)return false;if(c.t>=c.d){p.cast=null;p.z=0;const m=c.m;if(m&&m.s!=4&&!G.ix&&!G.iy)G.target(m);return false}return true};
G.on('equip',()=>{G.swapBar()});G.on('tick',()=>autoBuff());
})();
