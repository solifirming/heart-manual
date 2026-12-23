// 心动说明书 · 背景音乐：用 Web Audio 实时合成的八音盒旋律（C-Am-F-G 循环），无外部音频文件
(()=>{const KEY='heart-notes-bgm';const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
let ctx,master,on=false,timer=null,next=0,step=0;
let pref='on';try{pref=localStorage.getItem(KEY)||'on';}catch{}
const BEAT=60/80/2;
const chords=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]];
const arp=[0,1,2,3,2,1,2,1];
const melody=[76,0,0,74,72,0,0,0, 72,0,74,0,76,0,0,0, 77,0,76,0,74,0,72,0, 74,0,0,0,71,0,0,0];
const hz=m=>440*2**((m-69)/12);
function tone(m,t,dur,vol,type='triangle'){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);}
function bell(m,t,dur,vol){tone(m,t,dur,vol,'triangle');tone(m+12,t,dur*.6,vol*.25,'sine');}
function setup(){ctx=new AC();master=ctx.createGain();master.gain.value=0;
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;
 const dl=ctx.createDelay();dl.delayTime.value=BEAT*1.5;const fb=ctx.createGain();fb.gain.value=.32;const wet=ctx.createGain();wet.gain.value=.28;
 master.connect(lp);lp.connect(ctx.destination);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(ctx.destination);}
function schedule(){while(next<ctx.currentTime+.4){const bar=Math.floor(step/8)%4,i=step%8,c=chords[bar];
 bell(c[arp[i]]+12,next,1.6,.05);
 if(i===0||i===4)tone(c[0]-12,next,BEAT*4,.06,'sine');
 const m=melody[step%32];if(m)bell(m+12,next,2.2,.07);
 next+=BEAT;step++;}}
function start(){if(!ctx)setup();ctx.resume();if(timer)return;next=ctx.currentTime+.1;timer=setInterval(schedule,100);schedule();master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.9,ctx.currentTime,.8);on=true;ui();}
function stop(){if(!ctx)return;on=false;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>{if(!on){clearInterval(timer);timer=null;}},900);ui();}
function chime(){if(!on)return;const t=ctx.currentTime;bell(84,t,.9,.08);bell(88,t+.09,1.1,.07);}
const btn=document.createElement('button');btn.type='button';btn.className='bgm-toggle';btn.innerHTML='<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="bgm-label"></span>';
function ui(){btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',on?'关闭背景音乐':'打开背景音乐');btn.querySelector('.bgm-label').textContent=on?'音乐开':'音乐关';}
function save(v){pref=v;try{localStorage.setItem(KEY,v);}catch{}}
btn.addEventListener('click',()=>{if(on){stop();save('off');}else{start();save('on');}});
document.querySelector('header')?.appendChild(btn);ui();
document.addEventListener('click',e=>{if(e.target.closest('[data-action="start"]')&&pref!=='off'&&!on)start();if(e.target.closest('[data-answer]'))chime();});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else if(on)ctx.resume();});
window.heartBgm={get playing(){return on},get state(){return ctx?ctx.state:'idle'}};
})();
