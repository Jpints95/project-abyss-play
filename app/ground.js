// The ground shader: blends the area textures, roads, coast and moving water.
self.GLSL=`#version 300 es
in vec2 q;out vec2 p;uniform vec2 c,s;void main(){p=c+(q-.5)*s*vec2(1,-1);gl_Position=vec4(q*2.-1.,0,1);}
//---
#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 p;out vec4 o;uniform sampler2D m0,m1,m2,m3,m4,nz;uniform sampler2DArray g;uniform float t;
vec3 T(float i,vec2 u){vec2 v=u/512.;float n=texture(nz,u/5200.).r;vec3 a=texture(g,vec3(v,i)).rgb,b=texture(g,vec3(v*.93+vec2(.37,.61),i)).rgb;return mix(a,b,smoothstep(.42,.58,n));}
vec3 P(float i,vec2 u){return texture(g,vec3(u/512.,i)).rgb;}
void main(){vec2 u=p/vec2(36000,27008);
float n=texture(nz,p/700.).g*.6+texture(nz,p/190.).b*.4-.5;float big=texture(nz,p/9000.).r-.5;
vec3 a=texture(m0,u).rgb,b=texture(m1,u).rgb,c=texture(m2,u).rgb,d=texture(m3,u).rgb;
vec3 k=T(0.,p);vec2 far=texture(m4,u).rg;
#define A(w,i) {float e=smoothstep(.40,.60,(w)+n*.34);if(e>.002)k=mix(k,T(i,p),e);}
A(a.r,1.)A(a.g,2.)A(a.b,3.)A(b.g,5.)A(b.b,6.)A(c.r,7.)
{float e=smoothstep(.45,.55,b.r+n*.3);if(e>.002)k=mix(k,P(4.,p),e);}
A(c.g,8.)
{float w=c.b+n*.05,e=smoothstep(.46,.54,w);k*=1.-.22*smoothstep(.3,.5,w)*(1.-e);if(e>.002)k=mix(k,P(9.,p),e);}
{float w=d.g+n*.30,e=smoothstep(.40,.52,w);k*=1.-.20*smoothstep(.22,.42,w)*(1.-e);if(e>.002)k=mix(k,T(11.,p),e);}
{float w=d.r+n*.06,e=smoothstep(.47,.53,w);if(e>.002)k=mix(k,P(10.,p*1.35),e);}
k*=1.+big*.22;
float w=d.b+n*.10;if(w>.3){float tt=t*.05;vec3 q=mix(P(12.,p*.8+vec2(sin(p.y*.012+t)*7.,tt*300.)),P(12.,p*.62+vec2(-tt*420.,cos(p.x*.01+t*.8)*8.)),.5);
q=mix(q*1.07,q*vec3(.62,.78,.92),smoothstep(.6,1.,d.b));q*=mix(vec3(1.18,1.1,1.02),vec3(.50,.60,.76),smoothstep(.03,.8,far.r*(1.+n*.3)))*mix(.90,1.,smoothstep(.02,.07,far.r));
k=mix(k,k*vec3(.66,.6,.62),smoothstep(.36,.47,w));k=mix(k,q,smoothstep(.475,.5,w));
float f=.545+.018*sin(t*1.3+n*22.);k=mix(k,vec3(.93,.98,1.),.8*smoothstep(.02,.008,abs(w-f)));k=mix(k,vec3(.14,.10,.17),.55*smoothstep(.012,.003,abs(w-.482)));}
o=vec4(k,1);}`;
