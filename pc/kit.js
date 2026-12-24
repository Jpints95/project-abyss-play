// The weapon kit: 196 skills, buffs, statuses, arrows and traps, and the unique passives. Numbers come from the database.
(()=>{
const {alive,dist,pick,petals,hit,ghost,dashTo,toward}=G.sktools,DO=G.DO,P=()=>G.P,S=()=>G.S,rnd=Math.random,has=n=>G.S.ps.has(n);
const T=G.T={bf:{},ob:[],pr:[],late:[],hot:[],sh:0,sht:0,cd:{},n:{},hg:0,hgt:0,tw:0,twt:0};
G.clearKit=()=>{T.ob=[];T.pr=[];T.late=[]};
// ---- statuses on a monster. Strong enemies cannot be stopped or moved; they take 10% more damage instead
G.st=(m,k)=>{const q=m.st&&m.st[k];return q&&q.t>G.time?q:null};
const put=G.put=(m,k,t,v)=>{if(!alive(m))return;if(m.boss&&(k=='stun'||k=='held')){k='vul';v=10}m.st=m.st||{};const o=G.st(m,k);m.st[k]={t:Math.max(o?o.t:0,G.time+t),v:o&&k!='bleed'&&k!='poison'?Math.max(o.v||0,v||0):v,n:o&&o.n||0};if(k=='stun'&&S()&&has('Weight of the Fallen'))m.st.fall={t:G.time+4,v:20}};
G.slow=m=>{const a=G.st(m,'slow'),b=G.st(m,'frost');return 1-Math.max(a?a.v:0,b?b.v:0)/100};
G.dfOf=m=>{const a=G.st(m,'dfd'),b=G.st(m,'moon');return m.d.df*(1-Math.min(60,(a?a.v:0)+(b?b.v:0))/100)};
const bad=m=>G.st(m,'stun')||G.st(m,'slow')||G.st(m,'frost');
const heal=G.heal=(v,q)=>{const p=P(),s=S();if(p.dead)return;v*=1+s.heal/100;const room=s.maxhp-p.hp;p.hp=Math.min(s.maxhp,p.hp+v);if(v>room&&has('Thaw'))shield(Math.min(v-room,s.maxhp*.1),8);if(!q)G.num(p.x,p.y-130,'+'+Math.round(v),'#8ff0a4',1)};
const shield=(v,t)=>{T.sh=Math.max(T.sh,v);T.sht=G.time+t};G.shieldNow=()=>T.sht>G.time?Math.round(T.sh):0;
const move=(m,x,y)=>{if(m.boss){put(m,'vul',2,10);return}for(let i=0;i<10;i++)G.move(m,x/10,y/10)};
const push=(m,d)=>{const p=P(),x=m.x-p.x,y=m.y-p.y,l=Math.hypot(x,y)||1;move(m,x/l*d,y/l*d*.8)},pull=(m,gap=70)=>{const p=P(),x=p.x-m.x,y=p.y-m.y,l=Math.hypot(x,y)||1,k=Math.max(0,l-gap)/l;move(m,x*k,y*k)};
const later=(t,f)=>T.late.push({t:G.time+t,f});
const near=(x,y,r)=>(G.act||[]).filter(m=>alive(m)&&Math.hypot(m.x-x,(m.y-y)/.85)<r+m.d.w*.34);
const burst=(x,y,r,k,c,skip)=>{for(const m of near(x,y,r))if(m!=skip)G.wound(m,S().atk*k*S().pve*100/(100+G.dfOf(m)),c||'#ffd9a0')};
// ---- pictures. Each weapon group has its own colour of light
const COL={club:[.42,.36,.14],mace:[.5,.45,.25],sword:[.5,.36,.12],axe:[.55,.12,.14],bow:[.2,.45,.2],crossbow:[.5,.32,.12],lantern:[.45,.42,.18],quiver:[.3,.25,.5],dual:[.5,.2,.35],dualclub:[.5,.28,.1],dualmace:[.35,.42,.5],dualaxe:[.55,.1,.12],swordclub:[.48,.38,.2],swordmace:[.52,.44,.16],swordaxe:[.5,.18,.22],clubmace:[.42,.4,.28],clubaxe:[.45,.18,.12],maceaxe:[.55,.28,.16],bowquiver:[.26,.5,.22],bowlantern:[.2,.3,.55],crossbowlantern:[.55,.4,.12]};G.GCOL=COL;
const Y=(s,x,y,o={})=>G.fxp('y_'+s.id.slice(4),x,y,{an:6,d:.55,k:1,g:COL[s.g],...o}),burstSp=(x,y,s,n=14)=>{const c=COL[s.g];G.spark(x,y,c.map(v=>Math.min(1,v*2)),n,260)};
const aim=m=>{const p=P();if(m){const x=m.x-p.x,y=(m.y-p.y),l=Math.hypot(x,y)||1;return[x/l,y/l]}return p.d==1?[p.f?-1:1,0]:p.d==0?[0,1]:[0,-1]};
const auto=(r)=>{const m=pick(r);if(m){const p=P();G.face(p,m.x,m.y);p.tgt=m}return m};
const cone=(ux,uy,r,a)=>{const p=P();return near(p.x,p.y,r).filter(m=>{const x=m.x-p.x,y=m.y-p.y,l=Math.hypot(x,y);return l<60||(x*ux+y*uy)/l>a})};
const beam=(x,y,ux,uy,len,w)=>(G.act||[]).filter(m=>{if(!alive(m))return false;const a=(m.x-x)*ux+(m.y-m.d.h*.15-y)*uy,b=Math.abs((m.x-x)*uy-(m.y-m.d.h*.15-y)*ux);return a>-30&&a<len+m.d.w*.3&&b<w+m.d.w*.34});
const rr=()=>S().reach+60;
// arrows and other things that fly: straight to a monster, or straight ahead
const shoot=G.shoot=(m,o)=>{const p=P(),x=p.x+(p.d==1?(p.f?-26:26):0),y=p.y-62;T.pr.push({x,y,m,s:'shot_plain_arrow',v:1150,k:.62,t:0,...o})};
const ammo=()=>S().fam=='Crossbow'?'shot_crossbow_bolt':on('skl_quiver_fire_arrows')?'shot_fire_arrow':on('skl_quiver_frost_arrows')?'shot_frost_arrow':on('skl_quiver_venom_arrows')?'shot_venom_arrow':'shot_plain_arrow';
// ---- buffs: how long, and what the skill's number raises
const B=G.BUF={skl_sword_steady_guard:{d:3,e:{dr:1}},skl_dual_quick_hands:{d:6,e:{as:1}},skl_club_stubborn_stance:{d:6,e:{dr:1}},skl_mace_quiet_prayer:{d:6,hot:1,heal:1},skl_mace_blessed_weight:{d:10,e:{atkP:1}},skl_axe_war_shout:{d:8,e:{atkP:1},x:{dr:-5}},skl_bow_hawk_eye:{d:8,e:{cc:1}},skl_crossbow_quick_crank:{d:6,e:{as:1}},skl_lantern_warm_glow:{d:15,e:{atkP:1}},skl_lantern_safe_light:{d:8,e:{dr:1}},skl_lantern_hurry_home:{d:8,e:{mv:1,as:1}},skl_lantern_mending_flame:{d:0,now:1,heal:1},skl_lantern_everburning_night:{d:12,e:{atkP:1,as:1,dfP:1}},skl_quiver_fire_arrows:{d:12},skl_quiver_frost_arrows:{d:12},skl_quiver_venom_arrows:{d:12},skl_dualclub_rhythm_of_the_hills:{d:8,e:{as:1}},skl_dualmace_twin_blessing:{d:10,e:{atkP:1,dfP:1}},skl_dualaxe_frenzy:{d:8,e:{as:1},x:{dfP:-10}},skl_swordclub_hold_the_fence:{d:6,e:{dr:1},blk:1},skl_swordmace_oath_of_the_road:{d:10,e:{atkP:1,mv:1}},skl_swordmace_second_wind:{d:0,now:1,heal:1},skl_swordaxe_open_season:{d:8,e:{cc:1}},skl_clubmace_pilgrims_march:{d:8,e:{dr:1}},skl_clubaxe_brawlers_grin:{d:8,e:{atkP:1},grin:1},skl_maceaxe_zeal:{d:8,e:{as:1}},skl_bowquiver_feather_cloak:{d:8,e:{ev:1}},skl_bowlantern_moonlit_draw:{d:10,e:{atkP:1}},skl_crossbowlantern_overcharge:{d:8,e:{atkP:1}}};
const on=id=>T.bf[id]&&T.bf[id].t>0?T.bf[id]:null,anyBuff=()=>Object.keys(T.bf).length>0;
G.buffLeft=id=>on(id)?T.bf[id].t:0;G.buffDur=new Proxy({},{get:(o,id)=>T.bf[id]?T.bf[id].d:1});
G.castBuff=s=>{const b=B[s.id],p=P(),k=1+S().bufS/100,v=G.sval(s)*(b.heal?1:k);const old=s.id=='skl_sword_steady_guard'||s.id=='skl_dual_quick_hands';
 if(old)G.fxp(s.id=='skl_sword_steady_guard'?'k_steady_guard':'k_quick_hands',p.x,p.y-(s.id=='skl_sword_steady_guard'?64:90),{an:6,k:.9,d:.9,on:1});else Y(s,p.x,p.y-70,{k:1.05,d:.95,on:1});burstSp(p.x,p.y-60,s,12);SND('level');
 if(b.now){heal(S().maxhp*v/100);return}const d=(b.d+(S().bufT||0))*(has('Long Night')?1.3:1),o=on(s.id);T.bf[s.id]={t:d,d,v:o&&has('Second Flame')?v*1.5:v,two:!!(o&&has('Second Flame'))};if(b.hot)T.hot.push({t:d,ps:S().maxhp*v/100/d});if(b.blk)T.blk=1;if(b.grin)T.grin=0;if(has('Watched'))T.wt=G.time+5;G.calc()};
// ---- passives: what each one's number raises. A name with ? is looked at only at the moment it matters
const PA={club_club_training:'trP',club_thick_skin:'hpP',mace_mace_training:'trP',mace_steady_faith:'heal',mace_unbowed:'dfP',sword_training:'trP',sword_keen_edge:'cc',sword_firm_stance:'dfP',axe_axe_training:'trP',axe_blood_rush:'ls',bow_bow_training:'trP',bow_light_draw:'as',bow_long_sight:'rg',crossbow_crossbow_training:'trP',crossbow_weak_point:'cd',lantern_lantern_lore:'bufT',lantern_trimmed_wick:'mrP',lantern_bright_mind:'cdr',quiver_fletching:'trP',quiver_sharp_tips:'cc',dual_light_feet:'as',dual_second_blade:'offP',dual_flowing_guard:'ev',dualclub_two_fisted:'offP',dualclub_tree_trunk_arms:'atkP',dualmace_matched_bells:'offP',dualmace_choir_hands:'heal',dualaxe_twin_hatchets:'offP',swordclub_odd_pair:'atkP',swordclub_farmers_wisdom:'hpP',swordclub_loose_swing:'cc',swordmace_knights_lesson:'dfP',swordmace_bright_edge:'sp',swordmace_honor_guard:'dr',swordaxe_wild_fencing:'as',swordaxe_hunters_patience:'cd',swordaxe_fresh_trail:'mv',clubmace_heavy_company:'hpP,dfP',clubaxe_rough_work:'atkP',clubaxe_campfire_stories:'rcP',maceaxe_red_vow:'sp',maceaxe_penance:'ls',bowquiver_archers_rhythm:'as',bowquiver_keeper_of_feathers:'cd',bowlantern_soft_steps:'mv',crossbowlantern_lens_work:'cd',crossbowlantern_oil_and_gears:'cdr',crossbowlantern_careful_hands:'sp'};
// the rest work in the rules below: heavy hands, merciless, steady aim, deep quiver, rubble heart, shared burden, scent of iron, no way back, stone hymn, unmoved, bad temper, martyr's skin, one more arrow, night hunter, shared warmth
const pv=n=>{const id='skl_'+n,s=G.sk(id);return s&&G.known(id)&&G.works(s)?G.sval(s):0};
G.kitCalc=(c,ps)=>{c.bufT=0;if(!P().sk)return;for(const n in PA){const s=G.sk('skl_'+n);if(!s||!G.known(s.id)||!G.works(s)||(n=='sword_firm_stance'&&P().eq.off))continue;for(const k of PA[n].split(','))c[k]+=G.sval(s)}
 for(const id in T.bf){const b=B[id],q=T.bf[id];for(const k in b.e||{})c[k]+=q.v*b.e[k];for(const k in b.x||{})c[k]+=b.x[k]}if(T.hg>0)c.atkP+=6*T.hg;if(on('skl_clubaxe_brawlers_grin'))c.atkP+=2*(T.grin||0)};
const low=x=>P().hp<S().maxhp*x,still=()=>(P().still||0)>.35;
const nx=()=>{let k=1;if(has('Silent Toll')&&!(T.cd.toll>G.time))k*=1.3;if(has('Dawnfire')&&G.time-(T.hitT??-99)>10)k*=1.4;return k};
const BOW=/^(bow|quiver|bowquiver|bowlantern)$/;
// ---- the rules the fight asks at each moment
const H=G.hk={
 as(){let v=0;if(T.twt>G.time)v+=T.tw*2;if(T.sun>G.time)v+=10;const q=pv('dualaxe_scent_of_iron');if(q&&(G.act||[]).some(m=>G.st(m,'bleed')&&dist(m)<420))v+=q;return v},
 cc:m=>(G.st(m,'mark')?pv('bowlantern_night_hunter'):0)+(has('Unheard')&&S().rng&&m.hp>=m.d.hp?999:0),
 ls:()=>(low(.5)?pv('dualaxe_no_way_back'):0)+(has('Day and Night')&&G.time%10>=5?5:0),
 df:()=>1+(low(.5)?pv('maceaxe_martyrs_skin')/100:0),
 mrec:()=>has('Bottom of the Well')&&P().mp<S().maxmp*.2?2:1,
 mul(m,mult,o){const f=m.hp/m.d.hp,g=k=>{const q=G.st(m,k);return q?1+q.v/100:1};let k=g('mark')*g('vul')*g('fall')*g('lit');if(f<.5)k*=1+pv('axe_merciless')/100;if(has('Deeper Still'))k*=1+Math.min(.25,(1-f)*.25);if(low(.5)){if(has('Cornered'))k*=1.15;k*=1+pv('clubaxe_bad_temper')/100}if(still())k*=1+(pv('crossbow_steady_aim')+pv('clubmace_unmoved'))/100;if(has('First Bite')&&!m.fb)k*=1.5;if(has('Day and Night')&&G.time%10<5)k*=1.25;if(T.wt>G.time)k*=1.15;return k},
 hit(m,v,cr,mult,o,hand){const p=P(),bow=S().fam=='Bow';m.fb=1;if(!alive(m))return;if(has('Tailwind')){T.tw=T.twt>G.time?Math.min(8,T.tw+1):1;T.twt=G.time+3}
  if(has('Guiding Beam')&&S().rng&&dist(m)>250)put(m,'lit',5,8);
  if(bow){let q=on('skl_quiver_fire_arrows');if(q)G.wound(m,v*q.v/100,'#ff8a4a');if(q=on('skl_quiver_frost_arrows'))put(m,'frost',2.5,q.v);if(q=on('skl_quiver_venom_arrows'))put(m,'poison',5,S().atk*q.v/100/5)}
  if(on('skl_maceaxe_zeal'))heal(S().maxhp*.01,1);if(has('Hunger')&&m.boss){const q=Math.floor((1-m.hp/m.d.hp)*10);if(q>(m.hq||0)){m.hq=q;hunger()}}
  if(cr){if(has('Second Bloom')&&rnd()<.2){const s=Object.keys(p.scd||{}).filter(i=>p.scd[i]>G.time).sort((a,b)=>p.scd[a]-p.scd[b])[0];if(s){p.scd[s]=0;G.num(p.x,p.y-150,'Ready again','#ffc4dd')}}if(has('New Growth')&&bow)p.mp=Math.min(S().maxmp,p.mp+3);if(has('Shooting Star')&&!(T.cd.star>G.time)){T.cd.star=G.time+1;for(const i in p.scd||{})p.scd[i]-=.5}if(has('Falling Sky')&&rnd()<.1){G.fxp('x_white',m.x,m.y-m.d.h*.5,{d:.45,k:2});burst(m.x,m.y,120,1.5,'#cfd8ff')}}},
 // one basic attack landing, from either hand
 basic(m,hand){const s=S();if(s.rng){arrow(m);return}swing(m,hand)},
 air(){const p=P(),[x,y]=aim();shoot(null,{s:ammo(),ux:x,uy:y,left:S().reach*.9})},
 evade(){if(has('Sunshower'))T.sun=G.time+4},
 block(m){if(on('skl_swordclub_hold_the_fence')&&T.blk){T.blk=0;const p=P();G.num(p.x,p.y-130,'Blocked','#9fd8ff',1);SND('equip');return true}return false},
 taken(m){let k=1-S().dr/100;if(has('Unbroken')&&low(.35))k*=.88;const q=pv('dualclub_rubble_heart');if(q&&(G.act||[]).some(o=>bad(o)&&dist(o)<300))k*=1-q/100;const w=G.st(m,'weak');if(w)k*=1-w.v/100;return Math.max(.1,k)},
 shield(v){if(has('Safe Harvest')&&!(T.cd.safe>G.time)&&P().hp-v<S().maxhp*.3){T.cd.safe=G.time+60;shield(S().maxhp*.2,20);G.num(P().x,P().y-160,'Safe Harvest','#c8f0a8',1)}if(!(T.sht>G.time)||T.sh<=0)return v;const a=Math.min(T.sh,v);T.sh-=a;if(has('Evergreen Wall'))heal(S().maxhp*.01,1);return v-a},
 hurt(m,v){T.hitT=G.time;const q=pv('dualmace_shared_burden');if(q&&v)T.hot.push({t:5,ps:v*q/100/5});if(on('skl_clubaxe_brawlers_grin')&&T.grin<5){T.grin++;G.calc()}if(has('Living Thorns'))put(m,'bleed',4,S().atk*.6/4)},
 save(){if(!has('Morning Always Comes')||T.cd.morn>G.time)return false;T.cd.morn=G.time+180;const p=P();p.hp=S().maxhp*.25;p.inv=1;G.fxp('x_level',p.x,p.y-56,{d:1.1,k:1.1});G.num(p.x,p.y-150,'Morning Always Comes','#ffe08a',1);SND('level');return true},
 kill(m){if(has('Hunger'))hunger();if(has('Shiny Things')&&rnd()<.05)G.drops.push({id:'itm_monster_stone',n:1,x:m.x-20,y:m.y+10,t:0})},
 free(s){const p=P();if(has('Silent Toll')&&!(T.cd.toll>G.time))return true;return BOW.test(s.g)&&rnd()*100<pv('quiver_deep_quiver')},
 cdMul(s){if(has('Bottomless')&&BOW.test(s.g)&&rnd()<.12){G.num(P().x,P().y-150,'Ready again','#cfa8ff');return 0}return has('Clear Night')&&anyBuff()?.92:1},
 cast(s,c){const p=P();if(c){c.k=nx();if(has('Dawnfire')&&G.time-(T.hitT??-99)>10)T.hitT=G.time}if(has('Silent Toll')&&!(T.cd.toll>G.time))T.cd.toll=G.time+10;if(s.kind=='Finisher'){if(has('Evening Prayer'))heal(S().maxhp*.12);if(has('Weight of the Fallen')&&/club/.test(s.g))for(const m of near(p.x,p.y,500))if(m.boss)put(m,'fall',4,10)}
  if(has('Overdue')){T.use=(T.use||[]).filter(u=>G.time-u[1]<6&&u[0]!=s.id);T.use.push([s.id,G.time]);if(T.use.length>=3){T.use=[];p.mp=Math.min(S().maxmp,p.mp+S().maxmp*.1);G.num(p.x,p.y-150,'+Mana','#8fc8ff')}}}};
const hunger=()=>{T.hg=Math.min(5,(T.hgt>G.time?T.hg:0)+1);T.hgt=G.time+10;G.calc()};
const cnt=(k,n)=>{T.n[k]=(T.n[k]||0)+1;if(T.n[k]>=n){T.n[k]=0;return true}return false};
const basicK=()=>{let k=1;const p=P();if((p.wk||0)>=2){if(has('Running Start'))k*=1.4;if(has('Leafwind')&&S().fam=='Bow')k*=1.4;if(k>1){p.wk=0;G.num(p.x,p.y-150,'Running Start','#bfe9ff')}}return k};
function swing(m,hand,again){if(!alive(m))return;const main=hand=='main';let k=main?basicK():1,five=main&&!again&&cnt('five',5);if(five&&has('Fifth Petal'))k*=2;G.strike(m,hand,0,{k,basic:1});if(!main||again)return;after(m,five)}
function after(m,five){const p=P();if(five&&has('Aftershock'))burst(p.x,p.y,150,.6,'#ffd9a0',m);if(five&&has('Full Bloom')){petals(p.x,p.y-50,16);burst(p.x,p.y,150,1,'#ff9fb4',m)}if(rnd()*100<pv('club_heavy_hands'))put(m,'slow',2,40);if(has('Moonlit Sentence')&&alive(m)){const q=G.st(m,'moon');m.st=m.st||{};m.st.moon={t:G.time+6,v:Math.min(20,(q?q.v:0)+2)}}if(has('Stolen Second')&&!(T.cd.twice>G.time)){T.cd.twice=G.time+8;later(.12,()=>S().rng?arrow(m,1):swing(m,'main',1))}}
function arrow(m,again){if(!alive(m))return;const p=P(),s=S();let k=basicK();const five=!again&&cnt('five',5);if(five&&has('Fifth Petal'))k*=2;if(has('Downward Spiral')&&s.fam=='Crossbow'){if(T.spm==m)T.spn=Math.min(10,(T.spn||0)+1);else{T.spm=m;T.spn=0}k*=1+T.spn*.03}
 const bow=s.fam=='Bow',four=bow&&has('Storm Feather')&&!again&&cnt('storm',4);SND('swing');shoot(m,{s:ammo(),hit(o){if(!alive(o))return;G.strike(o,'main',0,{k,basic:1,far:1});if(!again)after(o,five);if(four){const l=near(o.x,o.y,330).filter(q=>q!=o).slice(0,2);for(const q of l){T.pr.push({x:o.x,y:o.y-o.d.h*.5,m:q,s:'shot_light_arrow',v:1300,k:.5,t:0,hit(z){if(alive(z))G.strike(z,'main',0,{k:.5,far:1})}})}}}});if(again)return;
 if(bow&&has('Seventh Color')&&cnt('seven',7)){const l=near(m.x,m.y,300).filter(q=>q!=m);for(let i=0;i<2;i++){const q=l[i]||m;later(.05+i*.05,()=>shoot(q,{s:'shot_light_arrow',hit(z){if(alive(z))G.strike(z,'main',0,{far:1})}}))}}
 if(bow&&rnd()*100<pv('bowquiver_one_more_arrow'))later(.14,()=>arrow(m,1));if(!bow&&has('Four Wings')&&rnd()<.15)p.cool=0}
// ---- skill shapes
const D_=(id,r,c)=>DO['skl_'+id]={r,c:(q,m,s)=>{q.free=0;c(q,m,s)}};
// one enemy: melee dashes in, bows shoot. x: on(m,i,crit), k(m,i) strength, gap, stay
const one=(id,x={})=>D_(id,()=>x.r||(S().rng?rr():300),(c,m,s)=>{const n=s.hits,rng=S().rng&&!x.melee,g=x.gap||(rng?.11:.15),t0=rng?.12:x.jump?.42:.18;c.d=t0+(n-1)*g+.26;const hx=i=>{const k=(x.k?x.k(m,i):1);const cr=hit(m,s,{k,c,crit:x.crit&&x.crit(m,i),quiet:n>3});if(x.on)x.on(m,i,cr,s,c);if(i==n-1){burstSp(m.x,m.y-m.d.h*.5,s,s.kind=='Finisher'?34:12);if(s.kind=='Finisher')R.shake=13}},pic=()=>Y(s,m.x,m.y-m.d.h*.5,{k:x.pk||(s.kind=='Finisher'?1.45:1),d:Math.max(.55,(n-1)*g+.45),f:m.x<P().x});
 if(rng){c.free=x.free;let first=1;for(let i=0;i<n;i++)c.h.push([t0+i*g,()=>{SND('swing');shoot(m,{s:x.shot||ammo(),k:x.sk||.62,v:x.v||1150,hit(){if(first){first=0;pic()}hx(i)}})}])}
 else{if(!x.stay){const q=toward(m,62);if(x.jump){dashTo(c,q[0],q[1],.05,.4);c.jump=[.05,.42,x.jump]}else dashTo(c,q[0],q[1],0,.15)}c.h.push([t0-.03,pic]);for(let i=0;i<n;i++)c.h.push([t0+i*g,()=>{if(i)SND('swing');hx(i)}])}if(x.after)c.h.push([c.d-.05,()=>x.after(c,m,s)])});
// enemies around the hero
const around=(id,r,x={})=>D_(id,0,(c,m,s)=>{const p=P(),n=s.hits,g=x.gap||.19;auto(r+80);c.d=.2+(n-1)*g+.24;c.spin=x.spin;c.free=x.free;if(x.jump){c.jump=[.02,.3,x.jump];c.d+=.14}const t0=x.jump?.32:.18;c.h.push([t0-.04,()=>{Y(s,p.x,p.y-52,{k:x.pk||Math.min(2.3,r/105),d:Math.max(.6,(n-1)*g+.5),on:1});if(s.kind=='Finisher')R.shake=15}]);for(let i=0;i<n;i++)c.h.push([t0+i*g,()=>{SND('swing');const q=x.grow?r*(.5+.5*(i+1)/n):r;for(const o of near(p.x,p.y,q)){const cr=hit(o,s,{c,quiet:n>4});if(x.on)x.on(o,i,cr,s)}if(x.each)x.each(i,s);R.shake=Math.max(R.shake,s.kind=='Finisher'?6:3)}]);});
// enemies in front
const front=(id,r,x={})=>D_(id,0,(c,m,s)=>{const p=P(),n=s.hits,g=x.gap||.18,t=auto(r+120);let[ux,uy]=aim(t);c.d=.2+(n-1)*g+.24;for(let i=0;i<n;i++)c.h.push([.17+i*g,()=>{SND('swing');if(x.step){G.move(p,ux*60,uy*60)}if(!i||x.step)Y(s,p.x+ux*r*.5,p.y-52+uy*r*.42,{k:Math.min(2,r/110),f:ux<0,d:Math.max(.5,x.step?.5:(n-1)*g+.4)});for(const o of cone(ux,uy,r,x.a??.15)){const cr=hit(o,s,{c,quiet:n>4});if(x.on)x.on(o,i,cr,s)}if(x.each)x.each(i,s);R.shake=Math.max(R.shake,s.kind=='Finisher'?12:3)}])});
// everything along a line. fly: the picture travels
const line=(id,len,w,x={})=>D_(id,0,(c,m,s)=>{const p=P(),n=s.hits,g=x.gap||.18,t=auto(Math.max(len,S().rng?rr():0));const[ux,uy]=aim(t),a0=Math.atan2(uy,ux);c.d=.22+(n-1)*g+.25;if(x.rush){dashTo(c,p.x+ux*x.rush,p.y+uy*x.rush*.9,.05,.05+n*g);p.inv=.05+n*g}const X=p.x,Z=p.y;for(let i=0;i<n;i++)c.h.push([.16+i*g,()=>{const a=a0+(x.fan?(i-(n-1)/2)*x.fan:0),vx=Math.cos(a),vy=Math.sin(a),sp=x.v||900;SND('swing');if(!i||x.fan)Y(s,X+vx*(x.off||60),Z-50+vy*(x.off||60),{k:x.pk||(s.kind=='Finisher'?1.8:1.15),f:vx<0,d:Math.max(.5,len/sp+.2),vx:x.still?0:vx*sp*.8,vy:x.still?0:vy*sp*.8});if(x.shot)T.pr.push({x:X,y:Z-60,s:x.shot,ux:vx,uy:vy,left:len,v:sp*1.2,k:x.sk||.7,t:0,spin:x.spin});for(const o of beam(X,Z,vx,vy,len,w))later(Math.min(.5,Math.hypot(o.x-X,o.y-Z)/sp/1.2),()=>{const cr=hit(o,s,{c});if(x.on)x.on(o,i,cr,s)});R.shake=Math.max(R.shake,s.kind=='Finisher'?13:3)}]);if(x.again)later(.16+n*g+.7,()=>{for(let q=80;q<len;q+=110)G.spark(X+ux*q,Z-20+uy*q,[1,.85,.5],5,120);for(const o of beam(X,Z,ux,uy,len,w))hit(o,s,{c,k:.4})})});
// a target and those near it
const splash=(id,r,x={})=>D_(id,()=>S().rng?rr():360,(c,m,s)=>{const n=s.hits,g=x.gap||.2,rng=S().rng;c.d=x.leap?.95:.45;const X=m.x,Z=m.y;const go=(at)=>{for(let i=0;i<n;i++)later(i*g,()=>{if(!i){Y(s,X,Z-46,{k:Math.min(2.2,r/88)*(x.pk||1),d:Math.max(.6,(n-1)*g+.4)});SND(s.kind=='Finisher'?'crit':'zap');R.shake=Math.max(R.shake,s.kind=='Finisher'?16:5)}for(const o of near(X,Z,r)){const cr=hit(o,s,{c,quiet:n>3});if(x.on)x.on(o,i,cr,s)}burstSp(X,Z-30,s,8)});if(x.done)x.done(X,Z,s)};
 if(x.leap){const q=toward(m,30);dashTo(c,q[0],q[1],.05,.5);c.jump=[.05,.55,170];P().inv=.6;c.h.push([.55,go])}else if(rng&&!x.sky)c.h.push([.14,()=>shoot({x:X,y:Z,d:m.d,s:0,hp:1},{s:x.shot||ammo(),hit:go})]);else c.h.push([.26,go])});
const SL=t=>m=>put(m,'slow',t,40),ST=t=>m=>put(m,'stun',t),HD=t=>m=>put(m,'held',t),MK=t=>m=>put(m,'mark',t,15),DF=(v,t)=>m=>put(m,'dfd',t,v),BL=(pc,t)=>m=>{const q=has('Rose and Thorn')?3:0;put(m,'bleed',t+q,S().atk*pc/100/t)},half=m=>m.hp<m.d.hp*.5,last=(f)=>(m,i,cr,s)=>{if(i==s.hits-1)f(m)};
// club
one('club_root_knock',{on:SL(2)});one('club_skull_rattle',{on:ST(1.5)});around('club_ground_pound',165);one('club_backswing',{gap:.34});line('club_rolling_boulder',460,64,{shot:'obj_boulder',sk:.7,v:620,spin:7});splash('club_mountainfall',175,{leap:1,on:ST(2)});
// mace
one('mace_bell_strike');one('mace_crack_armor',{on:DF(25,6)});around('mace_circle_of_light',170);splash('mace_falling_star',135,{sky:1});front('mace_great_toll',260,{each(){heal(S().maxhp*.15)}});
// sword and two swords, the three new ones each
one('sword_drawing_cut',{crit:m=>m.hp>=m.d.hp});line('sword_crescent_wave',460,60,{v:820});
one('dual_mirror_slash',{on(m,i,cr,s,c){c.cr=(c.cr||0)+(cr?1:0);if(i&&c.cr>1){const p=P();p.scd[s.id]=G.time+(p.scd[s.id]-G.time)/2}}});
D_('dual_swallow_return',340,(c,m,s)=>{const p=P(),x0=p.x,y0=p.y,[ux,uy]=aim(m),L=Math.min(330,dist(m)+110);dashTo(c,x0+ux*L,y0+uy*L,.02,.24);p.inv=.62;c.d=.66;const pass=()=>{SND('swing');for(const o of beam(x0,y0,ux,uy,L,66))hit(o,s,{c});petals(p.x,p.y-50,7)};c.h=[[.05,()=>Y(s,x0+ux*L*.5,y0-50+uy*L*.5,{k:1.5,f:ux<0,d:.6})],[.14,pass],[.32,()=>dashTo(c,x0,y0,.32,.54)],[.44,pass]]});
// axe
one('axe_chop',{k:m=>G.st(m,'bleed')?1.2:1});one('axe_open_wound',{on:BL(120,6)});front('axe_timber',175);one('axe_hook_and_pull',{r:360,stay:1,on:m=>pull(m)});one('axe_felling_blow',{jump:120,k:m=>half(m)?1.3:1});
D_('axe_axe_throw',0,(c,m,s)=>{const p=P(),[ux,uy]=aim(auto(400)),X=p.x,Z=p.y,L=400;c.d=.4;const go=()=>{for(const o of beam(X,Z,ux,uy,L,62))hit(o,s,{c})};c.h=[[.14,()=>{Y(s,X+ux*60,Z-50+uy*60,{k:1.1,f:ux<0,vx:ux*600,vy:uy*600,d:.6});T.pr.push({x:X,y:Z-56,s:'shot_thrown_axe',ux,uy,left:L,v:900,k:.7,t:0,spin:18,back:1});later(.2,go);later(.72,go)}]]});
// bow
one('bow_quick_shot');one('bow_pinning_arrow',{on:HD(2)});line('bow_fan_of_arrows',420,34,{gap:.02,fan:.24,shot:'shot_plain_arrow',v:1000,pk:.7});one('bow_backstep_shot',{after(){const p=P(),[ux,uy]=aim(p.tgt);p.cast&&dashTo(p.cast,p.x-ux*150,p.y-uy*130,p.cast.t,p.cast.t+.2);if(p.cast){p.cast.d+=.2;p.cast.jump=[p.cast.t,p.cast.t+.2,36]}}});splash('bow_arrow_rain',155,{sky:1,gap:.24});line('bow_skysplitter',900,60,{shot:'shot_light_arrow',sk:1.5,v:1500});
// crossbow
one('crossbow_snap_bolt');line('crossbow_piercing_bolt',540,44,{shot:'shot_crossbow_bolt',v:1100});splash('crossbow_net_bolt',150,{on:SL(4),done:(x,y)=>T.ob.push({x,y,t:0,d:4,s:'obj_net',k:1.5,flat:1})});splash('crossbow_powder_bolt',140);one('crossbow_siege_bolt',{shot:'shot_siege_bolt',sk:1.2,on:m=>push(m,260)});
D_('crossbow_barbed_trap',0,(c,m,s)=>{const p=P(),[ux,uy]=aim(p.tgt&&alive(p.tgt)?p.tgt:null);c.d=.3;c.h=[[.12,()=>{T.ob=T.ob.filter(o=>o.s!='obj_barbed_trap');T.ob.push({x:p.x+ux*70,y:p.y+uy*60,t:0,d:20,s:'obj_barbed_trap',k:.8,flat:1,tick(o){if(o.t<.4||o.shut)return;const q=near(o.x,o.y,46)[0];if(q){o.shut=1;o.s='obj_barbed_trap_closed';o.d=o.t+.8;Y(s,o.x,o.y-30,{k:1});hit(q,s,{c});put(q,'held',2)}}});SND('equip')}]]});
// lantern
around('lantern_moth_swarm',240,{gap:.26,free:1});around('lantern_revealing_light',235,{on:MK(6)});
// quiver
splash('quiver_splinter_arrow',140);one('quiver_handful_of_arrows');one('quiver_whistling_arrow',{on:MK(8)});one('quiver_empty_the_quiver',{gap:.085});
// two clubs
one('dualclub_drum_roll',{gap:.11});front('dualclub_clap_of_thunder',200,{on:SL(3)});line('dualclub_stampede',330,75,{rush:310,gap:.14,still:1});one('dualclub_pancake',{on:last(m=>put(m,'stun',1))});around('dualclub_earthshaker',235,{grow:1,gap:.28});around('dualclub_avalanche',200,{gap:.17});
// two maces
one('dualmace_double_chime');around('dualmace_halo_swing',170,{spin:1,gap:.4});one('dualmace_echo_strike',{gap:.75});splash('dualmace_hammer_of_dawn',155,{sky:1});one('dualmace_broken_halo',{on:DF(30,6)});around('dualmace_cathedral',235,{gap:.26,each(){heal(S().maxhp*.04)}});
// two axes
one('dualaxe_crosscut');around('dualaxe_red_whirlwind',165,{spin:1,on:BL(60,4)});one('dualaxe_leaping_hack',{r:380,jump:110});front('dualaxe_splinter_storm',210,{gap:.1});around('dualaxe_butterfly_axes',260,{gap:.22});one('dualaxe_red_harvest',{gap:.12,k:m=>G.st(m,'bleed')?1.15:1});
// sword and club
one('swordclub_slash_and_smash');one('swordclub_trip_and_cut',{on:SL(3)});one('swordclub_flat_of_the_blade',{on:ST(1)});line('swordclub_tilling_the_field',400,58,{still:1,gap:.16});front('swordclub_uproot',200);one('swordclub_harvest_home',{gap:.35});
// sword and mace
one('swordmace_edge_and_anvil');one('swordmace_judged_and_cut',{on:DF(20,5)});front('swordmace_shining_arc',200,{gap:.35});one('swordmace_verdict_of_steel',{crit:m=>!!(G.st(m,'dfd')||G.st(m,'moon'))});around('swordmace_coronation',240);
// sword and axe
one('swordaxe_tooth_and_claw');one('swordaxe_rend',{on:BL(100,6)});one('swordaxe_apex',{k:(m,i)=>[.7,.9,1.1,1.3][i],gap:.2});line('swordaxe_slash_the_bridge',420,54,{still:1,gap:.24});
D_('swordaxe_fox_and_wolf',320,(c,m,s)=>{const p=P(),[ux,uy]=aim(m);dashTo(c,m.x+ux*78,m.y+uy*66,.02,.2);p.inv=.3;c.d=.62;c.h=[[.22,()=>{G.face(p,m.x,m.y);Y(s,m.x,m.y-m.d.h*.5,{k:1.1,f:ux>0});hit(m,s,{c})}],[.38,()=>{SND('swing');hit(m,s,{c})}]]});
around('swordaxe_twisting_gale',190,{spin:1,free:1,on:m=>pull(m,64)});
// club and mace
one('clubmace_dent',{on:DF(10,5)});around('clubmace_ring_the_mountain',185,{on:SL(3)});one('clubmace_smiths_hour',{on:ST(1.5)});line('clubmace_landslide_psalm',440,66,{gap:.26});around('clubmace_the_old_quarrel',235,{on:ST(2),gap:.4});
D_('clubmace_sacred_ground',0,(c,m,s)=>{const p=P(),X=p.x,Z=p.y;c.d=.35;c.h=[[.14,()=>{for(let i=0;i<3;i++)later(i*.8,()=>{Y(s,X,Z-30,{k:1.6,d:.75});for(const o of near(X,Z,170))hit(o,s,{c});if(Math.hypot(p.x-X,p.y-Z)<190)heal(S().maxhp*.02)})}]]});
// club and axe
one('clubaxe_split_and_splat');one('clubaxe_bark_stripper',{on(m){DF(15,5)(m);BL(60,4)(m)}});around('clubaxe_lumberjack_spin',165,{spin:1});one('clubaxe_knock_on_wood',{on:m=>push(m,240)});front('clubaxe_clearing_the_forest',185,{step:1,gap:.3});one('clubaxe_bear_season',{gap:.2});
// mace and axe
one('maceaxe_mercy_or_not');one('maceaxe_absolution',{k:m=>1+.4*(1-m.hp/m.d.hp)});around('maceaxe_bonfire_blessing',185,{gap:.3});around('maceaxe_chain_of_bells',260,{on:m=>pull(m,72),gap:.3});one('maceaxe_gavel_and_block',{on:ST(1)});around('maceaxe_last_sermon',215,{gap:.16});
// bow and quiver
one('bowquiver_two_at_once',{gap:.05});one('bowquiver_running_shot',{free:1,gap:.2});front('bowquiver_tree_line',430,{a:.72,gap:.13});one('bowquiver_falcon_dive',{shot:'shot_light_arrow',sk:1});front('bowquiver_thousand_wings',470,{a:.35,gap:.1});
D_('bowquiver_ricochet',rr,(c,m,s)=>{c.d=.42;const used=[];const jump=(from,o,i)=>{const go=()=>{hit(o,s,{c});if(!i)Y(s,o.x,o.y-o.d.h*.5,{k:1});used.push(o);if(i>=s.hits-1)return;const n=near(o.x,o.y,330).filter(q=>q!=o).sort((a,b)=>used.includes(a)-used.includes(b))[0];if(n)jump(o,n,i+1)};if(from)T.pr.push({x:from.x,y:from.y-from.d.h*.5,m:o,s:'shot_plain_arrow',v:1100,k:.6,t:0,hit:go});else shoot(o,{s:ammo(),hit:go})};c.h=[[.14,()=>jump(null,m,0)]]});
// bow and lantern
one('bowlantern_lamplit_arrow',{shot:'shot_light_arrow',on(m){put(m,'glow',3,0)}});splash('bowlantern_firefly_volley',150,{gap:.12});splash('bowlantern_beacon_arrow',165,{on:MK(6)});one('bowlantern_will_o_wisp',{shot:'obj_blue_flame',sk:.5,v:520,gap:.22});line('bowlantern_comet_trail',640,56,{shot:'shot_fire_arrow',sk:1,again:1});around('bowlantern_festival_of_lights',310,{gap:.17});
// crossbow and lantern
one('crossbowlantern_flash_bolt',{on:m=>put(m,'weak',4,10)});front('crossbowlantern_lighthouse_shot',400,{a:.4});line('crossbowlantern_prism_bolt',520,40,{fan:.2,gap:.03,shot:'shot_light_arrow'});line('crossbowlantern_daybreak_cannon',820,115,{pk:1.9,v:1600,still:1,off:215});
D_('crossbowlantern_lamp_turret',0,(c,m,s)=>{const p=P();c.d=.3;c.h=[[.12,()=>{let n=s.hits,w=.4;T.ob=T.ob.filter(o=>o.s!='obj_lamp_turret');T.ob.push({x:p.x+40,y:p.y+14,t:0,d:9,s:'obj_lamp_turret',k:1,tick(o,dt){w-=dt;if(w>0||n<=0)return;const q=near(o.x,o.y,460).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];if(!q){w=.3;return}w=1;n--;if(!n)o.d=o.t+.8;T.pr.push({x:o.x,y:o.y-60,m:q,s:'shot_light_arrow',v:1100,k:.5,t:0,hit(z){hit(z,s,{c})}})}});Y(s,p.x+40,p.y-40,{k:.9});SND('equip')}]]});
D_('crossbowlantern_sticky_flare',rr,(c,m,s)=>{c.d=.4;c.h=[[.14,()=>shoot(m,{s:'shot_sticky_flare',hit(o){if(!alive(o))return;put(o,'glow',2,0);later(2,()=>{const X=o.x,Z=o.y;Y(s,X,Z-40,{k:1.6,d:.65});SND('crit');R.shake=6;for(const q of near(X,Z,140))hit(q,s,{c})})}})]]});
// ---- every tick
let dotT=0,five=0,slowB=0;
G.on('tick',dt=>{const p=P(),s=S();if(!s)return;
 for(let i=T.late.length-1;i>=0;i--)if(T.late[i].t<=G.time){const f=T.late.splice(i,1)[0].f;if(!p.dead)f()}
 let ch=false;for(const id in T.bf){const b=T.bf[id];if(!G.works(G.sk(id))){delete T.bf[id];ch=true;continue}if((b.t-=dt)<=0){delete T.bf[id];ch=true}}if(T.hg&&T.hgt<=G.time){T.hg=0;ch=true}if(ch)G.calc();
 for(const h of T.hot){h.t-=dt;heal(h.ps*dt,1)}T.hot=T.hot.filter(h=>h.t>0);
 for(const o of T.ob){o.t+=dt;if(o.tick)o.tick(o,dt)}T.ob=T.ob.filter(o=>o.t<o.d);
 for(const q of T.pr){q.t+=dt;const st=q.v*dt;if(q.m){if(q.m.hp!=null&&q.m.s==4&&q.m.d){q.m={x:q.m.x,y:q.m.y,d:q.m.d,s:0,hp:1,gone:1}}const X=q.m.x,Z=q.m.y-(q.m.d?q.m.d.h*.5:40),dx=X-q.x,dy=Z-q.y,l=Math.hypot(dx,dy)||1;q.a=Math.atan2(dy,dx);if(l<=st+14||q.t>2.5){q.over=1;if(q.hit&&!(q.m.gone&&!/splash/.test(q.kind||'')))q.hit(q.m)}else{q.x+=dx/l*st;q.y+=dy/l*st}}else{q.a=Math.atan2(q.uy,q.ux);q.x+=q.ux*st;q.y+=q.uy*st;if((q.left-=st)<=0){if(q.back){q.back=0;q.left=q.L||400;q.ux*=-1;q.uy*=-1}else q.over=1}}if(q.spin)q.a=q.t*q.spin}T.pr=T.pr.filter(q=>!q.over);
 dotT+=dt;if(dotT>.5){for(const m of G.act||[]){if(!alive(m)||!m.st)continue;const b=G.st(m,'bleed'),v=G.st(m,'poison');if(b){G.wound(m,b.v*dotT,'#ff7a7a');if(has('Rose and Thorn'))heal(b.v*dotT*.1,1);if(alive(m))G.spark(m.x,m.y-m.d.h*.4,[1,.15,.2],3,70,10)}if(v&&alive(m)){G.wound(m,v.v*dotT,'#b7f26a');if(alive(m))G.spark(m.x,m.y-m.d.h*.5,[.5,1,.2],3,60,20)}}dotT=0}
 if(p.dead){T.hot=[];return}five+=dt;if(five>5){five=0;if(p.ic>0){const v=pv('clubmace_stone_hymn')+pv('bowlantern_shared_warmth');if(v)heal(s.maxhp*v/100)}}
 if(has('Slow Breath')&&(slowB+=dt)>20){slowB=0;if(p.hp<s.maxhp)heal(s.maxhp*.05)}if(has('Deep Roots')&&(p.still||0)>2&&!p.atk&&p.hp<s.maxhp)heal(s.maxhp*.02*dt,1);
 if((on('skl_dual_quick_hands')||on('skl_dualaxe_frenzy')||on('skl_lantern_hurry_home'))&&(p.m=='run'||p.atk)){p.qg=(p.qg||0)-dt;if(p.qg<0){p.qg=.07;ghost()}}
 for(const id in T.bf)if(rnd()<dt*6){const c=COL[G.sk(id).g];G.sp.push({x:p.x+(rnd()-.5)*70,y:p.y-rnd()*90,vx:0,vy:-34,t:0,d:.6,r:4,c:c.map(v=>Math.min(1,v*2))});break}
 const w=G.grps.join();if(w!=T.gl){T.gl=w;R.loadFx(G.grps)}});
G.on('equip',()=>{T.ob=[]});
G.on('dead',()=>{T.bf={};T.sh=0;T.late=[];T.pr=[];G.calc()});
// small signs above a monster
const SG=[['stun','status_stun'],['held','status_held'],['slow','status_slow'],['frost','status_slow'],['bleed','status_bleed'],['poison','status_poison'],['mark','status_mark'],['dfd','status_defence_down'],['moon','status_defence_down'],['weak','status_attack_weaker']];
G.signs=m=>{if(!m.st)return[];const o=[];for(const[k,i]of SG)if(G.st(m,k)&&!o.includes(i))o.push(i);return o};
})();
