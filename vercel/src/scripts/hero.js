const hero=document.getElementById('hero'),stage=document.getElementById('orbitStage'),logoButton=document.getElementById('logoAura'),hint=document.getElementById('interactHint'),heroGlow=document.getElementById('heroGlow'),starField=document.getElementById('starField');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let heroSeen=true;

// Logoya tiklama: yorunge vurgusu ve kisa bir isik sacilmasi
function wakeArctic(){const on=logoButton.classList.toggle('activated');hero.classList.toggle('activated',on);logoButton.setAttribute('aria-pressed',on);hint.classList.toggle('is-on',on);hint.innerHTML=on?'<span class="hintSpark">✦</span> Yörünge aktif · kontrol sende':'<span class="hintSpark">✦</span> Yıldızlar uyanıp sönüyor · dokunarak da deneyin'}
logoButton.addEventListener('click',()=>{
  wakeArctic();
  if(reduceMotion)return;
  for(let i=0;i<16;i++){const spark=document.createElement('i'),a=Math.PI*2*i/16,d=150+Math.random()*130;spark.className='sparkBurst';spark.style.setProperty('--dx',`${Math.cos(a)*d}px`);spark.style.setProperty('--dy',`${Math.sin(a)*d}px`);stage.appendChild(spark);spark.addEventListener('animationend',()=>spark.remove(),{once:true})}
});

// Yildizlar: konumlar yuzde ile verildigi icin imlece uzaklik olcum yapmadan hesaplanir
const starPoints=[[7,18,18,-12],[15,74,25,18],[27,12,14,8],[42,88,19,-15],[52,16,12,20],[67,13,20,-10],[89,21,17,15],[94,53,12,-14],[83,82,24,12],[70,90,14,-20],[55,75,16,13],[11,47,12,9],[31,61,20,-12],[92,77,16,14],[48,41,11,18],[4,85,12,20],[77,39,13,-18],[36,27,11,16]];
const stars=starPoints.map((v,i)=>{const b=document.createElement('button');b.type='button';b.className='logoStar';b.setAttribute('aria-label','Arctic yıldızını parlat');b.style.setProperty('--sx',v[0]+'%');b.style.setProperty('--sy',v[1]+'%');b.style.setProperty('--ss',v[2]+'px');b.style.setProperty('--sr',v[3]+'deg');b.style.setProperty('--st',(2.6+i%5*.55)+'s');b.style.setProperty('--sd',(-i*.83)+'s');b.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 C53 35 58 43 84 50 C58 57 53 65 50 100 C47 65 42 57 16 50 C42 43 47 35 50 0 Z"/></svg>';b.addEventListener('click',()=>b.classList.toggle('pinned'));starField.appendChild(b);return b});

// Imlec: olaylar kare basina bir kez, once okuma sonra yazma sirasiyla islenir
const heroActions=document.querySelector('.heroActions'),mouse={x:-1000,y:-1000};
let pointer=null,pointerFrame=0,parallaxX=0,parallaxY=0,scrollX_=0,scrollY_=0;
function placeStage(){stage.style.transform=`translate(${(parallaxX+scrollX_).toFixed(1)}px,${(parallaxY+scrollY_).toFixed(1)}px)`}
function applyPointer(){
  pointerFrame=0;
  if(!pointer||!heroSeen)return;
  const {x,y,inside}=pointer,h=hero.getBoundingClientRect(),r=stage.getBoundingClientRect(),ar=heroActions.getBoundingClientRect();
  if(innerWidth>850&&!reduceMotion){
    const lx=Math.max(-.6,Math.min(1.6,(x-r.left)/r.width))-.5,ly=Math.max(-.6,Math.min(1.6,(y-r.top)/r.height))-.5;
    parallaxX=(x/innerWidth-.5)*26;parallaxY=(y/innerHeight-.5)*20;placeStage();
    logoButton.style.transform=`perspective(950px) rotateX(${(-ly*8).toFixed(2)}deg) rotateY(${(lx*10).toFixed(2)}deg) translate(${(lx*7).toFixed(1)}px,${(ly*18).toFixed(1)}px)`;
    heroGlow.style.transform=`translate(${(x-h.left-h.width*.72).toFixed(0)}px,${(y-h.top-h.height*.45).toFixed(0)}px)`;
  }
  const over=inside&&x>=ar.left&&x<=ar.right&&y>=ar.top&&y<=ar.bottom;
  mouse.x=inside?x-h.left:-1000;mouse.y=inside?y-h.top:-1000;
  starField.classList.toggle('actionsHover',over);
  stars.forEach((b,i)=>{if(over)b.classList.remove('lit','pinned');else b.classList.toggle('lit',inside&&Math.hypot(mouse.x-h.width*starPoints[i][0]/100,mouse.y-h.height*starPoints[i][1]/100)<180)});
}
function queuePointer(e,inside){pointer={x:e.clientX,y:e.clientY,inside};if(!pointerFrame)pointerFrame=requestAnimationFrame(applyPointer)}
window.addEventListener('pointermove',e=>{if(heroSeen)queuePointer(e,hero.contains(e.target))},{passive:true});
hero.addEventListener('pointerleave',e=>queuePointer(e,false));

// Kaydirma: bolum gecislerini destekleyen tarayicida CSS (scroll-slices) yapar, burasi yalnizca yedektir
const zoomTargets=window.CSS&&CSS.supports('animation-timeline: view()')||reduceMotion?[]:[...document.querySelectorAll('main>section:not(.hero):not(#workflow) .wrap')];
const progressBar=document.getElementById('progress'),platformSection=document.getElementById('platform');
let scrollFrame=false,headlineShift='';
function syncScrollMotion(){
  const max=document.documentElement.scrollHeight-innerHeight,p=Math.min(1,scrollY/Math.max(1,hero.offsetHeight)),pr=platformSection.getBoundingClientRect();
  const zooms=zoomTargets.map(el=>{const r=el.getBoundingClientRect();return .92+Math.max(0,1-Math.abs(r.top+r.height/2-innerHeight*.5)/(innerHeight*.82))*.08});
  progressBar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
  if(!reduceMotion&&p<1){scrollX_=-Math.min(innerWidth*.035,44)*p;scrollY_=-10*p;placeStage()}
  zoomTargets.forEach((el,i)=>{el.style.scale=zooms[i].toFixed(3)});
  const shift=Math.round(Math.max(0,Math.min(1,(innerHeight-pr.top)/(innerHeight+pr.height)))*100)+'%';
  if(shift!==headlineShift){headlineShift=shift;platformSection.style.setProperty('--headline-shift',shift)}
}
window.addEventListener('scroll',()=>{if(!scrollFrame){scrollFrame=true;requestAnimationFrame(()=>{syncScrollMotion();scrollFrame=false})}},{passive:true});
syncScrollMotion();

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(x=>io.observe(x));
document.getElementById('mobileToggle').addEventListener('click',()=>{let m=document.getElementById('mobileNav'),b=document.getElementById('mobileToggle'),open=m.classList.toggle('open');b.setAttribute('aria-expanded',open);b.textContent=open?'×':'☰'});

// Buz tanecikleri: saniyede en fazla 30 kare cizilir; alt kenarda maske yerine saydamlikla soner
const canvas=document.getElementById('iceCanvas'),ctx=canvas.getContext('2d');
let dots=[],cw=0,ch=0,iceFrame=0,iceLast=0;
function sizeCanvas(){
  const w=hero.offsetWidth,h=hero.offsetHeight;if(w===cw&&h===ch)return;
  const dpr=Math.min(devicePixelRatio||1,1.25);cw=w;ch=h;canvas.width=cw*dpr;canvas.height=ch*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  dots=Array.from({length:Math.min(45,Math.floor(cw/24))},()=>({x:Math.random()*cw,y:Math.random()*ch,vx:(Math.random()-.5)*.34,vy:(Math.random()-.5)*.34,r:Math.random()*1.35+.35}));
}
function drawIce(now){
  iceFrame=0;if(!heroSeen||reduceMotion)return;
  iceFrame=requestAnimationFrame(drawIce);
  if(now-iceLast<30)return;iceLast=now;
  ctx.clearRect(0,0,cw,ch);ctx.lineWidth=.65;
  for(let i=0;i<dots.length;i++){
    const a=dots[i];a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>cw)a.vx*=-1;if(a.y<0||a.y>ch)a.vy*=-1;
    const md=Math.hypot(a.x-mouse.x,a.y-mouse.y)||1,near=md<150,fade=Math.max(0,Math.min(1,(ch-a.y)/(ch*.3)));
    if(near){a.x+=(a.x-mouse.x)/md*.3;a.y+=(a.y-mouse.y)/md*.3}
    ctx.beginPath();ctx.arc(a.x,a.y,a.r+(near?.35:0),0,Math.PI*2);ctx.fillStyle=near?`rgba(130,238,238,${.8*fade})`:`rgba(143,184,229,${.42*fade})`;ctx.fill();
    for(let j=i+1;j<dots.length;j++){const b=dots[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;if(d2<12544){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(107,174,220,${(1-Math.sqrt(d2)/112)*.13*fade})`;ctx.stroke()}}
  }
}
function wakeIce(){if(!iceFrame&&heroSeen&&!reduceMotion)iceFrame=requestAnimationFrame(drawIce)}
new ResizeObserver(sizeCanvas).observe(hero);
new IntersectionObserver(e=>{heroSeen=e[e.length-1].isIntersecting;wakeIce()}).observe(hero);
sizeCanvas();wakeIce();
