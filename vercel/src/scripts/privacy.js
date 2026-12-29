(function(){
  var secs={en:document.getElementById('en'),tr:document.getElementById('tr')},sel=document.getElementById('langSel'),back=document.getElementById('back');
  function set(l){
    if(!secs[l])l='tr';
    for(var k in secs)secs[k].hidden=(k!==l);
    document.documentElement.lang=l;
    sel.value=l;
    back.textContent=l==='tr'?'← Siteye dön':'← Back to site';
    document.title=l==='tr'?'Aydınlatma Metni – Arctic Dynamics':'Privacy Notice – Arctic Dynamics';
  }
  sel.addEventListener('change',function(){set(sel.value);history.replaceState(null,'','#'+sel.value);try{localStorage.setItem('arctic-lang',sel.value)}catch(e){}});
  var saved=null;try{saved=localStorage.getItem('arctic-lang')}catch(e){}
  set(location.hash==='#en'?'en':location.hash==='#tr'?'tr':(saved||'tr'));
})();
