/* 두 홈페이지 공용: 공사 전후 비교. 손으로 밀거나, 가만히 두면 천천히 오간다 */
(function(){
"use strict";
var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
document.querySelectorAll(".ba .cmp").forEach(function(c){
 var r=document.createElement("input");r.type="range";r.min=0;r.max=100;r.value=50;r.setAttribute("aria-label","공사 전후 비교. 왼쪽으로 밀수록 공사 후 모습이 넓게 보입니다");c.appendChild(r);
 var k=document.createElement("i");c.appendChild(k);c.classList.add("on");
 function hold(){if(c.classList.contains("auto")){var x=parseFloat(getComputedStyle(c).getPropertyValue("--x"))||50;c.classList.remove("auto");r.value=x;}}
 r.addEventListener("pointerdown",hold);r.addEventListener("focus",function(){if(r.matches(":focus-visible"))hold();});
 r.addEventListener("input",function(){hold();c.style.setProperty("--x",r.value+"%");});
 if(!calm){c.classList.add("auto");new IntersectionObserver(function(e){c.classList.toggle("off",!e[0].isIntersecting);},{threshold:.15}).observe(c);}
});
})();
/* 영선종합설비: 맑은 물 아래 타일 바닥(#pool), 떨어지는 물방울을 잠그는 수도꼭지(#tap), 집 안 물길. 외부 라이브러리 없음 */
(function(){
"use strict";
var root=document.documentElement,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
var LIB="precision highp float;uniform vec2 R;uniform float T;uniform sampler2D X;"
+"float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}"
+"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}"
/* 물결을 지나며 모인 햇빛 */
+"float cau(vec2 p){p+=vec2(n(p*1.4+T*.3),n(p*1.4-T*.26+9.))*.95;float a=abs(n(p*2.2+vec2(T*.26,0.))-.5),b=abs(n(p*2.5-vec2(T*.2,T*.13)+5.)-.5);float c=clamp(1.-min(a,b)*6.5,0.,1.);return c*c*c*c*(.25+1.1*n(p*1.1-T*.1));}"
/* 욕실 타일 */
+"vec3 tile(vec2 p,float px){vec2 i=floor(p),f=abs(fract(p)-.5);float e=max(f.x,f.y);float v=h(i+3.);vec3 c=mix(vec3(.72,.835,.815),vec3(.8,.89,.87),v);c+=(n(p*7.+i*3.)-.5)*.025;"
+"float g=smoothstep(.482-px,.482+px,e);c+=smoothstep(.44,.475,e)*(1.-g)*.05;return mix(c,vec3(.575,.7,.68),g*.75);}"
+"vec3 copper(float s,float hot){vec3 c=mix(vec3(.25,.1,.05),vec3(.74,.39,.21),smoothstep(-1.,.25,s));c=mix(c,vec3(1.,.78,.58),smoothstep(.45,.93,s));return c+hot;}";

/* 첫 화면: 물 아래 새겨진 글자와 구리관 */
var POOL=LIB+"uniform vec3 P[6];uniform vec2 E;"
+"float rip(float d,float a){float r=a*.42;return step(0.,a)*sin((d-r)*62.)*exp(-pow((d-r)*10.,2.))*exp(-a*1.15);}"
+"float H(vec2 p){float w=(n(p*2.6+vec2(T*.34,T*.1))+.55*n(p*4.7-vec2(T*.3,-T*.22)))*.03;float as=R.x/R.y;"
+"for(int k=0;k<3;k++){float t=T*.23+float(k)*.345,i=floor(t);vec2 c=vec2((h(vec2(i,float(k)+3.))-.5)*as*.9,(h(vec2(float(k),i))-.5)*.8);w+=rip(length(p-c),fract(t)*4.3)*.0075;}"
+"for(int k=0;k<6;k++)w+=rip(length(p-P[k].xy),P[k].z)*.0085;return w;}"
+"void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;float as=R.x/R.y,e=.004;float h0=H(u);vec2 g=vec2(H(u+vec2(e,0.))-h0,H(u+vec2(0.,e))-h0)/e;"
+"vec2 q=u-g*.05;float px=7.5/R.y;vec3 c=tile(q*7.5+vec2(.2,.35),px);"
/* 구리관: 왼쪽 아래에서 올라와 오른쪽으로 꺾인다 */
+"float w=.0165,r=.075;vec2 s0=q-vec2(.012,-.026)-E;vec2 vs=vec2(-s0.x,s0.y)+r;float ds=abs(length(max(vs,0.))+min(max(vs.x,vs.y),0.)-r);"
+"float ca=cau(q*3.4);c*=1.-.42*smoothstep(w*2.4,w*.4,ds);c*=.93+.34*ca*(1.-.6*smoothstep(w*2.4,w*.4,ds));c+=vec3(.03,.035,.02)*ca;"
+"vec2 v=vec2(E.x-q.x,q.y-E.y)+r;vec2 mv=max(v,0.);float sd=length(mv)+min(max(v.x,v.y),0.)-r;vec2 dir=v.x>0.&&v.y>0.?normalize(mv):(v.x>v.y?vec2(1.,0.):vec2(0.,1.));dir.x=-dir.x;"
+"float ax=q.x-E.x-r,ay=E.y-r-q.y;float fit=max(step(0.,ax)*step(ax,.042)*step(-.1,q.y-E.y),step(0.,ay)*step(ay,.042)*step(q.x-E.x,.1));float ring=max(step(.034,ax)*step(ax,.042),step(.034,ay)*step(ay,.042));float ww=w*(1.+.34*fit+.16*fit*ring);"
+"float k=sd/ww,cov=smoothstep(1.,1.-1.6/(ww*R.y),abs(k));float li=k*dot(dir,normalize(vec2(-.45,.8)))*1.05+.32*sqrt(max(0.,1.-k*k));vec3 cu=copper(li,ca*.16);cu=mix(cu,cu*vec3(1.05,1.22,1.02)+vec3(.05,.06,0.),fit);cu+=pow(max(0.,1.-abs(k-.35)*3.),3.)*.18;"
+"c=mix(c,cu,cov);"
/* 바닥에 새긴 글자. 물빛이 지나가면 금속처럼 반짝인다 */
+"vec2 m=vec2(q.x/as+.5,q.y+.5);float ds2=1.6/R.y;float tx=(texture2D(X,m).r*2.+texture2D(X,m+vec2(ds2/as,0.)).r+texture2D(X,m-vec2(ds2/as,0.)).r)*.25;float t1=texture2D(X,m+vec2(-.0016/as,.0022)).r;"
+"float band=pow(.5+.5*sin(q.y*4.2+q.x*3.1+T*.95+n(q*3.+T*.2)*2.4),7.);vec3 inkc=mix(vec3(.05,.15,.125),vec3(.68,.37,.18),band*.9);inkc+=vec3(1.,.72,.45)*(pow(band,3.)*.42+ca*.2);"
+"c=mix(c,vec3(1.),clamp(t1-tx,0.,1.)*.5);c=mix(c,inkc,smoothstep(.12,.88,tx));"
/* 물 표면에 비친 창빛 */
+"vec3 N=normalize(vec3(-g*1.5,1.));float sp=pow(max(dot(N,normalize(vec3(-.21,.32,1.))),0.),420.);float sky=smoothstep(-.2,1.2,u.y-u.x*.35+g.x*1.6+g.y*2.2);"
+"c=mix(c,vec3(.95,.99,.985),.05+.17*sky);c+=sp*.75;c+=max(g.y-g.x,0.)*.16;c=mix(c,vec3(1.),smoothstep(-.42,-.5,u.y));gl_FragColor=vec4(c,1.);}";

/* 마지막 화면: 물방울이 떨어지는 수도꼭지. 손잡이가 돌아 잠기면 물이 잔잔해지고 번호가 또렷해진다 */
var TAP=LIB+"uniform vec2 C;uniform float S;const float A=.46,W=1.55,DX=-.6;"
+"float rip(float d,float a){float r=a*1.5;return step(0.,a)*sin((d-r)*15.)*exp(-pow((d-r)*2.3,2.))*exp(-a*.62);}"
+"float cyc(){return mod(T,17.);}"
+"float Hw(vec2 f){float c=cyc(),w=(n(f*.8+vec2(T*.28,T*.1))+.5*n(f*1.5-vec2(T*.24,T*.12)))*.07;float d=length(f-vec2(DX,0.));for(int i=0;i<4;i++)w+=rip(d,c-1.3-2.15*float(i))*.034;return w;}"
+"float turn(){float c=cyc();return smoothstep(8.1,9.7,c)*(1.-smoothstep(15.6,16.8,c));}"
+"float sm(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}"
+"float cy(float r0,float y,float r,float hh){vec2 d=abs(vec2(r0,y))-vec2(r,hh);return min(max(d.x,d.y),0.)+length(max(d,0.));}"
+"float map(vec3 p){float b=max(length(p.yz)-.145,-p.x);b=sm(b,length(p)-.235,.08);b=min(b,cy(length(p.yz),p.x-.34,.185,.03)-.012);"
+"vec2 z=abs(p.yz);b=min(b,max(max(z.x*.866+z.y*.5,z.y)-.2,abs(p.x-.78)-.085)-.01);b=min(b,cy(length(p.yz),p.x-1.02,.17,.02)-.01);"
+"vec2 v=vec2(DX-p.x,p.y)+.27;float e=abs(length(max(v,0.))+min(max(v.x,v.y),0.)-.27);float s=length(vec2(e,p.z))-.118;s=max(max(s,p.x),-p.y-.44);b=sm(b,s,.09);b=min(b,max(cy(length(p.xz-vec2(DX,0.)),p.y+.43,.145,.045)-.012,.085-length(p.xz-vec2(DX,0.))));"
+"float st=length(p.xz);b=sm(b,cy(st,p.y-.36,.085,.3),.05);b=min(b,cy(st,p.y-.31,.15,.05)-.015);b=min(b,cy(st,p.y-.44,.11,.03)-.01);"
+"float t=turn()*1.5708+.5;vec3 q=p-vec3(0.,.7,0.);q.xz=mat2(cos(t),-sin(t),sin(t),cos(t))*q.xz;vec3 a=abs(q);if(a.z>a.x)a=a.zyx;float hd=length(vec3(max(a.x-.34,0.),a.y,a.z))-(.05+.02*smoothstep(.05,.34,a.x));hd=min(hd,length(vec3(a.x-.38,a.y,a.z))-.082);hd=sm(hd,cy(st,q.y,.115,.05)-.02,.05);hd=min(hd,length(q-vec3(0.,.05,0.))-.085);return min(b,hd);}"
+"vec3 env(vec3 r){float y=r.y;vec3 c=mix(vec3(.16,.2,.17),vec3(.66,.74,.7),smoothstep(-.9,-.1,y));c=mix(c,vec3(.13,.17,.14),smoothstep(-.12,.02,y)*(1.-smoothstep(.1,.32,y)));c=mix(c,vec3(.9,.94,.92),smoothstep(.2,.5,y));float win=smoothstep(.52,.57,y)*smoothstep(.95,.9,y)*smoothstep(-.62,-.56,r.x)*smoothstep(.3,.24,r.x);win*=1.-.7*smoothstep(.035,.02,abs(r.x+.16));return c+win*1.5;}"
+"void main(){vec2 u=(gl_FragCoord.xy-C)/S;float ca=cos(A),sa=sin(A),c=cyc();vec2 f=vec2(u.x,(u.y+W*ca)/sa);"
+"float e=.02,h0=Hw(f);vec2 g=vec2(Hw(f+vec2(e,0.))-h0,Hw(f+vec2(0.,e))-h0)/e;float quiet=smoothstep(8.5,11.5,c)*(1.-smoothstep(16.,17.,c));vec2 q=f-g*.34;"
+"vec3 col=tile(q*1.45+.3,2.4/S);float k=cau(q*.8);float sh=smoothstep(.34,.08,abs(q.y+.42))*smoothstep(-.95,-.5,q.x);sh=max(sh,smoothstep(.55,.2,length(q-vec2(.05,-.5))));sh*=.5;"
+"col*=.93+.32*k*(1.-sh);col*=1.-.4*sh;"
+"vec2 o=(q-f)*vec2(1.,sa)*S;vec2 m=(gl_FragCoord.xy+o*.9)/R;float tx=texture2D(X,m).r;"
+"float sweep=exp(-pow((m.x+m.y*.12-(c-10.2)*.36)*7.,2.))*step(9.5,c);float band=max(pow(.5+.5*sin(m.x*9.-T*1.1),9.)*.75,sweep);vec3 inkc=mix(vec3(.05,.15,.125),vec3(.7,.38,.18),band);inkc+=vec3(1.,.75,.48)*(sweep*.35+k*.12);col=mix(col,inkc,smoothstep(.1,.9,tx));"
+"vec3 N=normalize(vec3(-g.x*1.3,1.,g.y*1.3));vec3 rd=vec3(0.,-sa,-ca);vec3 rf=reflect(rd,N);float sp=pow(max(dot(rf,normalize(vec3(-.25,.75,-.95))),0.),260.);col=mix(col,vec3(.95,.985,.98),.1+.1*smoothstep(.3,.7,rf.y));col+=sp*.8+max(-g.y-g.x*.4,0.)*.24;"
/* 떨어지는 물방울 */
+"float td=mod(c-1.3+1.45,2.15);float on=step(c,8.1)*step(c,7.8);float gy,sz;if(td<1.03){sz=.02+.045*smoothstep(0.,1.,td);gy=-.47-sz*.8;}else{float x=td-1.03;gy=-.54-x*x*5.73;sz=.06*step(x,.42);}"
+"vec2 dp=u-vec2(DX,gy*ca);dp.y*=dp.y>0.?.72:1.;float dd=length(dp);float dc=smoothstep(sz,sz-.014,dd)*on*step(.012,sz);col=mix(col,vec3(.62,.78,.77)+.45*smoothstep(.03,0.,length(dp-vec2(-.018,.018)))+vec3(.25)*smoothstep(.02,.055,dd),dc);"
+"if(u.x>-.95&&u.y>-.75&&u.y<1.05){vec3 ro=vec3(1.,0.,0.)*u.x+vec3(0.,ca,-sa)*u.y-rd*3.;float t=1.6,d=1.,md=9.,mt=0.;for(int i=0;i<64;i++){d=map(ro+rd*t);if(d<md){md=d;mt=t;}if(d<.0009||t>4.6)break;t+=d*.92;}float px=.9/S;"
+"if(md<px){float cov=d<.0012?1.:1.-md/px;vec3 p=ro+rd*mt;vec2 z=vec2(.0018,0.);vec3 M=normalize(vec3(map(p+z.xyy)-map(p-z.xyy),map(p+z.yxy)-map(p-z.yxy),map(p+z.yyx)-map(p-z.yyx)));vec3 r=reflect(rd,M);float fr=pow(1.-max(dot(M,-rd),0.),4.);"
+"vec3 br=mix(vec3(.93,.64,.36),vec3(1.,.93,.82),fr);vec3 mc=env(r)*br;float ao=clamp(map(p+M*.09)/.09,0.,1.);mc*=.45+.55*ao;mc+=k*.1*step(M.y,-.1);col=mix(col,mc,cov);}}"
+"float ed=gl_FragCoord.y/S;gl_FragColor=vec4(mix(col,vec3(1.),smoothstep(.55,0.,(R.y-gl_FragCoord.y)/S)),1.);}";

function scene(id,fs,cap,names){
 var cv=document.getElementById(id);if(!cv)return null;
 var gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});if(!gl)return null;
 var pr=gl.createProgram();
 for(var k=0;k<2;k++){var sh=gl.createShader(k?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(sh,k?fs:VS);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.warn(id,gl.getShaderInfoLog(sh));return null;}gl.attachShader(pr,sh);}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 var a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 var U={};names.concat("R","T","X").forEach(function(x){U[x]=gl.getUniformLocation(pr,x);});
 var o={cv:cv,gl:gl,U:U,on:false,t:0,scale:1,slow:0};
 o.size=function(){var q=Math.min(devicePixelRatio||1,cap)*o.scale,w=Math.round(cv.clientWidth*q),hh=Math.round(cv.clientHeight*q);
  if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh;if(o.resized)o.resized(q);}};
 cv.addEventListener("webglcontextlost",function(e){e.preventDefault();o.dead=true;cv.parentNode.classList.remove("live");});
 new IntersectionObserver(function(e){o.on=e[0].isIntersecting;},{rootMargin:"80px"}).observe(cv);
 return o;}

/* 화면의 글자를 한 자씩 제자리에 그려 물속 그림으로 옮긴다(세로쓰기 포함) */
function ink(s,box,word){
 var gl=s.gl,tx=gl.createTexture(),c2=document.createElement("canvas");
 gl.bindTexture(gl.TEXTURE_2D,tx);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]);});
 gl.uniform1i(s.U.X,0);
 return function(q){
  c2.width=s.cv.width;c2.height=s.cv.height;var x=c2.getContext("2d"),b=box.getBoundingClientRect(),cs=getComputedStyle(word),vert=cs.writingMode.indexOf("vertical")===0;
  x.fillStyle="#000";x.fillRect(0,0,c2.width,c2.height);x.fillStyle="#f00";x.textAlign="center";x.textBaseline="alphabetic";
  var mt,up,w=document.createTreeWalker(word,NodeFilter.SHOW_TEXT),t,r=document.createRange();
  while((t=w.nextNode())){x.font=cs.fontWeight+" "+parseFloat(getComputedStyle(t.parentNode).fontSize)*q+"px "+cs.fontFamily;mt=x.measureText(vert?"고":"0");up=(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2;for(var i=0;i<t.data.length;i++){if(!t.data[i].trim())continue;r.setStart(t,i);r.setEnd(t,i+1);var k=r.getBoundingClientRect(),ls=parseFloat(cs.letterSpacing)||0;
   x.fillText(t.data[i],(k.left+(k.width-(vert?0:ls))/2-b.left)*q,(k.top+(k.height-(vert?ls:0))/2-b.top)*q+up);}}
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c2);};}

/* 머리줄 릴레이: 상호에서 출발한 물빛이 메뉴를 지나 전화번호까지 간다 */
function relay(){
 var top=document.querySelector(".top"),el=top.querySelectorAll(".logo,.logo span,.nav a,.menu summary,.call"),end=0;
 function lay(){el.forEach(function(x){var b=x.getBoundingClientRect();if(b.width){x.style.setProperty("--l",Math.round(b.left)+"px");end=Math.max(end,b.right);}});top.style.setProperty("--end",Math.round(end)+"px");}
 lay();addEventListener("resize",function(){end=0;lay();});top.classList.add("relay");}

/* 집 안 물길: 계량기에서 들어온 물이 방마다 차례로 닿는다 */
function house(){
 var cut=document.querySelector(".cut");if(!cut)return;
 var way={"계량기":[],"보일러실":[0],"방":[0,4],"부엌":[0,1],"욕실":[0,1,2],"마당":[0,1,2,3],"바닥 속":[1,2]},names=Object.keys(way).slice(0,6),sp={},fl=cut.querySelectorAll(".flow path"),i=0,held=0;
 cut.querySelectorAll(".spot").forEach(function(g){sp[g.dataset.room]=g;g.addEventListener("pointerenter",function(){held=1;lit(g.dataset.room);});g.addEventListener("pointerleave",function(){held=0;});});
 function lit(r){for(var k in sp)sp[k].classList.toggle("lit",k===r);fl.forEach(function(p,j){p.classList.toggle("lit",way[r].indexOf(j)>=0);});}
 if(calm)return;cut.classList.add("auto");var seen=false;new IntersectionObserver(function(e){seen=e[0].isIntersecting;}).observe(cut);
 lit(names[0]);setInterval(function(){if(seen&&!held&&!root.classList.contains("paused"))lit(names[++i%6]);},2400);}

function begin(){
 relay();house();
 var list=[],s=scene("pool",POOL,1.5,["P[0]","E"]),z=scene("tap",TAP,1.5,["C","S"]);
 if(s){
  var box=s.cv.parentNode,by=box.querySelector(".by"),draw=ink(s,box,box.querySelector("h1")),pts=[],pi=0,last=-9,lx=0,ly=0;for(var i=0;i<6;i++)pts.push([0,0,-1]);
  s.resized=function(q){draw(q);var b=box.getBoundingClientRect(),r=by.getBoundingClientRect(),m=b.width<821;s.E=[(r.left-b.left-(m?34:62)-b.width/2)/b.height,(b.height/2-(r.top-b.top)+(m?-38:56))/b.height];};
  s.t=calm?6:2;
  box.addEventListener("pointermove",function(e){var b=box.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/b.height,y=(b.height/2-e.clientY+b.top)/b.height;if(s.t-last<.16||Math.hypot(x-lx,y-ly)<.05)return;last=s.t;lx=x;ly=y;pts[pi++%6]=[x,y,s.t];},{passive:true});
  s.draw=function(){s.gl.uniform2f(s.U.E,s.E[0],s.E[1]);s.gl.uniform3fv(s.U["P[0]"],[].concat.apply([],pts.map(function(p){return[p[0],p[1],p[2]<0||s.t-p[2]>4?-1:s.t-p[2]];})));};
  box.classList.add("live");list.push(s);}
 if(z){
  var zb=z.cv.parentNode,zn=zb.querySelector(".num"),zd=ink(z,zb,zn);z.t=calm?12.6:0;
  z.resized=function(q){zd(q);var b=zb.getBoundingClientRect(),r=zn.getBoundingClientRect(),m=b.width<821,S=m?Math.min(96,b.width*.235):Math.min(172,b.width*.122),hit=m?r.top-b.top-26:r.top-b.top+r.height*.5;
   z.S=S*q;z.C=[b.width*(m?.62:.83)*q,z.cv.height-(hit-1.55*Math.cos(.46)*S)*q];};
  z.draw=function(){z.gl.uniform2f(z.U.C,z.C[0],z.C[1]);z.gl.uniform1f(z.U.S,z.S);};
  zb.classList.add("live");list.push(z);}
 var prev=0;
 function paint(o){o.size();o.gl.viewport(0,0,o.cv.width,o.cv.height);o.draw();o.gl.uniform2f(o.U.R,o.cv.width,o.cv.height);o.gl.uniform1f(o.U.T,o.t);o.gl.drawArrays(o.gl.TRIANGLES,0,3);}
 if(calm){list.forEach(function(o){paint(o);addEventListener("resize",function(){paint(o);});});return;}
 (function loop(now){requestAnimationFrame(loop);var dt=Math.min(.05,(now-prev)/1000||0),raw=now-prev;prev=now;if(root.classList.contains("paused"))return;
  list.forEach(function(o){if(!o.on||o.dead)return;o.t+=dt;paint(o);
   if(raw>34&&raw<400){if(++o.slow>40&&o.scale>.6){o.scale*=.75;o.slow=0;}}else if(o.slow>0)o.slow-=.5;});
 })(0);}
(document.fonts&&document.fonts.load?document.fonts.load('500 100px "Yeong Serif"',"속초설비010"):Promise.resolve()).then(begin,begin);
})();
