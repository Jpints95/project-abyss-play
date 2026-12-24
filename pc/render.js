// Draws the world: ground shader, then every sprite sorted by its feet, then effects.
self.R=(()=>{
const touch=matchMedia('(pointer:coarse)').matches,cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const WW=36000,WH=27008,$=i=>document.getElementById(i),cv=$('gl'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const R={cam:{x:7000,y:19300,z:.95},WW,WH,D:null,A:null,vw:1,vh:1,dpr:1,shake:0,touch,q:1};
const src=()=>GLSL.split('//---\n');
const VS2=`#version 300 es
in vec2 q;in vec4 r,uv;in vec2 k;in vec4 c;out vec2 u,l,f;flat out vec4 t;uniform vec2 o,s;void main(){vec2 w=r.xy+q*r.zw;if(k.x>11.5){vec2 d=(q-.5)*r.zw;float a=cos(c.x),b=sin(c.x);w=r.xy+r.zw*.5+vec2(d.x*a-d.y*b,d.x*b+d.y*a);}u=mix(uv.xy,uv.zw,q);l=q;f=k;t=c;vec2 n=(w-o)/s*2.;gl_Position=vec4(n.x,-n.y,0,1);}`;
const FS2=`#version 300 es
precision highp float;in vec2 u,l,f;flat in vec4 t;out vec4 o;uniform sampler2D t0,t1,t2,t3,t4,t5,t6,t7;void main(){int i=int(f.x+.5);
if(i==12){o=texture(t7,u)*f.y;return;}
if(i==9){float d=length((l-.5)*2.);o=vec4(.09,.06,.14,1)*(.42*f.y*smoothstep(1.,.72,d));return;}
if(i==8){float d=length((l-.5)*2.),g=max(0.,1.-d);g*=g;o=vec4(t.rgb*g*f.y,g*f.y*t.a);return;}
if(i==6){o=vec4(t.rgb*f.y,f.y);return;}
if(i==10){vec2 p=(l-.5)*2.;float d=length(p),a=dot(p,t.xy),e=.02,m;if(t.w<.5){m=smoothstep(1.,1.-e,d);}else if(t.w<1.5){m=smoothstep(1.,1.-e,d)*smoothstep(t.z-.015,t.z+.015,a/max(d,.001));}else{m=smoothstep(-.01,.01,a)*smoothstep(1.,1.-e,a)*smoothstep(t.z,t.z-.012,abs(p.x*t.y-p.y*t.x));d=a;}
float g=d<f.y?.5:.24;if(abs(d-f.y)<.018)g=.85;if(t.w<1.5&&d>.965)g=.8;o=vec4(1.,.2,.13,1.)*g*m;return;}
vec4 c=i==0?texture(t0,u):i==1?texture(t1,u):i==3?texture(t3,u):i==4?texture(t4,u):i==5?texture(t5,u):i==7?texture(t6,u):i==11?texture(t7,u):texture(t2,u);c.rgb=mix(c.rgb*t.rgb,vec3(c.a),t.a);o=c*f.y;}`;
const prog=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}['q','r','uv','k','c'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const x=gl.getActiveUniform(p,i).name;u[x]=gl.getUniformLocation(p,x)}return{p,u}};
const bmp=async(u,pm)=>createImageBitmap(await(await fetch(u)).blob(),{premultiplyAlpha:pm?'premultiply':'none',colorSpaceConversion:'none'});
const tex=(unit,im,mip=true,rep)=>{const t=gl.createTexture(),T=gl.TEXTURE_2D;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,t);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(mip)gl.generateMipmap(T);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(T,gl.TEXTURE_WRAP_S,w);gl.texParameteri(T,gl.TEXTURE_WRAP_T,w);return t};
const N=14,MAX=9000,buf=new Float32Array(MAX*N);let n=0,G,S2,vaoG,vaoS,ib,st=[],flat=[],col;
const raw=(x,y,w,h,a,b,c,d,k,al,r,g,bl,fl)=>{if(n>=MAX)return;let o=n++*N;buf[o++]=x;buf[o++]=y;buf[o++]=w;buf[o++]=h;buf[o++]=a;buf[o++]=b;buf[o++]=c;buf[o++]=d;buf[o++]=k;buf[o++]=al;buf[o++]=r;buf[o++]=g;buf[o++]=bl;buf[o]=fl};
R.glow=(x,y,rad,c,a=1,over=0,sq=1)=>raw(x-rad,y-rad*sq,rad*2,rad*2*sq,0,0,1,1,8,a,c[0],c[1],c[2],over);
R.rect=(x,y,w,h,c,a=1)=>raw(x,y,w,h,0,0,1,1,6,a,c[0],c[1],c[2],0);
R.zone=(x,y,rx,ry,pr,ux,uy,a,ty)=>raw(x-rx,y-ry,rx*2,ry*2,0,0,1,1,10,pr,ux,uy,a,ty);
// skill effects: only the groups for the weapons in your hands are kept, each in its own quarter of one picture
let fxI=null,fxs=[null,null,null],fxw={};const XY=[[0,0],[1024,0],[0,1024],[1024,1024]];
const fxPut=async(g,i)=>{const b=await bmp('a/y_'+g+'.webp',true);if(i<3&&fxs[i]!=g){b.close();return}gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,R.tf);gl.texSubImage2D(gl.TEXTURE_2D,0,XY[i][0],XY[i][1],1024,1024,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4194304));gl.texSubImage2D(gl.TEXTURE_2D,0,XY[i][0],XY[i][1],gl.RGBA,gl.UNSIGNED_BYTE,b);b.close();for(const n in fxI[g]){const s=fxI[g][n];R.A.spr[i<3?'y_'+g+'_'+n:n]=[9,s[0]+XY[i][0],s[1]+XY[i][1],s[2],s[3],s[4],s[5],s[6]]}};
R.loadFx=async l=>{if(!fxI)return;const want=l.filter(g=>fxI[g]);for(let i=0;i<3;i++)if(fxs[i]&&!want.includes(fxs[i])){for(const n in fxI[fxs[i]])delete R.A.spr['y_'+fxs[i]+'_'+n];fxs[i]=null}for(const g of want)if(!fxs.includes(g)){const i=fxs.indexOf(null);if(i<0)break;fxs[i]=g;fxPut(g,i).catch(()=>{if(fxs[i]==g)fxs[i]=null})}};R.fxOn=()=>fxs;
// a flying thing, turned to where it flies
R.spin=(name,x,y,a,k=1,al=1)=>{const s=R.A.spr[name];if(!s)return;const w=s[3]*s[7]*k,h=s[4]*s[7]*k,A=2048;raw(x-w/2,y-h/2,w,h,s[1]/A,s[2]/A,(s[1]+s[3])/A,(s[2]+s[4])/A,12,al,a,0,0,0)};
// a picture from the icon sheet, lying in the world
R.icon=(i,x,y,w,a=1)=>{const c=16,r=R.icr||7;raw(x-w/2,y-w,w,w,(i%c)/c,(i/c|0)/r,(i%c+1)/c,((i/c|0)+1)/r,7,a,1,1,1,0)};
// an arena: its floor picture and the pictures of the monster inside, loaded when you enter
R.loadRoom=async k=>{const[a,b]=await Promise.all(['a/ar_'+k+'.webp','a/bo_'+k+'.webp'].map(u=>bmp(u,true)));gl.deleteTexture(R.tr);gl.deleteTexture(R.tb);R.tr=tex(13,a,false);R.tb=tex(12,b);R.asz[4]=[b.width,b.height];a.close();b.close()};
R.shadow=(x,y,w,a=1)=>raw(x-w/2,y-w*.15,w,w*.3,0,0,1,1,9,a,0,0,0,0);
// an actor frame, standing with its feet at x,y
R.act=(name,x,y,flip,o={})=>{const s=R.A.spr[name];if(!s)return;const k=s[7]*(o.k||1),A=R.asz[2+s[0]];let ax=s[5]*k,u0=s[1]/A[0],u1=(s[1]+s[3])/A[0];if(flip){[u0,u1]=[u1,u0];ax=s[3]*k-ax}const c=o.c;raw(x-ax,y-s[6]*k,s[3]*k,s[4]*k,u0,s[2]/A[1],u1,(s[2]+s[4])/A[1],2+s[0],o.a??1,c?c[0]:1,c?c[1]:1,c?c[2]:1,o.f||0)};
const thing=(o,al=1)=>{const s=R.D.spr[o[0]],A=R.asz[s[0]],h=o[3],w=h*s[3]/s[4];let u0=s[1]/A[0],u1=(s[1]+s[3])/A[0];if(o[6]&1)[u0,u1]=[u1,u0];raw(o[1]-w/2,o[2]+(o[8]||0)-h,w,h,u0,s[2]/A[1],u1,(s[2]+s[4])/A[1],s[0],al,1,1,1,0)};
R.load=async prog_=>{
 if(!gl)throw Error('nogl');const[VS,FS]=src();G=prog(VS,FS);S2=prog(VS2,FS2);
 const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 const quad=()=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return v};vaoG=quad();vaoS=quad();
 ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);[[1,4,0],[2,4,16],[3,2,32],[4,4,40]].forEach(([i,c,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,N*4,o);gl.vertexAttribDivisor(i,1)});
 const nc=new Uint8ClampedArray(262144);let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let k=0;k<3;k++){const f=new Float32Array(65536);let a=1,tt=0;for(const c of[8,16,32,64]){const q=Float32Array.from({length:c*c},rnd),g=(a,b)=>q[(b%c)*c+a%c];for(let y=0;y<256;y++)for(let x=0;x<256;x++){const X=x*c/256,Y=y*c/256,i=X|0,j=Y|0;let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);f[y*256+x]+=a*((g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v)}tt+=a;a*=.5}for(let i=0;i<65536;i++){nc[i*4+k]=f[i]/tt*255;nc[i*4+3]=255}}
 const L=['a/ground.webp','a/m0.webp','a/m1.webp','a/m2.webp','a/m3.webp','a/m4.webp','a/col.png',...(touch?['a/s0m.webp','a/s1m.webp','a/h0m.webp']:['a/s0.webp','a/s1.webp','a/h0.webp']),'a/k0.webp','a/icons.webp'];let done=0;const im=await Promise.all(L.map(async(u,i)=>{const b=await bmp(u,i>6);prog_(++done/L.length);return b}));
 for(let i=0;i<4;i++)tex(i,im[i+1],false);tex(10,im[5],false);tex(4,new ImageData(nc,256,256),true,true);
 const TA=gl.TEXTURE_2D_ARRAY;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(TA,gl.createTexture());gl.texStorage3D(TA,10,gl.RGBA8,512,512,13);const c=cvs(512,512),x=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<13;i++){x.drawImage(im[0],-(i%4)*512,-(i>>2)*512);gl.texSubImage3D(TA,0,0,0,i,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,x.getImageData(0,0,512,512))}gl.generateMipmap(TA);gl.texParameteri(TA,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(TA,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
 {const q=cvs(im[6].width,im[6].height),z=q.getContext('2d');z.drawImage(im[6],0,0);const d=z.getImageData(0,0,q.width,q.height).data;col=new Uint8Array(q.width*q.height);for(let i=0;i<col.length;i++)col[i]=d[i*4]>127;R.col={w:q.width,h:q.height,d:col}}
 R.asz=[7,8,9].map(i=>touch?[im[i].width*4/3,im[i].height*4/3]:[im[i].width,im[i].height]);R.asz.push([im[10].width,im[10].height]);[7,8,9,10].forEach((i,j)=>tex([6,7,8,11][j],im[i]));R.icr=im[11].height/(im[11].width/16);tex(14,im[11]);im.forEach(b=>b.close());
 R.asz[11]=[2048,2048];R.tf=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,R.tf);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,2048,2048);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 let bs;[R.D,R.A,bs,fxI]=await Promise.all(['a/world.json','a/actors.json','a/boss.json','a/fx.json'].map(async u=>(await fetch(u)).json()));Object.assign(R.A.spr,bs);await fxPut('shared',3);
 flat=R.D.objs.filter(o=>o[6]&2);st=R.D.objs.filter(o=>!(o[6]&2)).sort((a,b)=>a[2]-b[2])};
R.free=(x,y)=>{if(R.room){const f=R.room.f,a=(x-f[0])/f[2],b=(y-f[1])/f[3];return a*a+b*b<1}const i=x/16|0,j=y/16|0;return i>=0&&j>=0&&i<R.col.w&&j<R.col.h&&!col[j*R.col.w+i]};
R.size=()=>{R.dpr=Math.min(devicePixelRatio||1,touch?1.75*R.q:2);const W=innerWidth,H=innerHeight,E=document.documentElement;R.rot=touch&&H>W;R.vw=R.rot?H:W;R.vh=R.rot?W:H;E.className=touch?'touch land'+(R.rot?' rot':''):'';if(touch){E.style.setProperty('--vw',R.vw/100+'px');E.style.setProperty('--vh',R.vh/100+'px');E.classList.toggle('short',R.vh<404)}if(self.UI&&UI.place)UI.place();for(const c of[cv,$('lb')]){c.width=R.vw*R.dpr;c.height=R.vh*R.dpr}};
R.pt=e=>R.rot?[e.clientY,R.vh-e.clientX]:[e.clientX,e.clientY];R.toWorld=(sx,sy)=>[R.ox+(sx-R.vw/2)/R.cam.z,R.oy+(sy-R.vh/2)/R.cam.z];R.toScreen=(x,y)=>[(x-R.ox)*R.cam.z+R.vw/2,(y-R.oy)*R.cam.z+R.vh/2];
R.draw=(T,actors,under,over)=>{const z=R.cam.z,s=R.shake;R.shake=Math.max(0,s-.6);R.ox=R.cam.x+(s?(Math.random()-.5)*s*2:0);R.oy=R.cam.y+(s?(Math.random()-.5)*s*2:0);const sw=R.vw/z,sh=R.vh/z,x0=R.ox-sw/2,x1=R.ox+sw/2,y0=R.oy-sh/2,y1=R.oy+sh/2;R.box=[x0,y0,x1,y1];
 gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);n=0;if(R.room){const q=R.room;gl.clearColor(.07,.06,.13,1);gl.clear(gl.COLOR_BUFFER_BIT);raw(q.x,q.y,q.w,q.h,0,0,1,1,5,1,1,1,1,0);under();for(const a of actors)a.draw()}else{gl.useProgram(G.p);gl.bindVertexArray(vaoG);['m0','m1','m2','m3','nz','g'].forEach((k,i)=>gl.uniform1i(G.u[k],i));gl.uniform1i(G.u.m4,10);gl.uniform2f(G.u.c,R.ox,R.oy);gl.uniform2f(G.u.s,sw,sh);gl.uniform1f(G.u.t,T);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 const vis=o=>{const q=R.D.spr[o[0]],w=o[3]*q[3]/q[4]/2;return o[1]+w>x0&&o[1]-w<x1&&o[2]>y0&&o[2]-o[3]<y1};for(const o of flat)if(vis(o))thing(o);
 let a=0,b=st.length;while(a<b){const m=a+b>>1;st[m][2]<y0?a=m+1:b=m}const list=[];for(let i=a;i<st.length;i++){const o=st[i];if(o[2]>y1+1000)break;if(vis(o))list.push(o)}
 under();for(const o of list)if(o[7])raw(o[1]-o[7]/2+o[7]*.06,o[2]-o[7]*.17,o[7],o[7]*.3,0,0,1,1,9,1,0,0,0,0);
 // whatever stands in front of the hero turns see-through
 const H=R.hero;if(H)for(const o of list){const q=R.D.spr[o[0]],w=o[3]*q[3]/q[4]*.42,tp=o[2]+(o[8]||0)-o[3],hid=o[2]>H.y&&Math.abs(o[1]-H.x)<w+20&&tp<H.y-34&&o[3]>70;const v=o[9]??1,g=hid?.34:1;if(v!=g)o[9]=Math.abs(v-g)<.04?g:v+(g-v)*.16}
 let j=0;for(const o of list){while(j<actors.length&&actors[j].y<o[2])actors[j++].draw();thing(o,o[9]==null?1:o[9])}while(j<actors.length)actors[j++].draw()}
 over();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(S2.p);gl.bindVertexArray(vaoS);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,n*N);['t0','t1','t2','t3','t4','t5','t6','t7'].forEach((k,i)=>gl.uniform1i(S2.u[k],[6,7,8,11,12,13,14,15][i]));gl.uniform2f(S2.u.o,R.ox,R.oy);gl.uniform2f(S2.u.s,sw,sh);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)};
// Walking routes: A* on 64 px cells, then straightened
const body=(x,y)=>R.free(x-10,y)&&R.free(x+10,y)&&R.free(x,y-8)&&R.free(x,y+8);let gw,gh,gr,ed;R.path=(ax,ay,bx,by)=>{if(R.room)return[[ax,ay],[bx,by]];const C=64;if(!gr){gw=Math.ceil(WW/C);gh=Math.ceil(WH/C);gr=new Uint8Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let k=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=x*4+i,Y=y*4+j;if(X>=R.col.w||Y>=R.col.h||col[Y*R.col.w+X])k++}gr[y*gw+x]=k>2||!body((x+.5)*C,(y+.5)*C)?1:0}ed=new Uint8Array(gw*gh*8)}
 // can the hero really walk from one square's middle to the next? (thin fences between squares) remembered after the first look
 const open=(x,y,dx,dy)=>{let n=(dy+1)*3+dx+1;if(n>4)n--;const q=(y*gw+x)*8+n;if(ed[q])return ed[q]==1;let ok=true;for(let t=1;t<10&&ok;t++)ok=body((x+.5+dx*t/10)*C,(y+.5+dy*t/10)*C);ed[q]=ok?1:2;return ok};
 const near=(x,y)=>{const i=x/C|0,j=y/C|0;for(let r=0;r<9;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!=r)continue;const X=i+dx,Y=j+dy;if(X>=0&&Y>=0&&X<gw&&Y<gh&&!gr[Y*gw+X])return Y*gw+X}return-1};
 const s=near(ax,ay),e=near(bx,by);if(s<0||e<0)return null;const ex=e%gw,ey=e/gw|0,g=new Float32Array(gw*gh).fill(1e9),from=new Int32Array(gw*gh).fill(-1),hp=[[0,s]];g[s]=0;const H=i=>{const x=Math.abs(i%gw-ex),y=Math.abs((i/gw|0)-ey);return Math.max(x,y)+.414*Math.min(x,y)};
 const push=v=>{let i=hp.push(v)-1;while(i){const p=i-1>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}},pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[i][0]<=hp[c][0])break;[hp[c],hp[i]]=[hp[i],hp[c]];i=c}}return t};
 let ok=false;while(hp.length){const[f,i]=pop();if(i==e){ok=true;break}if(f>g[i]+H(i)*1.02+.01)continue;const x=i%gw,y=i/gw|0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=gw||Y>=gh)continue;const k=Y*gw+X;if(gr[k]||(dx&&dy&&(gr[y*gw+X]||gr[Y*gw+x]))||!open(x,y,dx,dy))continue;const c=g[i]+(dx&&dy?1.414:1);if(c<g[k]){g[k]=c;from[k]=i;push([c+H(k)*1.02,k])}}}
 if(!ok)return null;const p=[];for(let i=e;i>=0;i=from[i])p.push([(i%gw+.5)*C,((i/gw|0)+.5)*C]);p.reverse();p.push(R.free(bx,by)?[bx,by]:p[p.length-1]);
 const out=[[ax,ay]];let i=0;if(p.length>1&&!R.los(out[0],p[1]))out.push(p[0]);while(i<p.length-1){let j=Math.min(p.length-1,i+26);while(j>i+1&&!R.los(out[out.length-1],p[j]))j--;out.push(p[j]);i=j}return out};
R.los=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.ceil(d/14),nx=-(b[1]-a[1])/d*18,ny=(b[0]-a[0])/d*18;for(let i=1;i<=k;i++){const x=a[0]+(b[0]-a[0])*i/k,y=a[1]+(b[1]-a[1])*i/k;if(!R.free(x,y)||(i<k&&(!R.free(x+nx,y+ny)||!R.free(x-nx,y-ny))))return false}return true};
return R})();
