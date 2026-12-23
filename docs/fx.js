// 心动说明书 · 交互动效：滚动进度、滚动渐显、点击爱心迸发、光标拖尾、卡片 3D 倾斜、首屏视差、磁吸按钮、人格卡翻面、结果页爱心雨与分数递增
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer: fine)').matches;
const root=document.documentElement;root.classList.add('fx');
const COLORS=['#ff8fab','#ec4d77','#c22e63','#ffb3c6','#f590ab'];
const pick=()=>COLORS[Math.random()*COLORS.length|0];
const spawn=(cls,css,life)=>{const s=document.createElement('i');s.className=cls;s.style.cssText=css;document.body.appendChild(s);setTimeout(()=>s.remove(),life);};

const bar=document.createElement('div');bar.className='fx-progress';document.body.appendChild(bar);
function onScroll(){const h=root.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`;root.classList.toggle('scrolled',scrollY>8);}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);

const SEL='.section-heading,.feature-grid article,.type-card,.pulse-strip,.letter,.report-section,.advice-box,.marquee';
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'}):null;
function scan(){document.querySelectorAll(SEL).forEach(el=>{if(el.dataset.r)return;el.dataset.r='1';if(reduce||!io){el.classList.add('in');return;}io.observe(el);});onScroll();onResult();}

function burst(x,y,n,spread){if(reduce)return;for(let k=0;k<n;k++){const a=Math.PI*2*k/n+Math.random()*.6,dist=spread*(.6+Math.random()*.6);spawn('fx-heart',`left:${x}px;top:${y}px;--dx:${Math.cos(a)*dist}px;--dy:${Math.sin(a)*dist-24}px;--r:${(Math.random()-.5)*90}deg;--s:${.6+Math.random()*.8};color:${pick()}`,900);}}
document.addEventListener('pointerdown',e=>{if(e.button!==0)return;const hot=e.target.closest('button,a');burst(e.clientX,e.clientY,hot?10:5,hot?80:45);});
document.addEventListener('click',e=>{const card=e.target.closest('.type-card');if(card)card.classList.toggle('flipped');});

if(fine&&!reduce){
 const dot=document.createElement('div');dot.className='fx-cursor';document.body.appendChild(dot);
 let x=-200,y=-200,cx=x,cy=y,last=0,tilt=null,mag=null,hero=null;
 const TILT='.feature-grid article,.type-card,.result-card,.letter';
 const clear=(el,...v)=>el&&v.forEach(p=>el.style.removeProperty(p));
 addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;const t=e.target.closest?e.target:null;if(!t)return;
  const now=performance.now();if(now-last>70&&Math.hypot(e.movementX,e.movementY)>5){last=now;spawn('fx-trail',`left:${x}px;top:${y}px;color:${pick()}`,1000);}
  dot.classList.toggle('hot',!!t.closest('button,a'));
  const el=t.closest(TILT);if(tilt&&tilt!==el){tilt.classList.remove('tilting');clear(tilt,'--rx','--ry');}tilt=el;
  if(el){const r=el.getBoundingClientRect(),px=(x-r.left)/r.width,py=(y-r.top)/r.height,k=el.matches('.result-card,.letter')?3:9;
   el.style.setProperty('--rx',`${(.5-py)*k}deg`);el.style.setProperty('--ry',`${(px-.5)*k}deg`);el.style.setProperty('--mx',`${px*100}%`);el.style.setProperty('--my',`${py*100}%`);el.classList.add('tilting');}
  const b=t.closest('.primary');if(mag&&mag!==b)clear(mag,'--bx','--by');mag=b;
  if(b){const r=b.getBoundingClientRect();b.style.setProperty('--bx',`${(x-r.left-r.width/2)*.25}px`);b.style.setProperty('--by',`${(y-r.top-r.height/2)*.35}px`);}
  const h=t.closest('.hero');if(hero&&hero!==h)clear(hero,'--px','--py');hero=h;
  if(h){const r=h.getBoundingClientRect();h.style.setProperty('--px',((x-r.left)/r.width*2-1).toFixed(3));h.style.setProperty('--py',((y-r.top)/r.height*2-1).toFixed(3));}
 },{passive:true});
 document.addEventListener('pointerleave',()=>{x=y=-200;});
 (function loop(){cx+=(x-cx)*.2;cy+=(y-cy)*.2;dot.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(loop);})();
}

function onResult(){const card=document.querySelector('.result-card');if(!card||card.dataset.fx)return;card.dataset.fx='1';
 if(!reduce)for(let k=0;k<42;k++)spawn('fx-fall',`left:${Math.random()*100}vw;--fs:${12+Math.random()*20}px;--dx:${(Math.random()-.5)*160}px;--r:${(Math.random()-.5)*540}deg;--d:${2.4+Math.random()*2}s;--delay:${Math.random()*1.2}s;color:${pick()}`,5000);
 card.querySelectorAll('.dimension-grid small').forEach(el=>{const m=el.textContent.match(/(\d+)\s*\/\s*18/);if(!m||reduce)return;const end=+m[1],t0=performance.now()+400,dur=1200;
  const tick=now=>{const p=Math.max(0,Math.min(1,(now-t0)/dur)),v=Math.round(end*(1-(1-p)**3));el.textContent=`倾向分数 ${v} / 18`;if(p<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);});}

const appEl=document.getElementById('app');if(appEl)new MutationObserver(scan).observe(appEl,{childList:true});scan();
