
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/service-worker.js').catch(err=>console.warn('SW registration failed',err));
}
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('installBtn');
  if(btn) btn.style.display = 'inline-block';
});
function promptInstall(){
  if(!deferredPrompt) return alert('Install prompt not available — use browser menu -> Add to Home screen.');
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(choice => {
    deferredPrompt = null;
    document.getElementById('installBtn').style.display = 'none';
  });
}
const qrEl = document.getElementById('qr');
if(qrEl) qrEl.innerHTML = '<img src="https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=' + encodeURIComponent(location.href) + '" style="width:100%;height:100%;border-radius:8px" alt="qr" />';
document.querySelectorAll('a[data-query]').forEach(a=>{
  const q = a.getAttribute('data-query');
  a.href = 'google.navigation:q=' + encodeURIComponent(q);
  a.addEventListener('click', ()=>{
    setTimeout(()=>{
      if(document.visibilityState === 'visible'){
        window.open('https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q), '_blank');
      }
    },700);
  });
});
