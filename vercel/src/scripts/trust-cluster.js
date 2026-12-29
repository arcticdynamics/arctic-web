// Yildiz kumesi: merkezde yogun, kenarlara dogru seyrek. 2820 yildiz, saydamliga gore gruplanip birkac tek yola cizilir;
// her yildiz ayri eleman olunca tarayici her karede binlerce katmani yeniden diziyordu.
(()=>{const host=document.getElementById('trustCluster'),particles=document.getElementById('starParticles'),dust=document.getElementById('starDust'),haze=document.getElementById('starHaze');if(!host||!particles||!dust||!haze)return;
const controlSection=host.closest('.controlSection');if(controlSection){if('IntersectionObserver'in window){const enterObserver=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){controlSection.classList.add('is-inview');enterObserver.disconnect()}},{threshold:.12});enterObserver.observe(controlSection)}else controlSection.classList.add('is-inview')}
const center={x:450,y:214},NS='http://www.w3.org/2000/svg';let seed=193071;
const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},normal=()=>{let n=0;for(let i=0;i<6;i++)n+=random();return n-3},uniformPoint=()=>({x:random()*900,y:random()*430}),radialDistance=(x,y)=>Math.sqrt(((x-center.x)/450)**2+((y-center.y)/215)**2);
const add=(parent,tag,attrs)=>{const el=document.createElementNS(NS,tag);for(const k in attrs)el.setAttribute(k,attrs[k]);parent.appendChild(el)};
const groups=()=>{const map=new Map();return{put(cls,opacity,d){const key=cls+'|'+Math.max(.03,Math.round(opacity*20)/20);map.set(key,(map.get(key)||'')+d)},flush(parent){map.forEach((d,key)=>{const [cls,opacity]=key.split('|');add(parent,'path',{class:cls,'fill-opacity':opacity,d})})}}};
add(haze,'ellipse',{cx:center.x,cy:center.y,rx:365,ry:195,class:'clusterNebula'});
const dustGroups=groups();
for(let i=0;i<2200;i++){const p=random()<.06?uniformPoint():{x:center.x+normal()*165,y:center.y+normal()*88},opacity=Math.max(.018,.5-Math.min(1.8,radialDistance(p.x,p.y))*.27+random()*.08),r=(.32+random()*.95).toFixed(2);random();random();dustGroups.put(i%29===0?'dustStar bright':'dustStar',opacity,`M${(p.x-r).toFixed(1)} ${p.y.toFixed(1)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`)}
dustGroups.flush(dust);
const starGroups=groups();
for(let i=0;i<620;i++){const p=random()<.08?uniformPoint():{x:center.x+normal()*108,y:center.y+normal()*72},dx=p.x-center.x,dy=p.y-center.y;if(Math.hypot(dx,dy)<64){const angle=Math.atan2(dy,dx),radius=68+random()*18;p.x=center.x+Math.cos(angle)*radius;p.y=center.y+Math.sin(angle)*radius}
const s=i%23===0?2.8+random()*1.5:1+random()*1.4,opacity=Math.max(.07,.88-Math.min(2,radialDistance(p.x,p.y))*.4),n=v=>(v*s).toFixed(2);random();random();random();
starGroups.put('starParticle',opacity,`M${p.x.toFixed(1)} ${(p.y-2.4*s).toFixed(2)}c${n(.55)} ${n(1.3)} ${n(.95)} ${n(1.85)} ${n(2.4)} ${n(2.4)}c${n(-1.45)} ${n(.55)} ${n(-1.85)} ${n(1.3)} ${n(-2.4)} ${n(2.4)}c${n(-.55)} ${n(-1.3)} ${n(-.95)} ${n(-1.85)} ${n(-2.4)} ${n(-2.4)}c${n(1.45)} ${n(-.55)} ${n(1.85)} ${n(-1.3)} ${n(2.4)} ${n(-2.4)}Z`)}
starGroups.flush(particles);
host.removeAttribute('data-expanded');host.querySelectorAll('.constellationFact').forEach(b=>{b.tabIndex=-1;b.setAttribute('aria-expanded','false')});
document.getElementById('clusterFooterText').textContent='Görünürlük, sınırlar ve son karar: Arctic’in üç temel ilkesi.';document.getElementById('clusterReset').hidden=true})();
