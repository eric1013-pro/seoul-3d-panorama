/* ---------- rain and snow in the air, drawn over the finished picture and hidden by what stands in front ---------- */
SH.rnVS=`#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uCam,uFw;uniform vec4 uWx;uniform vec4 uRn;/* time, pixel size, box, aspect */out vec2 vQ;out float vA;flat out float vS;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float id=float(gl_InstanceID),s=step(.5,fract(id*.5));bool snow=h(id*.731)<uWx.y/max(uWx.x+uWx.y,1e-3);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);float dp=h(id*3.17),B=mix(1.3,uRn.z,dp*dp);vec3 box=vec3(B*1.5,B*1.1,B*1.5);
 vec3 v=snow?vec3(.05,-.075,.03)*(1.2+B*.25):vec3(.22,-2.6,.10)*(1.+B*.35),r=vec3(h(id*1.31),h(id*2.77),h(id*4.93))*box+v*uRn.x*(.85+.3*h(id*5.3));if(snow)r.xz+=vec2(sin(uRn.x*1.1+id),cos(uRn.x*.9+id*1.7))*.035*B;
 vec3 o=uCam+uFw*B*.62;vec3 p=mod(r-o,box)-box*.5+o;float d=length(p-uCam);vS=snow?1.:0.;vQ=q*2.-1.;vec4 a=uVP*vec4(p,1.);
 if(snow){float sz=max(min(.0024*B*(.7+.8*h(id*8.1)),d*.0042),d*uRn.y*1.25);a.xy+=(q*2.-1.)*sz*vec2(1./uRn.w,1.)*3.48;vA=min(uWx.y,1.)*.80*smoothstep(.25,1.4,d);}
 else{vec4 b=uVP*vec4(p-normalize(v)*(.050+.022*B),1.);vec2 e=normalize((b.xy/b.w-a.xy/a.w)*vec2(uRn.w,1.)+1e-6),n=vec2(-e.y/uRn.w,e.x);a=q.y>.5?b:a;a.xy+=n*(q.x*2.-1.)*uRn.y*a.w*1.5;vA=min(uWx.x,1.)*(.10+.22*h(id*6.7))*smoothstep(.15,.7,d);}
 gl_Position=a;if(a.w<.1||h(id*9.9)>max(uWx.x,uWx.y))gl_Position=vec4(2,2,2,1);}`;
SH.rnFS=`#version 300 es
precision highp float;in vec2 vQ;in float vA;flat in float vS;uniform sampler2D uDp;uniform vec2 uInv;uniform vec3 uRc;out vec4 o;void main(){if(textureLod(uDp,gl_FragCoord.xy*uInv,0.).r<gl_FragCoord.z)discard;float a=vS>.5?exp(-dot(vQ,vQ)*2.6)*step(dot(vQ,vQ),1.):(1.-vQ.x*vQ.x)*(1.-abs(vQ.y)*.6);a*=vA;o=vec4(uRc*a,a*(vS>.5?1.:.55));}`;
