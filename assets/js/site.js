(()=>{
'use strict';
const D=document,H=D.documentElement,W=window,$=(s,c=D)=>c.querySelector(s),$$=(s,c=D)=>[...c.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const TOUCH=H.classList.contains('touch');
const isD=()=>innerWidth>=1024,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ROOT=D.body.dataset.root||'./',store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
gsap.registerPlugin(ScrollTrigger,SplitText);
gsap.config({nullTargetWarn:false});ScrollTrigger.config({ignoreMobileResize:true});
const LOOP=!!$('.loop');
/* smooth scroll */
const lenis=new Lenis({autoRaf:false,lerp:.1,smoothWheel:!RM,anchors:true});W.__lenis=lenis;
lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
const VH=()=>{if(!TOUCH)return innerHeight;const e=D.createElement('div');e.style.cssText='position:fixed;top:0;height:100svh;width:0;visibility:hidden';D.body.appendChild(e);const h=e.offsetHeight;D.body.removeChild(e);return h||innerHeight};
let vh=VH(),sw0=innerWidth;const onScroll=[];lenis.on('scroll',()=>onScroll.forEach(f=>f(scrollY)));
const onSize=[];let rt;addEventListener('resize',()=>{if(TOUCH&&innerWidth===sw0)return;clearTimeout(rt);rt=setTimeout(()=>{sw0=innerWidth;vh=VH();onSize.forEach(f=>f())},150)});
/* roll-over letters */
$$('[data-roll]').forEach(e=>{const t=e.textContent.trim();e.classList.add('roll');e.setAttribute('aria-hidden','true');e.innerHTML=[...t].map((c,i)=>`<b style="--n:${i}">${c===' '?'&nbsp;':c.replace('&','&amp;')}</b>`).join('');const a=e.closest('a,button');if(a&&!a.getAttribute('aria-label'))a.setAttribute('aria-label',t)});
/* headings: letters rise, then a gold sweep fills them */
const INK=getComputedStyle(H).getPropertyValue('--ink').trim()||'#F2F1ED';
class Head{
 constructor(el){this.el=el;this.mode=el.dataset.h||'play';if(TOUCH&&(this.mode==='scrub'||this.mode==='lines'))this.mode='play';this.f=-16;this.build()}
 build(){if(this.sp)this.sp.revert();this.sp=new SplitText(this.el,{type:'lines,words,chars',linesClass:'ln',charsClass:'ch',aria:'auto'});this.sp.lines.forEach(l=>{if(l.scrollWidth>this.el.clientWidth+l.offsetHeight*.25)l.style.whiteSpace='normal'});this.lines=this.sp.lines.map(l=>{const L=l.getBoundingClientRect();return{l,w:L.width,ch:$$('.ch',l).map(c=>({c,x:c.getBoundingClientRect().left-L.left}))}});this.n=this.sp.chars.length;this.el.classList.add('ready')}
 paint(i,f){const o=this.lines[i];if(!o)return;const p=o.w*f/100,b=o.w*.16;for(const k of o.ch){const q=p-k.x;if(f>=110){k.c.style.backgroundImage='none';k.c.style.color=INK}else{k.c.style.color='transparent';k.c.style.backgroundImage=`linear-gradient(97deg,${INK} ${(q-b).toFixed(1)}px,var(--gold) ${q.toFixed(1)}px,rgb(242 241 237/.18) ${(q+b*.6).toFixed(1)}px)`}}}
 all(f){this.lines.forEach((_,i)=>this.paint(i,f))}
 reset(){this.tl&&this.tl.kill();gsap.set(this.sp.chars,{yPercent:120});this.all(-16);this.played=false}
 rise(){return gsap.to(this.sp.chars,{yPercent:0,duration:.35,ease:'expo.out',stagger:Math.min(.014,.26/Math.max(1,this.n-1))})}
 play(d=0){if(this.played)return;this.played=true;this.tl=gsap.timeline({delay:d});this.tl.add(this.rise(),0);this.lines.forEach((_,i)=>{const o={f:-16};this.tl.to(o,{f:111,duration:1.5,ease:'expo.out',onUpdate:()=>this.paint(i,o.f)},.12+i*.1)})}
}
const heads=new Map();
function initHeads(){
 $$('[data-h]').forEach(el=>{const h=new Head(el);heads.set(el,h);if(RM){h.all(111);return}
  h.reset();
  if(h.mode==='hold')return;
  if(h.mode==='scrub'||h.mode==='lines'){
   ScrollTrigger.create({trigger:el,start:'top 98%',onEnter:()=>h.rise(),onLeaveBack:()=>h.reset()});
   ScrollTrigger.create({trigger:el,start:'top bottom',end:h.mode==='lines'?'bottom center':'top 50%',onUpdate:s=>{const n=h.lines.length;if(h.mode==='scrub')h.lines.forEach((_,i)=>h.paint(i,lerp(-16,111,s.progress)));else h.lines.forEach((_,i)=>h.paint(i,lerp(-16,111,clamp(s.progress*n-i))))}});
   return}
  ScrollTrigger.create({trigger:el,start:isD()?'top 85%':'top 90%',onEnter:()=>h.play()});
  ScrollTrigger.create({trigger:el,start:'top bottom',onLeaveBack:()=>h.reset()})
 });
 let lw=innerWidth;onSize.push(()=>{if(innerWidth===lw)return;lw=innerWidth;heads.forEach(h=>{h.build();const s=h.played||RM||h.el.getBoundingClientRect().top<vh*.5;gsap.set(h.sp.chars,{yPercent:s?0:120});h.all(s?111:-16)});ScrollTrigger.refresh()})
}
/* parallax: data-par="from,to[,phoneFrom,phoneTo]" */
function initPar(){if(RM)return;$$('[data-par]').forEach(e=>{const v=e.dataset.par.split(',').map(Number),m=!isD()&&v.length>2?v.slice(2):v;gsap.fromTo(e,{yPercent:m[0]},{yPercent:m[1],ease:'none',scrollTrigger:{trigger:e.closest('[data-trig]')||e.parentElement,start:'top bottom',end:'bottom top',scrub:true}})})}
const st=(trigger,start,end,o={})=>({trigger,start,end,scrub:true,...o});
/* header, progress line, menu */
function initHeader(){
 const w=$('.hdr .word');if(w)w.innerHTML=[...w.textContent.trim()].map(c=>`<span>${c===' '?'&nbsp;':c}</span>`).join('');
 const L=$$('.hdr .word span'),left=isD()?$$('.hdr .soc a'):[$('.hdr .phone svg')],right=$$('.nav-b>*').filter(e=>e.offsetParent!==null||getComputedStyle(e).display!=='none');
 let shown=true,ready=false;
 const word=s=>{if(s===shown&&ready)return;shown=s;gsap.to(L,s?{yPercent:0,y:0,duration:.8,stagger:.03,ease:'power3.out',overwrite:true}:{yPercent:-110,y:0,duration:.35,stagger:.012,ease:'power3.in',overwrite:true})};
 W.__header=()=>{ready=true;gsap.set(L,{transform:'none',yPercent:-110});gsap.fromTo([...left,...right],{yPercent:-100,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:RM?0:.8,stagger:.1,ease:'power3.out'});shown=null;word(true)};
 const bar=$('.prog'),bi=$('.prog i');let last=0,near=false;
 const f=y=>{if(!ready)return;const max=H.scrollHeight-vh,end=max>0&&y>=max-vh*.5&&!LOOP;if((LOOP&&TOUCH?y%(W.__set||1e9):y)<40||end)word(true);else if(y>last+2)word(false);if(isD()){const s=y>40&&!end;if(s!==near){near=s;gsap.to('.hdr .soc',{x:s?-16:0,y:s?-16:0,duration:.45,ease:'power2.out'});gsap.to('.nav-b',{x:s?16:0,y:s?-16:0,duration:.45,ease:'power2.out'})}}
  last=y;if(bi){const p=LOOP?((y%(W.__set||max))/(W.__set||max)):max>0?y/max:0;bi.style.transform=`scaleX(${clamp(p)})`;bar.classList.toggle('flush',!LOOP&&y>=max-4)}};
 onScroll.push(f);f(scrollY);
 const b=$('.nav-b'),m=$('.menu'),pg=$('#page'),gh=$('.menu .ghost');let open=false,tm;
 const set=o=>{if(o===open)return;open=o;clearTimeout(tm);const r=$('.menu-in');
  if(o){const y=scrollY;pg.classList.add('closing');pg.style.transformOrigin=`50% ${y+vh/2}px`;const ph=pg.offsetHeight;pg.style.setProperty('--ct','0');pg.style.clipPath='inset(0px 0px 0px 0px)';void pg.offsetWidth;H.classList.add('open');$$('#plane,.stage.fix').forEach(k=>{k.classList.remove('fix');k.style.position='absolute';k.style.top=y+'px';k.style.bottom='auto';k.style.height=vh+'px'});pg.style.setProperty('clip-path',`inset(${y+vh/2}px 50% ${ph-y-vh/2}px 50%)`,'important');lenis.stop();word(true);r.querySelector('a').focus({preventScroll:true})}
  else{const y=scrollY,ph=pg.offsetHeight;H.classList.remove('open');pg.style.setProperty('clip-path',`inset(${y}px 0% ${Math.max(0,ph-y-vh)}px 0%)`,'important');lenis.start();tm=setTimeout(()=>{if(open)return;pg.classList.remove('closing');pg.style.removeProperty('clip-path');$$('#plane,.stage').forEach(k=>['position','top','bottom','height'].forEach(q=>k.style.removeProperty(q)));W.__heroUpd&&W.__heroUpd()},1050);if(y>40)word(false)}
  b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close':'Navigate');m.inert=!o};
 m.inert=true;b.addEventListener('click',()=>set(!open));addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});W.__menu=set;
 if(FINE&&!RM){const qx=gsap.quickTo(gh,'x',{duration:.85,ease:'power3'}),qy=gsap.quickTo(gh,'y',{duration:.85,ease:'power3'});addEventListener('mousemove',e=>{if(!open)return;qx(-120*(e.clientX/innerWidth-.5));qy(-120*(e.clientY/vh-.5))})}
}
/* page changes: the page opens straight away, no welcome screen */
function initOpen(done){
 const inst=store.get('pp-next');store.del('pp-next');
 Promise.race([W.__f0||Promise.resolve(),new Promise(r=>setTimeout(r,1500))]).then(()=>{gsap.to($('.fade'),{opacity:0,duration:inst?0:isD()?.6:.3,ease:'power1.inOut'});W.__header();done()});
}
function initLinks(){
 addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('data-next'))return;const u=new URL(a.href);if(u.origin!==location.origin||!/^(https?|file):$/.test(u.protocol))return;
  if(u.pathname===location.pathname&&(u.hash||!u.search)){if(!u.hash){e.preventDefault();W.__menu(false);lenis.scrollTo(0,{duration:1.2})}else W.__menu(false);return}
  e.preventDefault();lenis.stop();gsap.to('.fade',{opacity:1,duration:RM?0:isD()?.6:.3,ease:'power1.inOut',onComplete:()=>{location.href=a.href}})});
 addEventListener('pageshow',e=>{if(e.persisted){gsap.set('.fade',{opacity:0});H.classList.remove('open');lenis.start();$$('.risen').forEach(x=>x.remove());gsap.set('#page>main',{clearProps:'all'})}});
 $$('[data-top]').forEach(b=>b.addEventListener('click',()=>lenis.scrollTo(0,{duration:2,easing:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2})))
}
/* home: hero film, statement, opening */
function words(el){el.innerHTML=[...el.childNodes].map(n=>n.nodeName==='BR'?'<br>':n.textContent.trim().split(/\s+/).filter(Boolean).map(w=>`<span>${w}</span>`).join(' ')).join('');return $$('span',el)}
function initFilm(){
 const c=$('.film canvas');if(!c)return;const N=+(innerWidth<700?c.dataset.nm:c.dataset.n),dir=ROOT+'assets/film/'+(innerWidth<700?'m':'d')+'/',im=[],x=c.getContext('2d');let cur=0,drawn=-1;
 const size=()=>{const r=Math.min(devicePixelRatio||1,innerWidth<700?2:1.5);c.width=(TOUCH?c.clientWidth:innerWidth)*r;c.height=(TOUCH?c.clientHeight:innerHeight)*r;drawn=-1;draw()};
 const draw=()=>{let i=Math.round(cur);while(i>0&&!(im[i]&&im[i].ok))i--;const f=im[i];if(!f||!f.ok||drawn===i)return;drawn=i;const s=Math.max(c.width/f.naturalWidth,c.height/f.naturalHeight),w=f.naturalWidth*s,h=f.naturalHeight*s;x.drawImage(f,(c.width-w)/2,(c.height-h)/2,w,h)};
 const load=i=>new Promise(r=>{const m=new Image;m.onload=()=>{m.ok=true;if(i===0||i<=cur)draw();r()};m.onerror=r;m.src=dir+String(i).padStart(3,'0')+'.webp';im[i]=m});
 W.__f0=load(0);W.__film=W.__f0.then(async()=>{const q=[];for(let s=8;s>=1;s/=2)for(let i=0;i<N;i+=s)if(!im[i]&&!q.includes(i))q.push(i);const first=q.splice(0,Math.ceil(N/4));await Promise.all(first.map(load));(async()=>{while(q.length)await Promise.all(q.splice(0,8).map(load));drawn=-1;draw()})()});
 onSize.push(size);size();return p=>{cur=p*(N-1);draw()}
}
function initHome(){
 const tr=$('.track');if(!tr)return;const film=initFilm(),stage=$('.stage'),h1=$('.htxt h1'),dsc=$('.htxt p'),ih=$('.intro h2'),ap=$('.appr-st'),fl=$('.film'),wi=words(ih);
 const wh=words(h1);const ds=new SplitText(dsc,{type:'lines',mask:'lines'});
 gsap.set([h1,dsc],{opacity:1});let en=0;
 W.__heroIn=()=>{gsap.fromTo(wh,{autoAlpha:0,y:24,filter:'blur(8px)'},{autoAlpha:1,y:0,filter:'blur(0px)',duration:RM?0:1.1,stagger:.07,ease:'power3.out',onComplete:()=>{en=1;upd(scrollY)}});gsap.fromTo(ds.lines,{yPercent:100},{yPercent:0,duration:RM?0:.9,stagger:.1,delay:.35,ease:'power3.out'})};
 gsap.set(wh,{autoAlpha:0});gsap.set(ds.lines,{yPercent:100});
 const seq=(t,i,n,g,r)=>clamp((t*(r+g*(n-1))-i*g)/r);let lastL=-1;
 const aph=$('.appr [data-h]'),coarse=matchMedia('(any-pointer:coarse)').matches;let ah=false;
 const upd=y=>{const n=clamp(y/(1.4*vh)),fp=clamp(n/(2/2.4)),out=clamp((n-2/2.4)/(.4/2.4)),l=clamp((y-1.4*vh)/vh);
  film&&film(RM?0:fp);const past=y>2.45*vh+110;stage.classList.toggle('fix',!coarse&&!past&&!H.classList.contains('open'));stage.style.visibility=past&&!coarse?'hidden':'';const hh=heads.get(aph);if(hh&&!RM){if(l>.55&&!ah){ah=true;hh.play()}else if(l<=0&&ah){ah=false;hh.reset()}}fl.style.opacity=1-out;
  const t=clamp(y/(.6*vh));if(en||y>4){wh.forEach((w,i)=>{const p=RM?+(t>.6):seq(t,i,wh.length,.083,.667),e=p*p;w.style.transform=`scale(${1+.6*e})`;if(!TOUCH)w.style.filter=e?`blur(${12*e}px)`:'none';w.style.opacity=1-e;w.style.visibility=e>=1?'hidden':'visible'});ds.lines.forEach((k,i)=>gsap.set(k,{yPercent:100*Math.pow(seq(t,i,ds.lines.length,.083,.667),2)}))}
  const it=clamp((fp-.5)/.5);ih.style.opacity=it>0?1:0;wi.forEach((w,i)=>{const p=RM?+(it>.2):seq(it,i,wi.length,.15,.8);w.style.transform=`scale(${p})`;if(!TOUCH)w.style.filter=p<1?`blur(${8*(1-p)}px)`:'none';w.style.opacity=p});
  if(isD()){const k=clamp(l/.7);ih.style.opacity=it>0?1-k:0;ih.style.filter=k?`blur(${12*k}px)`:'none';stage.style.removeProperty('--panel')}else{ih.style.filter='none';stage.style.setProperty('--panel',Math.min(1,l/.85))}
  if(l!==lastL){lastL=l;if(isD()&&!RM&&l<.9995){const r=1-l;ap.style.transform=`translate3d(0,${-r*vh}px,0) scale(${1+.2*r})`;ap.style.clipPath=`inset(${50*r}% ${50*r}%)`}else{ap.style.transform='';ap.style.clipPath=''}}};
 onScroll.push(upd);onSize.push(()=>{lastL=-1;upd(scrollY)});upd(scrollY);W.__heroUpd=()=>{lastL=-1;upd(scrollY)};ScrollTrigger.addEventListener('refreshInit',()=>{ap.style.transform='';ap.style.clipPath=''});ScrollTrigger.addEventListener('refresh',W.__heroUpd);
 if(!RM){let idle;onScroll.push(y=>{clearTimeout(idle);if(!isD())return;idle=setTimeout(()=>{const a=1.1667*vh,b=1.4*vh,l=(y-b)/vh;if(lenis.isStopped)return;let to=null;if(y>.78*vh&&y<b-2)to=Math.abs(y-a)<Math.abs(y-b)?a:b;else if(l>0&&l<.12)to=b;if(to!==null&&Math.abs(to-y)>3)lenis.scrollTo(to,{duration:2})},500)})}
 gsap.fromTo('.appr .pbg',{yPercent:0},{yPercent:isD()?25:24,ease:'none',scrollTrigger:st('.appr','top top','bottom top')});
 /* pictures that follow the mouse */
 if(FINE&&!RM){const its=$$('.trail>div');let k=0,lx=0,ly=0,live=[],stop;const z={n:1};
  stage.style.pointerEvents='auto';addEventListener('mousemove',e=>{if(!isD())return;const y=scrollY;if(y>1.5*vh||y<.75*vh||H.classList.contains('open'))return;const x=e.clientX,yy=e.clientY;if(Math.hypot(x-lx,yy-ly)<innerWidth/15)return;const dx=x-lx,dy=yy-ly;lx=x;ly=yy;const it=its[k++%its.length];gsap.killTweensOf(it);gsap.set(it,{x:x-it.offsetWidth/2,y:yy-it.offsetHeight/2,zIndex:z.n++,scale:.8,autoAlpha:0});gsap.to(it,{scale:1,autoAlpha:1,duration:.2,ease:'power2.out'});gsap.to(it,{x:'+='+dx*.35,y:'+='+dy*.35,duration:.8,ease:'expo.out'});live=live.filter(i=>i!==it);live.push(it);const off=i=>gsap.to(i,{scale:.2,autoAlpha:0,duration:.8,ease:'expo.out'});while(live.length>5)off(live.shift());clearTimeout(stop);stop=setTimeout(()=>{live.forEach((i,n)=>setTimeout(()=>off(i),n*60));live=[]},350)})}
 /* three values */
 const vals=$('.vals'),its=$$('.vals .item');
 if(!RM){if(isD()){const sq=$$('.vals .sq>div'),bg=$$('.vals .bgs picture'),fr=$('.vals .sq');gsap.set(fr,{y:'-25dvh'});
   ScrollTrigger.create({trigger:vals,start:'top bottom',end:'bottom top',onUpdate:s=>{const t=s.end-s.start,d=vh/t,u=(t-vh)/t,p=s.progress;let y=0;if(p<d)y=lerp(-25,0,p/d);else if(p>u)y=lerp(0,25,(p-u)/(1-u));gsap.set(fr,{y:y*vh/100})}});
   sq.forEach((e,i)=>{if(i)gsap.fromTo(e,{clipPath:'inset(50%)'},{clipPath:'inset(0%)',ease:'none',scrollTrigger:st(its[i],'top bottom','top top')})});
   bg.forEach((e,i)=>{if(i)gsap.fromTo(e,{autoAlpha:0},{autoAlpha:1,ease:'none',scrollTrigger:st(its[i],'top bottom','top top')});else gsap.from(e,{yPercent:-50,ease:'none',scrollTrigger:st(its[0],'top bottom','top top')});if(i===bg.length-1)gsap.to(e,{yPercent:50,ease:'none',immediateRender:false,scrollTrigger:st(vals,'bottom bottom','bottom top')})})}
  else its.forEach(e=>{const i=$('img',e);gsap.fromTo(i,{scale:1.5},{scale:1,ease:'none',scrollTrigger:st($('picture',e),'top bottom','center center')})})}
 else if(RM&&isD()){const cut=(list,trig)=>{const show=k=>list.forEach((e,i)=>{e.style.visibility=i===k?'visible':'hidden';e.style.clipPath='none'});show(0);trig.forEach((t,i)=>ScrollTrigger.create({trigger:t,start:'top 50%',onEnter:()=>show(i),onLeaveBack:()=>show(Math.max(0,i-1))}))};cut($$('.vals .sq>div'),its);cut($$('.vals .bgs picture'),its);cut($$('.svs picture'),$$('.svs .sv'))}
 /* services opener */
 const po=$('.sopen .port');if(po&&!RM&&isD()){gsap.fromTo(po,{yPercent:50},{yPercent:-50,ease:'none',scrollTrigger:st('.sopen','top bottom','bottom top')});gsap.fromTo('.sopen .port picture',{yPercent:-28},{yPercent:28,ease:'none',scrollTrigger:st('.sopen','top bottom','bottom top')})}
 /* six services */
 const sw=$('.svs');if(sw&&!RM){const tx=$$('.svs .sv'),pc=$$('.svs picture');
  if(isD()){pc.forEach((e,i)=>{if(i)gsap.fromTo(e,{clipPath:'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:st(tx[i],'top bottom','top top')});gsap.fromTo($('img',e),{scale:1.2},{scale:1,ease:'none',scrollTrigger:st(tx[i],'top bottom','bottom top')})});
   tx.forEach(e=>gsap.to(e.children,{opacity:0,ease:'none',scrollTrigger:st(e,'center 30%','bottom 0%')}));
   const wrap=$('.svw'),lift=y=>{const r=wrap.offsetTop,h=wrap.offsetHeight,a=clamp((y-(r-1.5*vh))/(1.5*vh)),b=clamp((y-(r+h-vh))/vh);sw.style.setProperty('--lift',(b>0?50*b:-50*(1-a))+'dvh')};
   onScroll.push(lift);onSize.push(()=>lift(scrollY));
   ScrollTrigger.addEventListener('refreshInit',()=>sw.style.setProperty('--lift','0dvh'));ScrollTrigger.addEventListener('refresh',()=>lift(scrollY));lift(scrollY)}
  else pc.forEach(e=>gsap.fromTo($('img',e),{scale:1.2,yPercent:-8},{scale:1.2,yPercent:8,ease:'none',scrollTrigger:st(e,'top bottom','bottom top')}))}
 /* top-down cars */
 if(!RM){gsap.to('.ordn .g1>div',{scale:.75,opacity:0,ease:'none',scrollTrigger:st('.cars .mn','top 60%','top top')});gsap.from('.ordn .g2>div',{y:()=>-.5*vh,scale:.75,ease:'none',scrollTrigger:{trigger:'.ordn .g2',start:'top bottom',end:'bottom 60%',scrub:true,invalidateOnRefresh:true}});gsap.fromTo('.ordn .pat div',{yPercent:-10},{yPercent:10,ease:'none',scrollTrigger:st('.ordn','top bottom','bottom top')});
  if(isD()){gsap.to('.cars .l',{yPercent:-55,ease:'none',scrollTrigger:{trigger:'.cars',start:'top bottom',end:'bottom top',scrub:.2}});gsap.to('.cars .r',{yPercent:-50,ease:'none',scrollTrigger:{trigger:'.cars',start:'top bottom',end:'bottom top',scrub:.2}})}}
}
/* bands and footer */
function initBands(){if(RM)return;$$('.band').forEach(b=>{const v=isD()?50:25;gsap.fromTo($('.bg',b),{yPercent:-v},{yPercent:v,ease:'none',scrollTrigger:st(b,'top bottom','bottom top')});gsap.to($('.bg img',b),{opacity:0,ease:'none',scrollTrigger:st(b,'top top','bottom top')});gsap.to($('.in',b),{yPercent:-50,opacity:0,ease:'none',scrollTrigger:st(b,'top top','bottom top')})})}
function gl(c){try{return c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){return null}}
function prog(g,fs){const V='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}',P=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,'precision highp float;varying vec2 v;'+fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.warn(g.getShaderInfoLog(h));return null}g.attachShader(P,h)}g.linkProgram(P);g.useProgram(P);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);const u={};return{u:n=>u[n]||(u[n]=g.getUniformLocation(P,n))}}
function tex(g,img){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,1);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img);for(const [k,v] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return t}
const img=s=>new Promise((r,j)=>{const m=new Image;m.onload=()=>r(m);m.onerror=j;m.src=s});
function initFooter(){
 const f=$('.ftr');if(!f)return;const as=$('aside',f);
 if(!RM){gsap.fromTo(as,{scale:1.5,opacity:0},{scale:1,opacity:1,ease:'none',scrollTrigger:st(f,'top bottom','top top')});
  const ws=$$('h2 .w>span',f),fu=$$('.cap,.fu>*',f);gsap.set(ws,{yPercent:110});gsap.set(fu,{autoAlpha:0,y:16});let done=false;
  ScrollTrigger.create({trigger:f,start:'top 75%',onEnter:()=>{gsap.to(ws,{yPercent:0,duration:.9,stagger:.12,ease:'power2.out',overwrite:true});gsap.to(fu,{autoAlpha:1,y:0,duration:.6,delay:.72,stagger:.08,ease:'power2.out',overwrite:true})}});
  ScrollTrigger.create({trigger:f,start:'top bottom',onLeaveBack:()=>{gsap.set(ws,{yPercent:110,overwrite:true});gsap.set(fu,{autoAlpha:0,y:16,overwrite:true})}})}
 /* cursor light */
 const im=$('img',as),c=D.createElement('canvas'),g=gl(c);let mx=.5,my=.55,cx=.5,cy=.55,on=false;
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth;my=e.clientY/vh},{passive:true});
 ScrollTrigger.create({trigger:f,start:'top bottom',end:'bottom top',onToggle:s=>{on=s.isActive;if(on)load()}});
 let loaded=false;
 async function load(){if(loaded)return;loaded=true;
  if(!g||RM){im.style.webkitMask=im.style.mask='radial-gradient(circle at var(--mx,50%) var(--my,58%),#000 0%,rgb(0 0 0/.62) 26%,rgb(0 0 0/.22) 62%)';gsap.ticker.add(()=>{if(!on)return;cx=lerp(cx,mx,.08);cy=lerp(cy,my,.08);as.style.setProperty('--mx',cx*100+'%');as.style.setProperty('--my',cy*100+'%');im.style.transform=RM?'':`scale(1.03) translate(${(.5-cx)*1.6}%,${(.5-cy)*1.2}%)`});return}
  const src=im.currentSrc||im.src,[a,b]=await Promise.all([img(src),img(src.replace(/foot(-m)?\.webp/,'foot-d$1.webp'))]);
  const P=prog(g,`uniform sampler2D t,d;uniform vec2 m,s;uniform float a,k,o;vec2 cov(vec2 u){float pa=s.x/s.y;vec2 z=pa>a?vec2(1.,a/pa):vec2(pa/a,1.);return (u-.5)*z+vec2(.5,o);}void main(){vec2 u=cov(v);float z=texture2D(d,u).r;vec2 q=u+(m-.5)*k*(z-.45);z=texture2D(d,q).r;vec3 c=texture2D(t,clamp(q,.001,.999)).rgb;vec2 r=(v-m)*vec2(s.x/s.y,1.);float l=1./(1.+pow(length(r)/.42,2.)*2.);float n=.16+1.9*l*mix(1.,.55+z,.55);c=c*n;c+=vec3(1.,.86,.62)*l*l*.035;gl_FragColor=vec4(c,1.);}`);if(!P)return;
  g.activeTexture(g.TEXTURE0);tex(g,a);g.activeTexture(g.TEXTURE1);tex(g,b);g.uniform1i(P.u('t'),0);g.uniform1i(P.u('d'),1);g.uniform1f(P.u('a'),a.width/a.height);as.appendChild(c);
  const size=()=>{const r=Math.min(devicePixelRatio||1,1.5);c.width=f.clientWidth*r;c.height=f.clientHeight*r;g.viewport(0,0,c.width,c.height);g.uniform2f(P.u('s'),c.width,c.height)};size();onSize.push(size);
  let t0=performance.now();gsap.ticker.add(()=>{if(!on)return;if(!FINE){const t=(performance.now()-t0)/1000;mx=.5+.32*Math.sin(t*.5);my=.55+.08*Math.sin(t*.8)}cx=lerp(cx,mx,.07);cy=lerp(cy,my,.07);g.uniform2f(P.u('m'),cx,1-cy);g.uniform1f(P.u('k'),isD()?.022:.05);g.uniform1f(P.u('o'),.5);g.drawArrays(g.TRIANGLES,0,3);f.classList.add('gl')})}
}
/* endless list with the light beam */
function initLoop(){
 const loop=$('.loop');if(!loop)return;const set=$('.set',loop),n=set.children.length,pl=$('#plane');let deck=[];
 if(TOUCH){/* phones: one still card per car, changed by scrolling; nothing pulls the page */
  loop.classList.add('touch');const dk=D.createElement('div');dk.className='deck';
  const isPic=c=>c.matches('.pic,picture')||!!c.querySelector('picture');
  deck=[...set.children].map(s=>{const k=s.cloneNode(false);[...s.children].filter(c=>!isPic(c)).forEach(c=>k.appendChild(c));$$('[data-h]',k).forEach(h=>h.removeAttribute('data-h'));dk.appendChild(k);return k});
  pl.removeAttribute('aria-hidden');pl.appendChild(dk);set.setAttribute('aria-hidden','true')}
 for(let i=0;i<3;i++){const c=set.cloneNode(true);c.setAttribute('aria-hidden','true');$$('a,button',c).forEach(a=>a.tabIndex=-1);$$('h1',c).forEach(h=>{const k=D.createElement('h2');k.className=h.className;k.dataset.h=h.dataset.h;k.innerHTML=h.innerHTML;h.replaceWith(k)});loop.appendChild(c)}
 const srcs=[...set.children].map(s=>{const i=$('img',s);return innerWidth<700?i.dataset.m:i.dataset.d}),unit=()=>TOUCH?set.children[0].offsetHeight:vh;let U=unit(),setH=n*U;W.__set=setH;
 history.scrollRestoration='manual';
 const shift=d=>{from+=d;const a=lenis.animate;scrollTo(0,scrollY+d);lenis.animatedScroll+=d;lenis.targetScroll+=d;if(a&&a.isRunning){a.value+=d;a.from+=d;a.to+=d}else lenis.scrollTo(scrollY,{immediate:true,force:true})};
 let idle,from=0,held=false;
 if(TOUCH){const rest=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(held)return;if(scrollY>=2*setH)shift(-setH);else if(scrollY<setH-2)shift(setH)},260)};
  addEventListener('touchstart',()=>{held=true},{passive:true});['touchend','touchcancel'].forEach(t=>addEventListener(t,()=>{held=false;rest()},{passive:true}));onScroll.push(rest);scrollTo(0,setH)}
 else addEventListener('wheel',e=>{if(scrollY<2&&e.deltaY<0)shift(setH)},{passive:true});
 let cur=0,was=0,t0=-1e9,fwd=true;const show=k=>deck.forEach((e,i)=>{e.classList.toggle('act',i===k);e.inert=i!==k});if(TOUCH)show(0);
 const at=()=>{if(!TOUCH){const y=scrollY/vh,f=Math.floor(y+1e-4);return[f%n,(f+1)%n,clamp(y-f)]}
  const y=scrollY/U,w=Math.floor(y+.5)%n,d=RM?1:620,now=performance.now();
  if(w!==cur&&now-t0>=d){was=cur;cur=w;fwd=(w-was+n)%n<=n/2;t0=now;show(w)}
  const k=y-Math.floor(y+.5);if(w===cur)deck[cur].style.transform=RM?'':`translate3d(0,${(-k*70).toFixed(1)}px,0)`;
  const p=clamp((now-t0)/d);return p>=1?[cur,(cur+1)%n,0]:fwd?[was,cur,p]:[cur,was,1-p]};
const snap=()=>{const y=scrollY,q=y/vh,b=from/vh,m=q-b,k=(Math.abs(m)<1&&Math.abs(m)>.06?(m>0?Math.ceil(q):Math.floor(q)):Math.round(q))*vh;from=k;if(Math.abs(k-y)>1&&!lenis.isStopped)lenis.scrollTo(k,{duration:FINE?.45:.5,easing:t=>1-Math.pow(1-t,3)})};
 const c=D.createElement('canvas'),g=RM?null:gl(c);let draw;
 if(g){const P=prog(g,`uniform sampler2D a,b;uniform float A,B,R,p,z;uniform vec2 m;
  vec2 cov(vec2 u,float i){vec2 s=R>i?vec2(1.,i/R):vec2(R/i,1.);return vec2((u.x-.5)*s.x+.5,(u.y-.5)*s.y+.5*min(1.,s.y));}
  vec3 ph(sampler2D t,float i,vec2 u){vec2 q=cov(u,i);float d=smoothstep(.75,.05,q.y);q+=m*z*(d-.4);return texture2D(t,clamp(q,.001,.999)).rgb;}
  void main(){vec2 u=(v-.5)/1.03+.5;if(p<=0.){gl_FragColor=vec4(ph(a,A,u),1.);return;}
  bool up=R<1.;float l=up?v.y:v.x,x=up?v.x:v.y,w=.12,t=up?R*.35:1.,e=abs(t)*.5+2.5*w;float s=smoothstep(0.,1.,p),k=l+(x-.5)*t,c=mix(-e,1.+e,s);
  float r=smoothstep(c+w*.3,c-w*.3,k),n=smoothstep(0.,.08,p)*(1.-smoothstep(.92,1.,p)),g=exp(-pow((k-c)/w,2.))*n*1.2;
  float f=(up?exp(-abs(k-c)*60.)*exp(-abs(x-.5)*1.5):exp(-abs(v.y-.5)*60.)*exp(-abs(v.x-c)*1.5))*n*.72;
  vec2 o=vec2(.5,.4);vec3 A1=ph(a,A,o+(u-o)/mix(1.,1.12,s)-vec2(0.,.05*s)),B1=ph(b,B,o+(u-o)/mix(1.12,1.,s)+vec2(0.,.05*(1.-s)));
  vec3 q=mix(A1,B1,r)*(1.+g*.3);q+=vec3(1.,.94,.82)*g*.6+vec3(1.,.88,.66)*f;gl_FragColor=vec4(q,1.);}`);
  if(P){pl.appendChild(c);const T=[],X=[];g.uniform1i(P.u('a'),0);g.uniform1i(P.u('b'),1);
   const get=i=>{if(T[i]||X[i])return;X[i]=1;img(srcs[i]).then(m=>{g.activeTexture(g.TEXTURE2);T[i]={t:tex(g,m),r:m.width/m.height};dirty=true;if(i===0||T.filter(Boolean).length>1)H.classList.add('gl-on')})};let dirty=true,mx=0,my=0,cx=0,cy=0;
   const size=()=>{const r=Math.min(devicePixelRatio||1,1.5);c.width=(TOUCH?pl.clientWidth:innerWidth)*r;c.height=(TOUCH?pl.clientHeight:innerHeight)*r;g.viewport(0,0,c.width,c.height);dirty=true};size();onSize.push(size);if(FINE)addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=.5-e.clientY/vh});srcs.forEach((_,i)=>setTimeout(()=>get(i),i<2?0:300+i*120));
   let ly='';draw=()=>{const [i,j,p]=at(),y=i+'/'+j+'/'+p.toFixed(4);cx=lerp(cx,mx,.06);cy=lerp(cy,my,.06);if(!dirty&&y===ly&&Math.abs(cx-mx)+Math.abs(cy-my)<.0005)return;ly=y;get(i);get(j);const a=T[i],b=T[j]||a;if(!a)return;dirty=false;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,b.t);g.uniform1f(P.u('A'),a.r);g.uniform1f(P.u('B'),b.r);g.uniform1f(P.u('R'),c.width/c.height);g.uniform1f(P.u('p'),p<.0015?0:p);g.uniform1f(P.u('z'),.018);g.uniform2f(P.u('m'),cx,cy);g.drawArrays(g.TRIANGLES,0,3)}}}
 if(!draw){/* same sweep without WebGL */
  pl.insertAdjacentHTML('afterbegin','<div class="fa"><img alt=""></div><div class="fb"><img alt=""></div><i></i>');const A=$('.fa',pl),B=$('.fb',pl),I=$('.fb+i',pl);[A,B].forEach(e=>{e.style.cssText='position:absolute;inset:0;overflow:hidden';e.firstChild.style.cssText='width:100%;height:100%;object-fit:cover;object-position:center bottom'});I.style.cssText='position:absolute;pointer-events:none;mix-blend-mode:screen;opacity:0';let li=-1;srcs.forEach(s=>{(new Image).src=s});H.classList.add('gl-on');
  draw=()=>{const [i,j,p]=at();if(li!==i+'/'+j){li=i+'/'+j;A.firstChild.src=srcs[i];B.firstChild.src=srcs[j]}if(p<.0015||RM){B.style.visibility=p>.5?'visible':'hidden';B.style.clipPath='none';I.style.opacity=0;A.firstChild.style.transform='';return}
   const s=p*p*(3-2*p),up=innerWidth<innerHeight;B.style.visibility='visible';A.firstChild.style.transform=`scale(${1+.12*s}) translateY(${-3*s}%)`;B.firstChild.style.transform=`scale(${1.12-.12*s}) translateY(${3*(1-s)}%)`;const n0=clamp(p/.08)*clamp((1-p)/.08);
   if(up){const c=lerp(-20,120,s);B.style.clipPath=`polygon(0 ${100-c-8}%,100% ${100-c+8}%,100% 100%,0 100%)`;I.style.cssText+=`;left:-10%;width:120%;height:36%;top:${100-c-18}%;background:linear-gradient(transparent,rgb(255 240 210/.55),transparent);transform:rotate(${Math.atan2(.16*innerHeight,innerWidth)}rad);opacity:${n0}`}
   else{const c=lerp(-60,160,s);B.style.clipPath=`polygon(0 0,${c-50}% 0,${c+50}% 100%,0 100%)`;I.style.cssText+=`;top:-60%;height:220%;width:34%;left:${c-17}%;background:linear-gradient(90deg,transparent,rgb(255 240 210/.6),transparent);transform:rotate(${-Math.atan2(innerWidth,innerHeight)}rad);opacity:${n0}`}}}
 onSize.push(()=>{U=unit();setH=n*U;W.__set=setH});
 if(!TOUCH)onScroll.push(y=>{if(y>=2*setH)shift(-setH);clearTimeout(idle);idle=setTimeout(snap,130)});gsap.ticker.add(draw);
}
/* car and service pages */
function initDetail(){
 const b=$('.dt-b');if(!b)return;const t=$('div',b),i=$('img',b),g=$('.gal'),sf=g&&g.classList.contains('sf');
 if(!RM){gsap.set(t,{yPercent:0});const top=()=>b.parentElement.offsetTop+$('.dt-h').offsetHeight;
  gsap.fromTo(i,{yPercent:-12,scale:1.25},{yPercent:0,scale:1.25,ease:'none',scrollTrigger:{trigger:'.dt-h',start:'top top',end:'bottom top',scrub:true}});gsap.fromTo(t,{opacity:1},{opacity:.25,ease:'none',scrollTrigger:{trigger:'.dt-t',start:'top bottom',end:'top 40%',scrub:true}});
  $$('.gal figure').forEach(f=>gsap.fromTo($('img',f),{scale:1.15,yPercent:-5},{scale:1.15,yPercent:5,ease:'none',scrollTrigger:st(f,'top bottom','bottom top')}));
  if(sf)gsap.to('.gal>span',{opacity:1,ease:'none',scrollTrigger:st(g,'bottom 130%','bottom bottom')});
  if(sf)gsap.to('.frm.buy>div',{scale:.8,opacity:.3,transformOrigin:'50% 0%',ease:'none',scrollTrigger:st('.frm.buy','bottom bottom','bottom top')});
  const nx=$('.next .car');if(nx)gsap.fromTo(nx,{yPercent:-30},{yPercent:0,ease:'none',scrollTrigger:st('.next','top bottom','top top')})}
 const pan=$('.pan');if(pan){let was;const set=o=>{pan.classList.toggle('on',o);o?lenis.stop():lenis.start();pan.inert=!o;if(o){was=D.activeElement;$('.x',pan).focus({preventScroll:true});gsap.fromTo($$('dl div,.pr,.hd h2,summary',pan),{xPercent:20,autoAlpha:0},{xPercent:0,autoAlpha:1,duration:RM?0:.6,stagger:.04,delay:.15,ease:'power3.out'})}else if(was)was.focus({preventScroll:true})};pan.inert=true;
  $$('[data-specs]').forEach(e=>e.addEventListener('click',()=>set(true)));$$('.veil,.x,[data-close]',pan).forEach(e=>e.addEventListener('click',()=>set(false)));addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});$('.sh',pan).addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
  $$('details',pan).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)gsap.fromTo($$('dl div',d),{xPercent:20,autoAlpha:0},{xPercent:0,autoAlpha:1,duration:RM?0:.6,stagger:.08,ease:'power3.out'})}));
  const cur=$('.cur');if(cur&&FINE){const x=gsap.quickTo(cur,'x',{duration:.6,ease:'power3'}),y=gsap.quickTo(cur,'y',{duration:.6,ease:'power3'});addEventListener('mousemove',e=>{x(e.clientX);y(e.clientY)});b.addEventListener('mouseenter',()=>cur.classList.add('on'));b.addEventListener('mouseleave',()=>cur.classList.remove('on'))}}
 const vid=$('.vid');if(vid){const v=$('video',vid),set=o=>{vid.classList.toggle('on',o);vid.inert=!o;o?lenis.stop():lenis.start();if(o){v.src=v.dataset.src;v.play().catch(()=>{});$('.x',vid).focus({preventScroll:true})}else v.pause()};vid.inert=true;$$('[data-video]').forEach(e=>e.addEventListener('click',()=>set(true)));$('.x',vid).addEventListener('click',()=>set(false));vid.addEventListener('click',e=>{if(e.target===vid)set(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&vid.classList.contains('on'))set(false)})}
 const na=$$('[data-next]');na.forEach(a=>a.addEventListener('click',async e=>{if(e.metaKey||e.ctrlKey||RM)return;e.preventDefault();lenis.stop();const go=()=>{store.set('pp-next','1');location.href=a.href};try{const h=await(await fetch(a.href)).text(),d=new DOMParser().parseFromString(h,'text/html'),s=d.querySelector('.dt');const r=D.createElement('div');r.className='risen dt';r.style.cssText='position:fixed;inset:0;z-index:900;height:100dvh;overflow:hidden;background:#0C0C0C;transform:translateY(100%)';r.innerHTML=s.innerHTML;$$('[data-h]',r).forEach(k=>k.removeAttribute('data-h'));$$('[data-roll]',r).forEach(k=>k.removeAttribute('data-roll'));$$('img',r).forEach(k=>{k.style.transform='scale(1.25) translateY(-9.6%)'});D.body.appendChild(r);await Promise.race([Promise.all($$('img',r).slice(0,1).map(k=>k.decode().catch(()=>{}))),new Promise(q=>setTimeout(q,900))]);const E='cubic-bezier(.7,.05,.13,1)',o={duration:1200,easing:E,fill:'forwards'};$('#page>main').animate([{transform:'none',opacity:1},{transform:`translateY(${-.5*vh}px)`,opacity:.3}],o);r.animate([{transform:'translateY(100%)'},{transform:'none'}],o).finished.then(go)}catch(x){go()}}))
}
/* rental page */
function initRental(){
 const r=$('.rh');if(r&&!RM){gsap.fromTo('.rh .bg img',{scale:1},{scale:1.08,ease:'none',scrollTrigger:st(r,'top top','bottom top')});const s=$('.rh .bg s'),o={b:0};gsap.fromTo(o,{b:0},{b:28,ease:'none',scrollTrigger:st('.rh .t2','top bottom','top 30%'),onUpdate:()=>{s.style.backdropFilter=s.style.webkitBackdropFilter=o.b>.3?`blur(${o.b}px)`:'none'}});s.style.backdropFilter=s.style.webkitBackdropFilter='none'}
 const pk=$('.pk');if(pk){const bt=$$('.op button',pk),ln=$('.op>i',pk),of=$('.of>div',pk),c=$('.car canvas',pk),x=c.getContext('2d'),A=new Image,B=new Image,o={v:0,l:0};let cur=-1;c.width=900;c.height=1600;
  const L=[.17,.33,.5,.67,.84,1];const draw=()=>{if(!A.complete||!B.complete||!A.naturalWidth)return;x.globalCompositeOperation='source-over';x.clearRect(0,0,900,1600);const y=20+1560*o.v;x.drawImage(A,0,0);if(o.v>0){x.save();x.beginPath();x.rect(0,0,900,y);x.clip();x.clearRect(0,0,900,y);x.drawImage(B,0,0);x.restore()}
   if(o.l>.01){x.globalCompositeOperation='source-atop';let k=x.createLinearGradient(0,y-190,0,y+190);k.addColorStop(0,'rgba(255,246,228,0)');k.addColorStop(.5,`rgba(255,250,240,${o.l})`);k.addColorStop(1,'rgba(255,246,228,0)');x.fillStyle=k;x.fillRect(0,y-190,900,380);x.globalCompositeOperation='lighter';x.save();x.translate(450,y);x.scale(1,.05);k=x.createRadialGradient(0,0,0,0,0,450);k.addColorStop(0,`rgba(255,240,214,${.7*o.l})`);k.addColorStop(1,'rgba(255,240,214,0)');x.fillStyle=k;x.fillRect(-450,-450,900,900);x.restore()}};
  A.onload=B.onload=draw;A.src=c.dataset.a;B.src=c.dataset.b;
  const go=i=>{if(i===cur)return;const f=cur<0;cur=i;bt.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));gsap.to(ln,{y:bt[i].offsetTop,duration:f||RM?0:.45,ease:'power2.out',overwrite:true});gsap.to(o,{v:L[i],duration:RM?0:.76,ease:'power1.inOut',onUpdate:draw,overwrite:true});gsap.timeline({onUpdate:draw}).to(o,{l:1,duration:.2}).to(o,{l:0,duration:.4,delay:.2});
   const d=bt[i].dataset,put=()=>{$('.cap',of).textContent=d.e;$('.h-s',of).textContent=d.t;$('.d',of).textContent=d.d};if(f){put();return}gsap.to(of,{autoAlpha:0,y:-10,duration:.18,overwrite:true,onComplete:()=>{put();gsap.fromTo(of,{y:12},{autoAlpha:1,y:0,duration:.34,ease:'power2.out'})}})};
  ScrollTrigger.create({trigger:pk,start:'top top',end:'bottom bottom',onUpdate:s=>go(Math.min(5,Math.floor(s.progress*6)))});go(0);
  bt.forEach((b,i)=>b.addEventListener('click',()=>{const s=pk.offsetTop+pk.offsetParent.offsetTop*0,t=pk.getBoundingClientRect().top+scrollY,h=pk.offsetHeight-vh;lenis.scrollTo(t+h*((i+.5)/6),{duration:1});}));onSize.push(()=>{gsap.set(ln,{y:bt[cur].offsetTop});draw()})}
 const w=$('.pfw');if(w&&isD()&&!RM){w.classList.add('seq');const pf=$('.pf',w),fig=$$('figure>div',pf),hd=$('.hd2',pf),li=$$('li',pf),cp=$('.tx>.cap',pf);
  gsap.set(li,{autoAlpha:0});gsap.set($$('h3>span',pf),{display:'block',yPercent:110});gsap.set($$('li p',pf),{opacity:0,y:16});
  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:pf,start:'top top',end:'bottom bottom',scrub:.6}});tl.to({}, {duration:.3});
  li.forEach((l,i)=>{const at=.3+i;tl.fromTo(fig[i+1]||{}, {clipPath:'inset(50%)'},{clipPath:'inset(0%)',duration:.8},at);if(!i)tl.to([hd,cp],{autoAlpha:0,y:-40,duration:.3},at);else{tl.to($('h3>span',li[i-1]),{yPercent:-110,duration:.3},at);tl.to($('p',li[i-1]),{opacity:0,duration:.2},at);tl.set(li[i-1],{autoAlpha:0},at+.3)}tl.set(l,{autoAlpha:1},at+.28);tl.to($('h3>span',l),{yPercent:0,duration:.35},at+.3);tl.to($('p',l),{opacity:.74,y:0,duration:.3},at+.45)});tl.to({}, {duration:.35})}
 $$('.faq details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.faq details').forEach(o=>{if(o!==d)o.open=false})}))
}
/* contact page */
function initContact(){const t=$('.cth .t');if(t&&!RM&&isD()){gsap.to('.cth .bg img',{scale:2,opacity:0,ease:'none',scrollTrigger:st('.cth .o','top bottom','bottom center')});gsap.to('.cth .x',{filter:'blur(8px)',opacity:0,ease:'none',scrollTrigger:st('.cth .o','top 20%','bottom 85%')})}
 if(!RM&&isD())$$('.pr3 li').forEach((l,i)=>gsap.fromTo(l,{y:90*(i+1)},{y:0,ease:'none',scrollTrigger:st('.pr3 ol','top bottom','bottom 85%')}))}
/* forms open WhatsApp with the message written */
function initForms(){$$('form[data-wa]').forEach(f=>{const m=$('.msg',f),dr=$('.drop',f);
 if(dr){const i=$('input',dr),s=$('span',dr),n=()=>{s.textContent=i.files.length?i.files[0].name+' (attach it again in WhatsApp)':s.dataset.t};s.dataset.t=s.textContent;i.addEventListener('change',n);['dragenter','dragover'].forEach(k=>dr.addEventListener(k,e=>{e.preventDefault();dr.classList.add('ov')}));['dragleave','drop'].forEach(k=>dr.addEventListener(k,e=>{e.preventDefault();dr.classList.remove('ov')}));dr.addEventListener('drop',e=>{if(e.dataTransfer.files.length){i.files=e.dataTransfer.files;n()}})}
 const err=(el,t)=>{const l=el.closest('.fs'),k=l&&$('label em,.lb em',l);if(!k)return;if(!k.dataset.t)k.dataset.t=k.textContent||' ';k.textContent=t||k.dataset.t.trim();k.classList.toggle('er',!!t)};
 f.addEventListener('input',e=>err(e.target,''));f.noValidate=true;
 f.addEventListener('submit',e=>{e.preventDefault();let bad=null;$$('input,select,textarea',f).forEach(i=>{if(i.type==='radio'||i.type==='file')return;const ok=i.checkValidity();i.setAttribute('aria-invalid',!ok);err(i,ok?'':i.validity.valueMissing?'Required':'Check this');if(!ok&&!bad)bad=i});
  if(bad){m.className='msg no b-s';m.textContent='Please fill in the marked fields.';m.setAttribute('role','alert');bad.focus();return}
  const out=['Hello Pro Prestige, '+(f.dataset.wa||'I would like to book a car.')];new FormData(f).forEach((v,k)=>{if(v instanceof File){if(v.name)out.push('Photo: I will attach '+v.name);return}if(String(v).trim())out.push(k+': '+v)});
  m.className='msg ok b-s';m.setAttribute('role','status');m.textContent='Your message is ready in WhatsApp. Press send there to finish.';W.open('https://wa.me/60102196615?text='+encodeURIComponent(out.join('\n')),'_blank','noopener')})})
 const q=new URLSearchParams(location.search).get('car');if(q){const s=$('select[name="Car"]');if(s)[...s.options].forEach(o=>{if(o.dataset.k===q)s.value=o.value})}}
/* 404 smoke */
function initLost(){const n=$('.nf');if(!n)return;const c=$('canvas',n),x=c.getContext('2d');if(RM){$('h1',n).style.filter='none';return}const size=()=>{c.width=innerWidth/2;c.height=innerHeight/2};size();onSize.push(size);const s=D.createElement('canvas');s.width=s.height=128;const k=s.getContext('2d'),g=k.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(205,195,180,.055)');g.addColorStop(1,'rgba(210,200,185,0)');k.fillStyle=g;k.fillRect(0,0,128,128);const P=Array.from({length:46},()=>({x:Math.random(),y:Math.random(),r:.25+Math.random()*.4,v:.0004+Math.random()*.0009,d:Math.random()*6.3}));const tb=$('#heat feTurbulence');gsap.ticker.add(t=>{x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.y-=p.v;if(p.y<-.4){p.y=1.3;p.x=Math.random()}const r=p.r*c.height;x.drawImage(s,(p.x+Math.sin(t*.25+p.d)*.05)*c.width-r,p.y*c.height-r,r*2,r*2)});tb&&tb.setAttribute('baseFrequency',`.006 ${.03+.008*Math.sin(t*.9)}`)})}

function initIdle(){if(!W.IntersectionObserver)return;H.classList.add('io');const o=new IntersectionObserver(l=>l.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)),{rootMargin:'40px'});$$('.btn,.chip,.mq').forEach(e=>o.observe(e))}
function start(){initLoop();initHome();initPar();initBands();initDetail();initRental();initContact();initFooter();initHeader();initLinks();initForms();initLost();initIdle();
 const f=()=>{initHeads();ScrollTrigger.refresh();H.classList.add('ready-page')};
 Promise.resolve().then(()=>{f();initOpen(()=>{W.__heroIn&&W.__heroIn()})});
 const ld=()=>{ScrollTrigger.refresh();onScroll.forEach(k=>k(scrollY))};D.readyState==='complete'?ld():addEventListener('load',ld)}
(D.fonts?Promise.race([Promise.all([D.fonts.load('400 20px Forum'),D.fonts.load('300 20px Montserrat'),D.fonts.load('italic 300 20px Cormorant')]),new Promise(r=>setTimeout(r,2500))]).then(()=>Promise.race([D.fonts.ready,new Promise(r=>setTimeout(r,800))])).catch(()=>{}):Promise.resolve()).then(start);
})();
