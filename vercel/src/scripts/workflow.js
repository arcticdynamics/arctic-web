const flowVisuals=[`<div class="artifactHead"><span>GÖREV BRİFİ / YENİ</span><span class="artifactStatus"><i></i> KAPSAM HAZIR</span></div><div class="scopeArtifact"><div class="scopeBrief">“<em>Kimlik doğrulama akışını</em> incele, testleri ekle. Onaysız dosya değiştirme.”</div><div class="scopePills"><span>./src/auth</span><span>READ + TEST</span><span>REVIEW: ON</span></div></div>`,
`<div class="artifactHead"><span>UYGULAMA PLANI</span><span class="artifactStatus"><i></i> ONAY BEKLİYOR</span></div><div class="planSteps"><div class="planStep"><i></i><b>İz sür</b>Auth çağrılarını bul</div><div class="planStep"><i></i><b>Test kur</b>Mevcut davranışı doğrula</div><div class="planStep"><i></i><b>Öner</b>Değişiklikleri göster</div></div>`,
`<div class="artifactHead"><span>LOCAL RUNTIME</span><span class="artifactStatus"><i></i> ÇALIŞIYOR</span></div><div class="runArtifact"><div class="runCore">LOCAL</div><div class="runDetails"><b>İzinli çalışma alanı</b><p>./src/auth &nbsp; · &nbsp; dosyalar cihazda &nbsp; · &nbsp; ağ erişimi kapalı</p><div class="runBar"><i></i></div><div class="runtimePills"><span>MODEL / ON-DEVICE</span><span>TOOLS / APPROVED</span></div></div></div>`,
`<div class="artifactHead"><span>DEĞİŞİKLİK ÖN İZLEMESİ</span><span class="artifactStatus"><i></i><span id="reviewState">İNCELEMEDE</span></span></div><div class="reviewArtifact"><div class="diffLines"><div class="diffRow"><span>＋</span><em>auth/session.ts</em> <span>+ 18 satır</span></div><div class="diffRow"><span>＋</span><em>auth/session.test.ts</em> <span>+ 6 test</span></div><div class="diffRow"><span>✓</span><em>test suite</em> başarılı</div></div><div class="reviewActions"><button type="button" id="approveDemo">Ön izlemede onayla</button><button type="button" id="reviseDemo">Düzenle</button></div></div>`];
const flowSteps={{json site.workflow}}.map((step,i)=>({...step,visual:flowVisuals[i]}));const processConsole=document.getElementById('processConsole'),flowNodes=[...document.querySelectorAll('.flowNode')],flowCursor=document.getElementById('flowCursor'),flowTrack=document.getElementById('flowPathActive'),flowScrubber=document.getElementById('flowScrubber'),flowViewport=document.getElementById('routeViewport');const processSection=document.querySelector(".processSection");let currentFlowStep=0;
// Rota ekran pikselinde cizilir; yildiz ayni egrinin uzerinde (transform ile) ilerler ve tam dugumde durur
const flowMap=document.querySelector('.flowMap'),flowPaths=[...flowMap.querySelectorAll('path')],flowShapes=flowPaths.map(p=>p.getAttribute('d')),flowNodeX=[82,315,555,845],flowStill=matchMedia('(prefers-reduced-motion: reduce)').matches;
let flowSamples=[],flowStops=[0,0,0,0],flowLength=0,flowAt=0,flowMove=null,flowTrackMove=null;
function flowPoint(len){const t=Math.max(0,Math.min(1,len/flowLength))*(flowSamples.length-1),i=Math.min(flowSamples.length-2,Math.floor(t)),a=flowSamples[i],b=flowSamples[i+1],k=t-i;return `translate(${(a.x+(b.x-a.x)*k).toFixed(1)}px,${(a.y+(b.y-a.y)*k).toFixed(1)}px)`}
function measureFlow(w,h){
  if(!w||!h)return;
  flowMap.setAttribute('viewBox',`0 0 ${w} ${h}`);
  flowPaths.forEach((p,i)=>p.setAttribute('d',flowShapes[i].replace(/([\d.]+) ([\d.]+)/g,(_,x,y)=>`${(x*w/1000).toFixed(2)} ${(y*h/320).toFixed(2)}`)));
  flowLength=flowTrack.getTotalLength();
  flowSamples=Array.from({length:121},(_,i)=>flowTrack.getPointAtLength(flowLength*i/120));
  flowStops=flowNodeX.map(x=>{const px=x*w/1000,i=flowSamples.findIndex(p=>p.x>px);if(i<1)return 0;const a=flowSamples[i-1].x;return flowLength*(i-1+(px-a)/(flowSamples[i].x-a))/120});
  flowStops[3]=flowLength;
  flowTrack.style.strokeDasharray=flowLength;
  placeFlowCursor(currentFlowStep,false);
}
function placeFlowCursor(i,animate=true){
  if(!flowLength)return;
  const to=flowStops[i],running=flowMove&&flowMove.playState==='running',from=running?flowMove.from+(flowMove.to-flowMove.from)*(flowMove.effect.getComputedTiming().progress??1):flowAt;
  flowMove?.cancel();flowTrackMove?.cancel();flowMove=flowTrackMove=null;flowAt=to;
  flowCursor.style.transform=flowPoint(to);flowTrack.style.strokeDashoffset=flowLength-to;
  if(!animate||flowStill||Math.abs(to-from)<1)return;
  const timing={duration:900,easing:'cubic-bezier(.45,.05,.25,1)'};
  flowMove=flowCursor.animate(Array.from({length:25},(_,k)=>({transform:flowPoint(from+(to-from)*k/24)})),timing);flowMove.from=from;flowMove.to=to;
  flowTrackMove=flowTrack.animate({strokeDashoffset:[flowLength-from,flowLength-to]},timing);
}
// En uzun asamanin yuksekligi bastan ayrilir; asama degisince sayfa oynamaz
const flowOutput=document.querySelector('.flowOutput');let flowOutputWidth=0;
function reserveFlowHeight(){
  const width=flowOutput.offsetWidth;if(!width||width===flowOutputWidth)return;flowOutputWidth=width;
  const probe=flowOutput.cloneNode(true),part=id=>probe.querySelector('#'+id);
  probe.style.cssText=`position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:${width}px`;
  const title=part('flowTitle'),text=part('flowDescription'),art=part('flowArtifact');
  probe.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  flowOutput.parentElement.appendChild(probe);
  const height=Math.max(...flowSteps.map(step=>{title.textContent=step.title;text.textContent=step.description;art.innerHTML=step.visual;return probe.offsetHeight}));
  probe.remove();flowOutput.style.minHeight=height+'px';
}
new ResizeObserver(e=>{const r=e[0].contentRect;measureFlow(r.width,r.height);reserveFlowHeight()}).observe(flowViewport);
function selectFlowStep(i){i=Math.max(0,Math.min(3,Math.round(i)));currentFlowStep=i;processConsole.dataset.step=i;processSection.dataset.step=i;flowNodes.forEach((b,n)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-pressed',n===i?'true':'false')});flowScrubber.value=String(i);flowScrubber.setAttribute('aria-valuetext',`Faz ${i+1}: ${flowSteps[i].tag.toLocaleLowerCase('tr-TR')}`);document.getElementById('flowCount').innerHTML=`FAZ 0${i+1} <i>—</i> 04`;document.getElementById('flowEyebrow').innerHTML=`FAZ 0${i+1} <span>·</span> ${flowSteps[i].tag}`;document.getElementById('flowTitle').textContent=flowSteps[i].title;document.getElementById('flowDescription').textContent=flowSteps[i].description;document.getElementById('flowSignalText').textContent=flowSteps[i].signal;const copy=document.getElementById('flowCopy'),art=document.getElementById('flowArtifact');copy.classList.remove('changing');art.classList.remove('changing');void art.offsetWidth;art.innerHTML=flowSteps[i].visual;copy.classList.add('changing');art.classList.add('changing');placeFlowCursor(i);document.getElementById('flowNext').innerHTML=i===3?'BAŞA DÖN <span>↺</span>':'SONRAKİ <span>↗</span>'}flowNodes.forEach(b=>b.addEventListener('click',()=>selectFlowStep(+b.dataset.step)));flowScrubber.addEventListener('input',()=>selectFlowStep(+flowScrubber.value));document.getElementById('flowNext').addEventListener('click',()=>selectFlowStep((currentFlowStep+1)%4));let draggingFlow=false;flowViewport.addEventListener('pointerdown',e=>{if(e.target.closest('.flowNode'))return;draggingFlow=true;flowViewport.setPointerCapture(e.pointerId);flowFromPointer(e)});flowViewport.addEventListener('pointermove',e=>{if(draggingFlow)flowFromPointer(e)});flowViewport.addEventListener('pointerup',()=>draggingFlow=false);flowViewport.addEventListener('pointercancel',()=>draggingFlow=false);function flowFromPointer(e){const r=flowViewport.getBoundingClientRect(),p=(e.clientX-r.left)/r.width,positions=[.082,.315,.555,.845];let nearest=0,best=Infinity;positions.forEach((x,i)=>{const d=Math.abs(p-x);if(d<best){best=d;nearest=i}});selectFlowStep(nearest)}document.getElementById('flowArtifact').addEventListener('click',e=>{if(e.target.id==='approveDemo'){document.getElementById('reviewState').textContent='ONAYLANDI';e.target.textContent='Ön izleme onaylandı';e.target.classList.add('reviewApproved')}if(e.target.id==='reviseDemo'){selectFlowStep(1)}});requestAnimationFrame(()=>{selectFlowStep(0)});
