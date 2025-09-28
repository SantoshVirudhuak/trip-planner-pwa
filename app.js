
// Register service worker
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/service-worker.js').catch(()=>{});
}

// Utilities
const qs = sel => document.querySelector(sel);
const qsa = sel => Array.from(document.querySelectorAll(sel));

// Load/save state
const STORAGE_KEY = 'trip_planner_state_v1';
function loadState(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }catch(e){return{};} }
function saveState(s){ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }

let state = loadState();
if(!state.cards) state.cards = {};

// initialize cards
function initCards(){
  qsa('.stop-card').forEach(card => {
    const id = card.getAttribute('data-card-id');
    const chk = card.querySelector('.chk');
    const sel = card.querySelector('.status-select');
    // restore state
    const saved = state.cards[id] || {};
    if(saved.done) chk.checked = true;
    if(saved.status) sel.value = saved.status;
    // reflect checkbox -> status
    chk.addEventListener('change', ()=>{
      const done = chk.checked;
      state.cards[id] = state.cards[id] || {};
      state.cards[id].done = done;
      if(done){ state.cards[id].status = 'done'; sel.value = 'done'; }
      else { if(state.cards[id].status === 'done') state.cards[id].status = 'planned'; sel.value = state.cards[id].status || 'planned'; }
      saveState(state); updateProgress();
    });
    sel.addEventListener('change', ()=>{
      const v = sel.value;
      state.cards[id] = state.cards[id] || {};
      state.cards[id].status = v;
      if(v === 'done'){ state.cards[id].done = true; chk.checked = true; } else { state.cards[id].done = false; chk.checked = false; }
      saveState(state); updateProgress();
    });
  });
  updateProgress();
}

// progress bar
function updateProgress(){
  const cards = qsa('.stop-card');
  const total = cards.length;
  let done = 0;
  cards.forEach(c=>{ const id = c.getAttribute('data-card-id'); if(state.cards[id] && state.cards[id].done) done++; });
  const pct = total ? Math.round((done/total)*100) : 0;
  qs('#progressFill').style.width = pct + '%';
}

// navigation intent wiring
qsa('.nav-btn').forEach(btn=>{
  const q = btn.getAttribute('data-query');
  btn.addEventListener('click',(e)=>{
    const intent = 'google.navigation:q=' + encodeURIComponent(q);
    window.location.href = intent;
    setTimeout(()=>{ if(document.visibilityState === 'visible'){ window.open('https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q), '_blank'); } },700);
  });
});

// search & filter
qs('#search').addEventListener('input',(e)=>{
  const v = e.target.value.toLowerCase();
  qsa('.stop-card').forEach(card=>{
    const text = card.innerText.toLowerCase();
    card.style.display = text.includes(v) ? '' : 'none';
  });
});
qs('#filter').addEventListener('change',(e)=>{
  const v = e.target.value;
  qsa('.stop-card').forEach(card=>{
    const status = (card.getAttribute('data-status')||'').toLowerCase();
    if(v === 'all') card.style.display = '';
    else if(v === 'done') { const id = card.getAttribute('data-card-id'); const s = state.cards[id] && state.cards[id].done; card.style.display = s ? '' : 'none'; }
    else card.style.display = status.includes(v) ? '' : 'none';
  });
});

// clear button
qs('#clear').addEventListener('click', ()=>{
  if(!confirm('Clear all completed items?')) return;
  Object.keys(state.cards).forEach(k=>{ if(state.cards[k].done){ state.cards[k].done=false; state.cards[k].status='planned'; } });
  saveState(state);
  // refresh UI
  qsa('.chk').forEach(c=>c.checked=false);
  qsa('.status-select').forEach(s=>s.value='planned');
  updateProgress();
});

// init save on unload
window.addEventListener('beforeunload', ()=> saveState(state));

// init
initCards();
