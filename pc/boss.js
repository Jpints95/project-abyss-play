// Elites and the floor boss: each waits in its own closed arena, entered alone. All numbers come from the database.
(()=>{
const P=()=>G.P,OX=1e5,OY=1e5,W=2380,H=1587;
// the floor you can walk on in each arena picture: middle and half size, as shares of the picture
const FLOOR={bramblehorn:[.5,.61,.38,.27],veilwing:[.5,.625,.38,.21],bellmaw:[.44,.64,.37,.225],ossel:[.5,.7,.41,.205],galecrown:[.5,.5,.42,.32],cinderjaw:[.48,.52,.39,.35],morvane:[.5,.6,.38,.29]};
// how each skill plays: its picture row, how long the red mark warns you, and its shape on the ground
const HOW={charge:{row:1,w:1.15,s:'line',len:760,wid:92,dash:1},burst:{row:2,w:1.1,s:'circle',r:300},gale_v:{row:1,w:1,s:'cone',r:430,a:.62,push:260},dust:{row:2,w:1.25,s:'spot',r:190},lash:{row:1,w:.95,s:'line',len:560,wid:66,pull:1},masonry:{row:1,w:1.35,s:'spot',r:215},crash:{row:1,w:1.05,s:'line',len:1100,wid:100,dash:1},breath:{row:1,w:1.1,s:'cone',r:470,a:.7},slam:{row:1,w:1.25,s:'cone',r:520,a:.3},dark:{row:2,w:1.35,s:'many',r:165,n:4},toll:{row:2,buff:'atk',v:.25},scent:{row:2,buff:'atk',v:.25},call:{row:4,buff:'atk',v:.25},wall:{row:2,buff:'def',v:.4},barred:{row:3,buff:'def',v:.5},gale_g:{row:2,buff:'spd',v:.3}};
const how=(k,s)=>HOW[s.id]||HOW[s.id+'_'+k[0]];
const FY=.72; // the ground is seen at an angle, so round marks are drawn and measured flatter
let busy=false;
G.room=null;
const clampIn=(x,y,m=.97)=>{const f=R.room.f,dx=(x-f[0])/f[2],dy=(y-f[1])/f[3],l=Math.hypot(dx,dy);return l<=m?[x,y]:[f[0]+dx/l*m*f[2],f[1]+dy/l*m*f[3]]};
G.enter=async k=>{const p=P();if(busy||G.room||!p||p.dead)return false;busy=true;UI.big(G.data.boss[k].where,'Entering');
 try{await R.loadRoom(k)}catch(e){busy=false;UI.toast('The arena could not load. Try again.');return false}busy=false;if(p.dead)return false;
 const d=G.data.boss[k],q=FLOOR[k],f=[OX+q[0]*W,OY+q[1]*H,q[2]*W,q[3]*H],s=R.A.spr[d.id+'_m0'];d.w=s[3]*s[7]*.62;d.style='Balanced';d.key=k;for(const m of G.mobs)if(m.s==1||m.s==2)m.s=3;
 p.back=[p.x,p.y];R.room={id:k,x:OX,y:OY,w:W,h:H,f};p.tgt=null;p.auto=false;p.path=null;p.goal=null;p.atk=null;p.cast=null;p.z=0;G.clearKit();p.x=f[0]-f[2]*.55;p.y=f[1]+f[3]*.45;p.d=1;p.f=false;G.ix=G.iy=G.jx=G.jy=0;
 const m={d,boss:1,x:f[0]+f[2]*.38,y:f[1],hx:f[0]+f[2]*.38,hy:f[1],vx:0,vy:0,hp:d.hp,s:0,t:0,p:0,f:true,cd:1,fl:0,kx:0,ky:0,buf:{}};
 G.room={k,d,m,z0:R.cam.z,t:0,on:false,pot:0,zones:[],sk:d.skills.filter(s=>s.kind!='Passive').map((s,i)=>({...s,h:how(k,s),left:5+i*6}))};G.act=[m];R.cam.z=Math.max(.45,R.cam.z*.8);R.cam.x=p.x;R.cam.y=p.y;Q.retrail();SND('quest');UI.tracker();UI.place();
 setTimeout(()=>{if(G.room)UI.big(d.name,`Level ${d.lv} ${d.boss?'floor boss':'elite'}`)},500);G.save();return true};
G.leave=quiet=>{const p=P(),r=G.room;if(!r)return;G.room=null;R.room=null;G.clearKit();R.cam.z=r.z0;[p.x,p.y]=p.back||[R.D.town[0],R.D.town[1]+300];p.back=null;p.tgt=null;p.auto=false;p.path=null;p.goal=null;p.atk=null;p.cast=null;p.z=0;p.ic=0;R.cam.x=p.x;R.cam.y=p.y-62;G.act=[];if(!quiet)SND('shut');UI.close('bwin',1);UI.tracker();UI.place();G.save()};
// what its passives and buffs do to damage in each direction
const pas=(d,id)=>d.skills.some(s=>s.kind=='Passive'&&s.id==id);
G.bossTake=m=>{const d=m.d;if(pas(d,'veil')&&Math.random()<.1)return 0;const df=pas(d,'hide')||pas(d,'stone')?.15:pas(d,'body')?.2:0;let k=(100+d.df)/(100+d.df*(1+df));if(pas(d,'mudskin'))k*=.9;if(m.buf.def>0)k*=1-m.buf.defv;return k};
const power=m=>{const d=m.d,low=m.hp/m.d.hp;let k=1;if(m.buf.atk>0)k*=1+m.buf.atkv;if(d.key=='cinderjaw'&&low<.3)k*=1.2;if(d.key=='morvane'&&low<.25)k*=1.25;if(m.berserk)k*=2;return k};
const speed=m=>(m.d.key=='galecrown'?1.1:1)*(m.buf.spd>0?1+m.buf.spdv:1);
const inZone=(z,x,y)=>{const dx=x-z.x,dy=(y-z.y)/FY,l=Math.hypot(dx,dy);if(z.s=='cone')return l<z.r&&(l<50||(dx*z.ux+dy*z.uy)/l>z.a);if(z.s=='line'){const a=dx*z.ux+dy*z.uy,b=Math.abs(dx*z.uy-dy*z.ux);return a>-30&&a<z.r&&b<z.wid}return l<z.r};
const cast=(m,s)=>{const p=P(),r=G.room,h=s.h;s.left=s.cd;m.s=2;m.t=0;m.vx=m.vy=0;m.f=p.x<m.x;
 if(h.buff){m.do={row:h.row,d:.95,at:.5,hit(){m.buf[h.buff]=s.last;m.buf[h.buff+'v']=h.v;G.fxp(`f_${r.k}_${s.id}`,m.x,m.y-m.d.h*.55,{an:6,d:.9,k:1.5});G.num(m.x,m.y-m.d.h-40,s.name,'#ffcf6a',1);SND('level')}};return}
 const dx=p.x-m.x,dy=(p.y-m.y)/FY,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,zs=[],mk=o=>{const z={t:0,d:h.w,ux,uy,...o};zs.push(z);r.zones.push(z)};
 if(h.s=='line')mk({s:'line',x:m.x,y:m.y,r:h.len,wid:h.wid});else if(h.s=='cone')mk({s:'cone',x:m.x,y:m.y,r:h.r,a:h.a});else if(h.s=='circle')mk({s:'circle',x:m.x,y:m.y,r:h.r});else if(h.s=='spot')mk({s:'circle',x:p.x,y:p.y,r:h.r});else for(let i=0;i<h.n;i++){const a=i*2.1+Math.random(),q=i?230+Math.random()*190:0,c=clampIn(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q*FY);mk({s:'circle',x:c[0],y:c[1],r:h.r})}
 G.num(m.x,m.y-m.d.h-40,s.name,'#ffb1a4',1);SND('no');
 m.do={row:h.row,d:h.w+.45,at:h.w,name:s.name,hit(){let got=false;for(const z of zs)if(inZone(z,p.x,p.y))got=true;R.shake=Math.max(R.shake,9);SND('crit');
  for(const z of zs){const far=z.s=='circle'?0:z.s=='cone'?z.r*.5:h.dash?0:z.r*.5;G.fxp(`f_${r.k}_${s.id}`,z.x+z.ux*far,z.y+z.uy*far*FY-(z.s=='circle'&&h.s!='circle'?40:m.d.h*.35),{an:6,d:.62,k:Math.min(2.6,z.r/150),f:z.ux<0&&z.s!='circle'})}
  if(h.dash){const c=clampIn(m.x+ux*(h.len-60),m.y+uy*(h.len-60)*FY);m.go={x0:m.x,y0:m.y,x:c[0],y:c[1],t:0,d:.32}}
  if(got&&!p.dead){G.hurt(m,s.dmg/100);if(h.push&&!p.dead){const c=clampIn(p.x+ux*h.push,p.y+uy*h.push*FY);p.x=c[0];p.y=c[1]}if(h.pull&&!p.dead){const c=clampIn(m.x+ux*110,m.y+uy*110*FY);p.x=c[0];p.y=c[1]}}}}};
G.bossStep=(m,dt)=>{const p=P(),r=G.room,d=m.d;m.p+=dt;if(m.fl>0)m.fl-=dt;m.kx=m.ky=0;for(const z of r.zones)z.t+=dt;r.zones=r.zones.filter(z=>z.t<z.d+.12);if(m.s==4){m.t+=dt;r.zones=[];return}
 const dx=p.x-m.x,dy=p.y-m.y,ds=Math.hypot(dx,dy)||1;if(p.dead){m.vx=m.vy=0;m.s=1;m.do=null;r.zones=[];return}
 if(!r.on){if(ds<620||m.hp<d.hp){r.on=true;m.s=1;SND('hurt');UI.tracker()}else return}
 r.t+=dt;for(const k of['atk','def','spd'])if(m.buf[k]>0)m.buf[k]-=dt;if(!m.berserk&&r.t>=d.mins*60){m.berserk=true;UI.big(`${d.name} goes berserk!`,'Its hits are twice as strong');SND('die');R.shake=14}
 const sp=speed(m);if(m.cd>0)m.cd-=dt*sp;for(const s of r.sk)if(s.left>0)s.left-=dt;
 if(m.go){const g=m.go;g.t+=dt;const q=Math.min(1,g.t/g.d);m.x=g.x0+(g.x-g.x0)*q;m.y=g.y0+(g.y-g.y0)*q;(G.gh=G.gh||[]).length<20&&G.gh.push({x:m.x,y:m.y,z:0,t:0,b:1});if(q>=1)m.go=null}
 if(m.s==2){m.t+=dt;const a=m.do;if(!a.done&&m.t>=a.at){a.done=1;a.hit()}if(m.t>=a.d&&!m.go){m.s=1;m.do=null;m.wait=.35}return}
 if(m.wait>0){m.wait-=dt;m.vx=m.vy=0;return}m.f=dx<0;
 const s=r.sk.find(s=>s.left<=0&&(s.h.buff||ds<(s.h.len||s.h.r||400)*.92+60));if(s){cast(m,s);return}
 const near=66+d.w*.42;if(Math.hypot(dx,dy/FY)<near){m.vx=m.vy=0;if(m.cd<=0){m.cd=d.cd;m.s=2;m.t=0;m.do={row:0,d:.7/sp,at:.4/sp,hit(){if(Math.hypot(p.x-m.x,(p.y-m.y)/FY)<near+42)G.hurt(m,1)}}}}
 else{const v=185*(m.berserk?1.3:1)*(d.boss?.85:1)*G.slow(m);m.vx=dx/ds*v;m.vy=dy/ds*v;const c=clampIn(m.x+m.vx*dt,m.y+m.vy*dt);m.x=c[0];m.y=c[1]}};
G.bossFrame=m=>{const id=m.d.id;if(m.s==4)return`${id}_m${8+Math.min(3,m.t*3|0)}`;if(m.s==2&&m.do){const a=m.do,q=m.t<a.at?m.t/a.at*2:2+(m.t-a.at)/Math.max(.05,a.d-a.at)*2;return`${id}_a${a.row*4+Math.min(3,q|0)}`}const mv=m.vx||m.vy;return`${id}_m${(mv?4:0)+(Math.floor(m.p*(mv?7:4))%4)}`};
G.bossPower=power;
// won: full EXP, sure stones, and each drop at its own chance from the Monsters tab
G.bossDown=m=>{const p=P(),r=G.room,d=m.d,k=r.k;m.s=4;m.t=0;m.hp=0;m.st=null;m.do=null;m.go=null;p.tgt=null;p.auto=false;p.ic=0;r.zones=[];r.won=r.t;p.bk=p.bk||{};const first=!p.bk[k];p.bk[k]=(p.bk[k]||0)+1;SND('die');R.shake=16;
 for(let i=0;i<5;i++)G.spark(m.x+(Math.random()-.5)*d.w,m.y-d.h*Math.random(),[1,.85,.5],16,300,120);const got=[['itm_monster_stone',d.stones]];for(const[i,c]of d.drops)if(Math.random()<c)got.push([i,1]);const gg=G.rollGear(d.boss?'boss':'elite',d.lv,k);if(gg)got.push([gg.id,1,gg.q]);for(const[i,n,q]of got)G.give(i,n,q?{q}:{});const xp=Math.round(d.exp*(G.speed||1));
 r.got=got;r.xp=xp;r.first=first;UI.tracker();setTimeout(()=>{if(G.room!=r)return;G.exp(xp);SND('done');UI.open('bwin');Q.boss(k)},1500);G.save()};
// marks on the ground that warn where a skill will land
G.drawZones=()=>{if(!G.room)return;for(const z of G.room.zones)R.zone(z.x,z.y,z.r,z.r*FY,Math.min(1,z.t/z.d),z.ux,z.uy,z.s=='cone'?z.a:z.s=='line'?z.wid/z.r:0,z.s=='cone'?1:z.s=='line'?2:0)};
})();
