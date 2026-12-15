// Illustrated landscape behind the spending report. The peaks are scenery,
// not a chart. The graph on the left uses only recorded daily totals.
function summits(){
 const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 let seed=4139;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
 const trees=(x,y,n,scale,dir=1)=>times(n,i=>`<use href="#vp-pine" transform="translate(${x+i*dir*7} ${y+i*.78}) scale(${scale*(.27+rand(74)/100)})"/>`);
 const snow=times(3,i=>`<use href="#vp-range" transform="translate(${[692,1180,925][i]} ${[246,258,273][i]}) scale(${[.79,.77,1][i]})"/>`);
 const stars=times(64,i=>`<circle cx="${rand(1400)}" cy="${rand(120)}" r="${.45+rand(11)/10}" opacity=".${rand(6)+3}"/>`);
 const wave=times(105,i=>`M${rand(1400)} ${273+rand(107)}h${rand(42)+2}`);
 const reflection=times(31,i=>`M${718+rand(65)} ${277+i*4}h${10+rand(66)}`);
 return `<svg class="vp-art" viewBox="0 0 1400 392" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="vp-sky" x2="0" y2="1"><stop stop-color="#232471"/><stop offset=".28" stop-color="#9066da"/><stop offset=".5" stop-color="#ff99ad"/><stop offset=".74" stop-color="#ffe4ae"/><stop offset="1" stop-color="#faba9f"/></linearGradient>
 <radialGradient id="vp-halo"><stop stop-color="#fff7c4"/><stop offset=".41" stop-color="#ffb39b" stop-opacity=".85"/><stop offset="1" stop-color="#ff9e90" stop-opacity="0"/></radialGradient>
 <linearGradient id="vp-lake" x2="0" y2="1"><stop stop-color="#ffc5b0"/><stop offset=".17" stop-color="#c59fd6"/><stop offset=".58" stop-color="#666bc3"/><stop offset="1" stop-color="#1b367e"/></linearGradient>
 <linearGradient id="vp-ridge" x2=".3" y2="1"><stop stop-color="#4b3489"/><stop offset="1" stop-color="#a288d9"/></linearGradient>
 <linearGradient id="vp-snow" x2=".2" y2="1"><stop stop-color="#fffad5"/><stop offset=".6" stop-color="#ffa69d"/><stop offset="1" stop-color="#eb91c7"/></linearGradient>
 <linearGradient id="vp-silk"><stop stop-color="#ffdb93"/><stop offset=".4" stop-color="#ff7072"/><stop offset="1" stop-color="#842556"/></linearGradient>
 <g id="vp-range">
 <path d="M-272 9L-147-81-116-77-52-140-44-140-10-185 0-189 12-181 30-145 63-115 73-119 137-50 160-58 226 10Z" fill="url(#vp-ridge)"/>
 <path d="M-272 9L-147-81-116-77-52-140-44-140-10-185 0-189-19-118-59-66-73-57-93-21-150 0Z" fill="url(#vp-snow)"/>
 <path d="M0-189L8-147 36-115 8-124 28-78 19-81 53-30-9-88-25-57-17-118-36-91-23-141Z" fill="#b0a3f1"/>
 <path d="M0-189L12-181 30-145 63-115 39-123 16-144 22-131 2-156-8-160-21-135Z" fill="#fae5ff"/>
 <path d="M-140-42L-78-96-52-140-80-110-91-110-121-74-157-80-199-37-157-60-170-43-111-77Z" fill="#fff1cf"/>
 <path d="M-133 8L-45-86-61-51-30-79-10-48-61 8ZM5-100L51-70 46-85 112-21 88-31 131 9H70Z" fill="#6552a6"/>
 <path d="M-104-10L-74-69-53-85-75-55-68-57ZM-29-95L-17-117-13-101-18-101-21-84ZM69-115L53-83 111-29 84-71 95-64Z" fill="#fac5ec"/>
 </g>
 <path id="vp-pine" d="M0 0v-16h-19l12-24-8 2 10-21h-6L0-89l10 30H5l9 21-7-2 12 24H2V0Z"/>
 <g id="vp-balloon">
  <path d="M-9 23l5 11h8l5-11M0 27v8" stroke="#401e54" fill="none" stroke-width="1.6"/>
  <path d="M-6 33H6L4 40H-4Z" fill="#4c255a"/>
  <path d="M-8 26C-46-7-25-34 0-34S46-7 8 26Z" fill="url(#vp-silk)"/>
  <path d="M-6 26C-31-16-11-34 0-34Q-16-21-3 26ZM5 26C20-7 13-30 0-34Q28-28 8 17Z" fill="#ffe0ad"/>
  <path d="M-9 24H9L6 28H-6Z" fill="#712450"/>
 </g>
 </defs>
 <rect width="1400" height="281" fill="url(#vp-sky)"/>
 <circle cx="774" cy="161" r="224" fill="url(#vp-halo)"/>
 <g fill="#fffbe4" class="vp-spark">${stars}</g>
 <circle cx="774" cy="161" r="66" fill="#fff6d2" opacity=".17"/><circle cx="774" cy="161" r="49" fill="#fff7d1"/>
 <g class="vp-cloud" fill="#ffd4d7" opacity=".44"><path d="M519 110l246-19 80 3-206 13ZM955 106l197-19 149 7-141 1ZM660 164l152-10-117 14ZM920 53l194-26-102 20Z"/></g>
 <path d="M0 171l322-74 122 115 88-72 151 61 88-31 88 47 192-116 68 49 184-74 97 62v137H0" fill="#b875b0" opacity=".71"/>
 ${snow}
 <path d="M0 103L237 158 368 133 560 213 679 210 732 247 794 215 860 203 935 218 1038 160 1084 181 1144 168 1212 193 1400 143V286H0" fill="#544296"/>
 <path d="M768 264L912 224 988 228 1083 198 1140 219 1350 134 1400 145V286H0V181L407 150 621 219Z" fill="#443583"/>
 <path d="M394 187Q616 189 790 274H0V180ZM850 279L1162 231 1291 170 1400 195V285Z" fill="#302963"/>
 <g fill="#ffd58e">${times(42,i=>`<path d="M${920+rand(248)} ${262+rand(9)}h${1+rand(4)}" stroke="#ffe9af" stroke-width="1.8"/>`)}</g>
 <rect y="273" width="1400" height="119" fill="url(#vp-lake)"/>
 <path d="M878 274L1224 274 941 360 967 306Z" fill="#403f9b" opacity=".29"/>
 <g class="vp-ripple" stroke-linecap="round"><path d="${wave}" stroke="#d2e8ff" opacity=".48"/><path d="${reflection}" stroke="#ffeba9" stroke-width="2" opacity=".85"/></g>
 <g fill="#1f225a"><path d="M1033 304L1201 267 1400 249V292Z"/>${trees(1407,258,45,.78,-1)}</g>
 <g fill="#111942"><path d="M912 393L1110 346 1211 320 1400 291V393Z"/>${trees(1398,308,24,1.5,-1)}${trees(1261,342,19,.68,-1)}
 <path d="M0 225L490 293 612 314 748 365 841 392H0Z"/>${trees(448,300,23,1.2)}${trees(615,330,14,.62)}</g>
 <g class="vp-float"><use href="#vp-balloon" transform="translate(1140 95) scale(1.13)"/></g>
 <g class="vp-drift"><use href="#vp-balloon" transform="translate(1052 131) scale(.49)"/><use href="#vp-balloon" transform="translate(663 78) scale(.38)"/></g>
 <path d="M725 75q8-2 14 4 5-9 14-10-8 5-13 15ZM689 100q7-1 13 4 3-7 11-8-7 5-10 13Z" fill="#372453"/>
 </svg>`;
}

function walletArt(){
 const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 return `<svg class="vp-wallet" aria-hidden="true" viewBox="0 0 600 320">
 <defs>
 <linearGradient id="vp-back" x1=".1" x2="1" y2="1"><stop stop-color="#57ffdb"/><stop offset=".52" stop-color="#25abbc"/><stop offset="1" stop-color="#164b96"/></linearGradient>
 <linearGradient id="vp-metal" x1=".1" x2=".8" y2=".93"><stop stop-color="#ffedb0"/><stop offset=".42" stop-color="#ffba43"/><stop offset=".7" stop-color="#ffde79"/><stop offset="1" stop-color="#f4982b"/></linearGradient>
 <linearGradient id="vp-gold" x2=".55" y2="1"><stop stop-color="#ffd979"/><stop offset=".4" stop-color="#fff4b9"/><stop offset="1" stop-color="#b96615"/></linearGradient>
 <linearGradient id="vp-edge"><stop stop-color="#f48716"/><stop offset=".35" stop-color="#a24b10"/><stop offset=".7" stop-color="#ffa42e"/><stop offset="1" stop-color="#ffe99d"/></linearGradient>
 <linearGradient id="vp-main" x1="0" y1="0" x2="1" y2=".7"><stop stop-color="#eef6ff"/><stop offset=".18" stop-color="#a19fff"/><stop offset=".64" stop-color="#6367df"/><stop offset="1" stop-color="#3c378e"/></linearGradient>
 <linearGradient id="vp-face" x2=".77" y2=".91"><stop stop-color="#6466da"/><stop offset=".39" stop-color="#4b4ac2"/><stop offset=".69" stop-color="#373094"/><stop offset="1" stop-color="#27276d"/></linearGradient>
 <linearGradient id="vp-tab" x1=".1" x2=".9" y2="1"><stop stop-color="#969dff"/><stop offset=".5" stop-color="#6a7df1"/><stop offset="1" stop-color="#39449c"/></linearGradient>
 <radialGradient id="vp-shade"><stop stop-color="#050d3f" stop-opacity=".64"/><stop offset="1" stop-color="#050d3f" stop-opacity="0"/></radialGradient>
 <g id="vp-coin">
  <ellipse cx="5" cy="6" rx="41" ry="44" fill="url(#vp-edge)"/>
  <ellipse rx="41" ry="44" stroke="#fff6b0" stroke-width="2" fill="url(#vp-metal)"/>
  <ellipse rx="33" ry="36" fill="url(#vp-gold)" stroke="#bd6816" stroke-width="2"/>
  <ellipse cy="2" rx="30" ry="33" fill="url(#vp-metal)" stroke="#ffe79a" stroke-width="1.5"/>
  <path d="M-16 17V-3Q-14-13-4-13V18M4 18V-13Q14-13 16-3V17M0-22V-14" fill="none" stroke="#a75c16" stroke-linejoin="round" stroke-width="4" stroke-linecap="round"/>
  <path d="M-17 15V-5Q-15-15-5-15V16M3 16V-15Q13-15 15-5V15M-1-24V-16" fill="none" stroke="#fff5c1" stroke-linejoin="round" stroke-width="3.5" stroke-linecap="round"/>
 </g>
 <path id="vp-star" d="M0-19Q2-2 15 0Q2 1 0 19Q-2 2-15 0Q-2-2 0-19" fill="#fffee8"/>
 <clipPath id="vp-clip"><rect x="169" y="123" width="276" height="164" rx="24"/></clipPath>
 </defs>
 <ellipse cx="313" cy="289" rx="179" ry="22" fill="url(#vp-shade)"/>
 <g class="vp-carry">
 <g transform="rotate(-6 310 160)">
 <rect x="164" y="70" width="280" height="204" rx="29" fill="url(#vp-main)"/>
 <rect x="171" y="78" width="267" height="186" rx="23" fill="#181d5b"/>
 <g transform="rotate(-13 299 146)"><rect x="194" y="42" width="233" height="146" rx="15" fill="url(#vp-back)" stroke="#c5fffc" stroke-width="2"/><rect x="195" y="65" width="231" height="25" fill="#182b62"/></g>
 <g transform="rotate(15 310 155)"><rect x="202" y="58" width="236" height="142" rx="16" fill="url(#vp-metal)" stroke="#ffe991" stroke-width="2"/><circle cx="395" cy="85" r="14" fill="#fff5bf"/><circle cx="378" cy="85" r="14" fill="#fff6d2" opacity=".65"/><rect x="219" y="74" width="31" height="22" rx="4" fill="#ffecad" stroke="#df8a22" stroke-width="1.6"/></g>
 <rect x="165" y="118" width="288" height="177" rx="28" fill="#262668"/>
 <rect x="165" y="113" width="287" height="175" rx="27" fill="url(#vp-main)" stroke="#dcdeff" stroke-width="1.5"/>
 <rect x="169" y="120" width="278" height="166" rx="24" fill="url(#vp-face)"/>
 <g clip-path="url(#vp-clip)">${times(21,i=>`<path d="M151 ${177+i*6} Q281 ${355-i*4} 342 ${201+i*6} T523 178" stroke="#9ecfff" opacity=".38" fill="none" stroke-width="1.3"/>`)}</g>
 <rect x="178" y="129" width="259" height="147" rx="16" stroke="#b6bafa" stroke-width="1.5" stroke-dasharray="4 5" opacity=".75" fill="none"/>
 <g transform="translate(199 146) scale(1.7)" stroke="#bdffeb" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6m-6 4h3"/></g>
 <rect x="366" y="177" width="95" height="61" rx="18" fill="#181a51" opacity=".8"/>
 <rect x="368" y="170" width="94" height="60" rx="17" fill="url(#vp-tab)" stroke="#cecaff" stroke-width="1.6"/>
 <circle cx="402" cy="201" r="15" fill="#303185"/><circle cx="401" cy="199" r="12" fill="url(#vp-metal)" stroke="#fff7d0" stroke-width="2"/>
 </g></g>
 <g class="vp-token"><use href="#vp-coin" transform="translate(157 244) rotate(-25) scale(1.09)"/></g>
 <g class="vp-token vp-token2"><use href="#vp-coin" transform="translate(499 83) rotate(22) scale(.78)"/></g>
 <g class="vp-spark"><use href="#vp-star" transform="translate(112 124) scale(.83)"/><use href="#vp-star" transform="translate(353 25) scale(.58)"/><use href="#vp-star" transform="translate(504 236) scale(.7)"/><use href="#vp-star" transform="translate(536 216) scale(.37)"/></g>
 </svg>`;
}

// A luminous sphere built from projected, slowly precessing 3D curves.
function makeSphere(canvas){
 const ctx=canvas.getContext('2d');
 if(!ctx)return ()=>{};
 const TAU=2*Math.PI,s=Math.sin,c=Math.cos;
 let visible=false,frame=0,last=0,phase=0,palette='base',energy=0;
 const hues={base:[181,219,253,286],good:[154,168,190,218],low:[28,13,350,324]};
 function paint(t){
  const n=canvas.width/2,h=hues[palette];
  ctx.setTransform(n,0,0,n,n,n);
  ctx.globalCompositeOperation='source-over';ctx.clearRect(-1,-1,2,2);
  const glow=(x,y,r,color,alpha)=>{
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,`hsla(${color},100%,69%,${alpha})`);g.addColorStop(1,`hsla(${color},97%,50%,0)`);
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  };
  glow(0,0,.96,h[2],.4);
  const body=ctx.createRadialGradient(-.22,-.3,.06,.03,.02,.65);
  for(const [pos,color] of [[0,`hsla(${h[1]},83%,67%,.65)`],[.5,'#1a1b58d9'],[.84,`hsla(${h[2]},79%,44%,.55)`],[1,`hsla(${h[0]},90%,74%,.15)`]])body.addColorStop(pos,color);
  ctx.fillStyle=body;ctx.beginPath();ctx.arc(0,0,.66,0,TAU);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  for(let band=0;band<4;band++){
   const angle=t*.17+band*1.59+.2,tilt=.57+.34*s(t*.7+band*2);
   const ca=c(angle),sa=s(angle);
   for(let j=0;j<15;j++){
    const offset=(j-7)*.027;
    ctx.beginPath();
    for(let i=0;i<=108;i++){
     const a=i*TAU/108,v=tilt+offset+.38*s(3*a+t*.69+band+offset*4);
     const rad=.63+.055*s(2*a+band-t*.55)+offset*.08+.027*energy;
     const x=rad*c(a),y=rad*s(a)*c(v),z=rad*s(a)*s(v);
     const scale=2.8/(2.8-z);
     const u=(x*ca-y*sa)*scale,w=(x*sa+y*ca)*scale;
     if(i)ctx.lineTo(u,w);else ctx.moveTo(u,w);
    }
    ctx.lineWidth=j===7 ? .008 : .0038;
    ctx.strokeStyle=`hsla(${h[band]},100%,66%,${j===7 ? .78 : .33})`;ctx.stroke();
   }
  }
  for(let k=0;k<3;k++){
   let a=t*.53+k*TAU/3;
   glow(.58*s(a),.59*c(a),.25,h[k],.53);
  }
  for(let i=0;i<116;i++){
   const r=.32+(i*53%107)*.0063,a=i*2.399+t*(i%2 ? .06 : -.09);
   ctx.fillStyle=`rgba(223,249,255,${.48+.38*s(i+t)})`;
   ctx.beginPath();ctx.arc(r*s(a),r*c(a),i%13 ? .003 : .007,0,TAU);ctx.fill();
  }
  glow(0,0,.26,h[0],.5);
  ctx.fillStyle='#f2ffff';ctx.beginPath();
  ctx.moveTo(0,-.215);ctx.quadraticCurveTo(.025,-.024,.195,0);ctx.quadraticCurveTo(.025,.024,0,.215);
  ctx.quadraticCurveTo(-.025,.024,-.195,0);ctx.quadraticCurveTo(-.025,-.024,0,-.215);ctx.fill();
 }
 const animate=()=>visible&&!document.hidden&&auroraAllowed()&&!navigator.connection?.saveData;
 function loop(now){
  frame=0;if(!animate())return;
  if(now-last>=40){
   phase+=Math.min(90,now-last)*.001*(1+energy*2);last=now;energy*=.89;paint(phase);
  }
  frame=requestAnimationFrame(loop);
 }
 function sync(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  if(!visible||document.hidden)return;
  paint(phase);if(animate())frame=requestAnimationFrame(loop);
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
 else {visible=true;paint(0);}
 document.addEventListener('visibilitychange',sync);
 auroraMedia.addEventListener?.('change',sync);
 auroraToggle.addEventListener('click',sync);
 navigator.connection?.addEventListener?.('change',sync);
 return mode=>{if(mode!==palette){palette=mode;energy=1;sync();}};
}
