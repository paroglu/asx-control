const $ = (id) => document.getElementById(id);
const state = { locked: true, lights: false, battery: 12.6, fuel: 68, temp: 24 };
const cfg = window.ASX_CONFIG;
let toastTimer;

function toast(message){
  const el = $('toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove('show'), 2200);
}
function nowLabel(){ return new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit'}).format(new Date()); }
function addActivity(title, detail){
  const li=document.createElement('li');
  li.innerHTML=`<span class="activity-dot"></span><div><b>${title}</b><small>${detail}</small></div><time>${nowLabel()}</time>`;
  $('activityList').prepend(li);
  while($('activityList').children.length>5) $('activityList').lastElementChild.remove();
}
function render(){
  $('battery').textContent=`${state.battery.toFixed(1)} V`;
  $('fuel').textContent=`${state.fuel}%`; $('temp').textContent=`${state.temp}°C`;
  $('lockLabel').textContent=state.locked?'Kilitli':'Kilit açık';
  $('lockBtn').classList.toggle('active',state.locked);
  $('lockBtn').querySelector('small').textContent=state.locked?'Dokun: kilidi aç':'Dokun: kilitle';
  $('lightsHint').textContent=state.lights?'Açık':'Kapalı';
  $('lightsBtn').classList.toggle('active',state.lights);
  $('connectionText').textContent=cfg.demoMode?'Demo bağlı':'Gateway';
}
async function callGateway(command, payload={}){
  if(cfg.demoMode){ await new Promise(r=>setTimeout(r,260)); return {ok:true,demo:true}; }
  if(!cfg.apiBase || !cfg.apiToken) throw new Error('Gateway ayarları eksik');
  const res=await fetch(`${cfg.apiBase.replace(/\/$/,'')}/api/command`,{
    method:'POST', headers:{'content-type':'application/json','authorization':`Bearer ${cfg.apiToken}`},
    body:JSON.stringify({command,payload,timestamp:new Date().toISOString()})
  });
  if(!res.ok) throw new Error(`Gateway hatası (${res.status})`);
  return res.json();
}
async function runCommand(command){
  try{
    if(command==='lock'){
      const next=!state.locked; await callGateway(next?'lock':'unlock'); state.locked=next;
      addActivity(next?'Araç kilitlendi':'Araç kilidi açıldı',cfg.demoMode?'Demo komutu':'Gateway komutu'); toast(next?'Araç kilitlendi':'Kilit açıldı');
    }
    if(command==='lights'){
      const next=!state.lights; await callGateway(next?'parking_lights_on':'parking_lights_off'); state.lights=next;
      addActivity(`Park ışıkları ${next?'açıldı':'kapatıldı'}`,cfg.demoMode?'Demo komutu':'Gateway komutu'); toast(`Işıklar ${next?'açık':'kapalı'}`);
    }
    if(command==='locate'){
      await callGateway('locate'); addActivity('Aracı bul komutu','Kısa ışık sinyali'); toast('Aracı bul komutu gönderildi');
    }
    render();
  }catch(e){ toast(e.message); addActivity('Komut başarısız',e.message); }
}
async function refreshStatus(){
  try{
    if(!cfg.demoMode && cfg.apiBase && cfg.apiToken){
      const res=await fetch(`${cfg.apiBase.replace(/\/$/,'')}/api/status`,{headers:{authorization:`Bearer ${cfg.apiToken}`}});
      if(!res.ok) throw new Error(`Durum hatası (${res.status})`);
      Object.assign(state, await res.json());
    }else{
      state.battery=Math.max(12.2,Math.min(12.8,state.battery+(Math.random()-.5)*.08));
    }
    $('lastUpdate').textContent=`Son güncelleme ${nowLabel()}`; render(); toast('Araç durumu güncellendi');
  }catch(e){ toast(e.message); }
}

document.querySelectorAll('[data-command]').forEach(btn=>btn.addEventListener('click',()=>runCommand(btn.dataset.command)));
$('startBtn').addEventListener('click',()=>toast('Motor çalıştırma güvenlik nedeniyle devre dışı'));
$('refreshBtn').addEventListener('click',refreshStatus);
$('settingsBtn').addEventListener('click',()=>{
  $('apiBase').value=cfg.apiBase; $('apiToken').value=cfg.apiToken; $('demoMode').checked=cfg.demoMode; $('settingsDialog').showModal();
});
$('saveSettings').addEventListener('click',(e)=>{
  e.preventDefault();
  cfg.apiBase=$('apiBase').value.trim(); cfg.apiToken=$('apiToken').value.trim(); cfg.demoMode=$('demoMode').checked;
  localStorage.setItem('asx_api_base',cfg.apiBase); localStorage.setItem('asx_api_token',cfg.apiToken); localStorage.setItem('asx_demo_mode',String(cfg.demoMode));
  $('settingsDialog').close(); render(); toast('Ayarlar kaydedildi');
});
render();
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
