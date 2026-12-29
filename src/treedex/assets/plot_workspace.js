/* Keep React-owned nodes in place; only change their CSS grid coordinates. */
(() => {
  'use strict';
  const positions = new Map();
  let area, observer, active, lastOrder = '', frame = 0;
  const cards = () => [...(area?.querySelectorAll(':scope > .managed-plot-card') || [])];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const overlaps = (a,b) => a.x < b.x+b.w && b.x < a.x+a.w && a.y < b.y+b.h && b.y < a.y+a.h;
  function place(p, occupied) {
    while (occupied.some(q => overlaps(p,q))) p.y++;
    return p;
  }
  function notify() {
    if (!frame) frame = requestAnimationFrame(() => { frame=0; window.dispatchEvent(new Event('resize')); });
  }
  function layout(priority) {
    const nodes = cards(), occupied=[];
    const order = nodes.map(n=>n.dataset.plotId).join('|');
    const existing = nodes.filter(n=>positions.has(n.dataset.plotId));
    // Existing sidebar arrow actions retain their original ordering semantics.
    if (!active && lastOrder && order !== lastOrder && existing.length === nodes.length &&
        lastOrder.split('|').length === nodes.length && nodes.every(n=>lastOrder.split('|').includes(n.dataset.plotId))) {
      const slots = nodes.map(n=>({...positions.get(n.dataset.plotId)})).sort((a,b)=>a.y-b.y||a.x-b.x);
      nodes.forEach((n,i)=>positions.set(n.dataset.plotId,slots[i]));
    }
    lastOrder=order;
    const sorted = [...nodes].sort((a,b)=> (a.dataset.plotId===priority?-1:b.dataset.plotId===priority?1:0));
    for (const n of sorted) {
      const id=n.dataset.plotId;
      let p=positions.get(id);
      if (!p) {
        const h=Math.max(5,Math.min(14,Math.floor((area.clientHeight-12)/56)));
        p={x:0,y:0,w:12,h};
      }
      p=place({...p},occupied); occupied.push(p); positions.set(id,p);
      n.style.gridColumn=`${p.x+1} / span ${p.w}`;
      n.style.gridRow=`${p.y+1} / span ${p.h}`;
    }
    notify();
  }
  function mount() {
    const next=document.getElementById('main-plot-area');
    if (!next || next===area) return;
    observer?.disconnect(); area=next;
    observer=new MutationObserver(()=>layout(active?.id));
    observer.observe(area,{childList:true}); layout();
  }
  document.addEventListener('pointermove', e=>{
    const toggle=document.getElementById('toggle-plots-sidebar');
    if(toggle) toggle.classList.toggle('edge-visible',e.clientX>=window.innerWidth-26 || toggle.contains(e.target));
    if(!active || e.pointerId!==active.pointer) return;
    const a=active, dx=Math.round((e.clientX-a.cx)/a.unit), dy=Math.round((e.clientY-a.cy+area.scrollTop-a.scroll)/56);
    // Restore the original positions on each movement, preventing cumulative drift.
    for(const [id,p] of a.snapshot) positions.set(id,{...p});
    const p={...a.start};
    if(a.resize){p.w=clamp(p.w+dx,3,12-p.x);p.h=clamp(p.h+dy,4,40);}
    else {p.x=clamp(p.x+dx,0,12-p.w);p.y=Math.max(0,p.y+dy);}
    positions.set(a.id,p);layout(a.id);
  });
  document.addEventListener('pointerdown',e=>{
    const handle=e.target.closest('.managed-plot-heading,.plot-resize-handle');
    const card=handle?.closest('.managed-plot-card');
    if(!card||!area?.contains(card)||e.button!==0||active)return;
    const id=card.dataset.plotId, start=positions.get(id);if(!start)return;
    e.preventDefault();handle.setPointerCapture(e.pointerId);
    active={id,pointer:e.pointerId,cx:e.clientX,cy:e.clientY,scroll:area.scrollTop,unit:(area.clientWidth-12+8)/12,start:{...start},resize:handle.classList.contains('plot-resize-handle'),snapshot:new Map([...positions].map(([k,v])=>[k,{...v}])),card};
    card.classList.add('is-moving');
  });
  function finish(e){if(!active||(e&&e.pointerId!==active.pointer))return;active.card.classList.remove('is-moving');active=null;notify();}
  document.addEventListener('pointerup',finish);document.addEventListener('pointercancel',finish);document.addEventListener('lostpointercapture',finish);window.addEventListener('blur',()=>finish());
  new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});mount();
})();
