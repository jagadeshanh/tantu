// Keep large databases navigable by laying out a bounded neighbourhood off the UI thread.
(() => {
  const $er = s => document.querySelector(s);
  const dialog=$er('#er-dialog'), scroll=$er('#er-scroll'), space=$er('#er-space'), canvas=$er('#er-canvas');
  const db=$er('#er-db'), filter=$er('#er-filter'), picker=$er('#er-table'), status=$er('#er-status'), details=$er('#er-details'), empty=$er('#er-empty'), refresh=$er('#er-load');
  const ctx=canvas.getContext('2d'), limit=40, width=250, header=48, rowHeight=25, margin=32;
  const key=(schema,name)=>JSON.stringify([schema,name]);
  let connection, database, data={tables:[],links:[],note:''}, graph=null, entries=[], generation=0, frame=0, worker=null, focused='', selected='';
  let cache=new Map();
  function stopWorker() { if(worker) { worker.terminate(); worker=null; } }
  function requestDraw() { if(!frame) frame=requestAnimationFrame(()=>{frame=0;draw();}); }
  function options() {
    const text=filter.value.trim().toLocaleLowerCase(), fragment=document.createDocumentFragment();
    const placeholder=document.createElement('option'); placeholder.value=''; placeholder.textContent='Choose a table'; fragment.append(placeholder);
    for(const t of data.tables) if(`${t.schema}.${t.name}`.toLocaleLowerCase().includes(text)) {
      const option=document.createElement('option'); option.value=key(t.schema,t.name); option.textContent=`${t.schema}.${t.name}`; fragment.append(option);
    }
    picker.replaceChildren(fragment); if([...picker.options].some(o=>o.value===focused)) picker.value=focused;
  }
  function neighbourhood(root) {
    if(data.tables.length<=limit && !root) return data.tables;
    if(!root) return [];
    const byKey=new Map(data.tables.map(t=>[key(t.schema,t.name),t]));
    const adjacency=new Map();
    for(const e of data.links) { const a=key(e.schema,e.table), b=key(e.targetSchema,e.targetTable); if(!adjacency.has(a)) adjacency.set(a,new Set()); if(!adjacency.has(b)) adjacency.set(b,new Set()); adjacency.get(a).add(b); adjacency.get(b).add(a); }
    const queue=[root], seen=new Set(queue);
    for(let i=0;i<queue.length && queue.length<limit;i++) for(const next of adjacency.get(queue[i])||[]) { if(!seen.has(next) && queue.length<limit) { seen.add(next); queue.push(next); } }
    return queue.map(k=>byKey.get(k)).filter(Boolean);
  }
  async function fetchMetadata(t, token) {
    const id=key(t.schema,t.name); if(cache.has(id)) return cache.get(id);
    try { const r=await api.meta(connection,database,t.schema,t.name); if(token!==generation) return null; const result=r.ok ? {columns:r.columns||[]} : {columns:[],error:r.error}; cache.set(id,result); return result; }
    catch(e) { return {columns:[],error:e.message}; }
  }
  async function layout() {
    const token=++generation; stopWorker(); graph=null; entries=[]; requestDraw(); empty.hidden=false;
    const subset=neighbourhood(focused);
    if(!subset.length) { empty.textContent=data.tables.length ? 'Choose a focus table to explore its relationships.' : (data.note || 'No tables found.'); status.textContent=`${data.tables.length} entities · ${data.links.length} foreign-key columns${data.tables.length>limit?' · Choose a focus table':''}`; return; }
    empty.textContent='Loading table columns…'; status.textContent=`Preparing ${subset.length} tables…`;
    let next=0; const metadata=new Array(subset.length);
    await Promise.all(Array.from({length:Math.min(4,subset.length)},async()=>{ while(next<subset.length) { const i=next++; metadata[i]=await fetchMetadata(subset[i],token); if(token!==generation) return; } }));
    if(token!==generation || !dialog.open) return;
    const indexes=new Map(subset.map((t,i)=>[key(t.schema,t.name),i]));
    const links=data.links.filter(e=>indexes.has(key(e.schema,e.table))&&indexes.has(key(e.targetSchema,e.targetTable)));
    entries=subset.map((t,i)=>({ ...t, columns:[...(metadata[i]?.columns||[])], error:metadata[i]?.error }));
    // Preserve ports even when the metadata API cannot expose a column or a referenced primary key is implicit.
    for(const e of links) for(const [id,col] of [[indexes.get(key(e.schema,e.table)),e.column],[indexes.get(key(e.targetSchema,e.targetTable)),e.targetColumn||'(primary key)']]) {
      if(!entries[id].columns.some(c=>c.name===col)) entries[id].columns.push({name:col,type:'',unavailable:true});
    }
    const children=entries.map((t,i)=>{
      const ports=[]; t.columns.forEach((c,j)=>{ for(const side of ['WEST','EAST']) ports.push({id:`p${i}_${j}_${side}`,x:side==='WEST'?0:width,y:header+j*rowHeight+rowHeight/2,width:1,height:1,layoutOptions:{'org.eclipse.elk.port.side':side}}); });
      return {id:`n${i}`,width,height:header+Math.max(1,t.columns.length)*rowHeight+8,ports,layoutOptions:{'org.eclipse.elk.portConstraints':'FIXED_POS'}};
    });
    const edges=links.map((e,i)=>{ const parent=indexes.get(key(e.targetSchema,e.targetTable)), child=indexes.get(key(e.schema,e.table)); const pi=entries[parent].columns.findIndex(c=>c.name===(e.targetColumn||'(primary key)')), ci=entries[child].columns.findIndex(c=>c.name===e.column); return {id:`e${i}`,sources:[`p${parent}_${pi}_EAST`],targets:[`p${child}_${ci}_WEST`]}; });
    const input={id:'root',layoutOptions:{'elk.algorithm':'layered','elk.direction':'RIGHT','elk.edgeRouting':'ORTHOGONAL','elk.spacing.nodeNode':'45','elk.layered.spacing.nodeNodeBetweenLayers':'95','elk.layered.nodePlacement.strategy':'NETWORK_SIMPLEX','elk.padding':'[top=32,left=32,bottom=32,right=32]'},children,edges};
    empty.textContent='Arranging relationships…';
    worker=new Worker('er-layout-worker.js');
    worker.onmessage=event=>{
      if(token!==generation) return;
      stopWorker(); if(event.data.error) { empty.textContent=`Unable to arrange diagram: ${event.data.error}`; status.textContent='Layout failed'; return; }
      graph=event.data.result; empty.hidden=true; space.style.width=`${Math.max(scroll.clientWidth,graph.width+margin)}px`; space.style.height=`${Math.max(scroll.clientHeight,graph.height+margin)}px`; scroll.scrollTo(0,0);
      const failed=entries.filter(t=>t.error).length;
      status.textContent=`Showing ${entries.length} of ${data.tables.length} entities · ${links.length} foreign-key columns${failed?` · ${failed} column lists unavailable`:''}${data.note?' · '+data.note:''}${data.tables.length>limit?' · Choose a table to change focus':''}`;
      const focusedEntry=entries.find(t=>key(t.schema,t.name)===focused); if(focusedEntry) inspect(focusedEntry);
      requestDraw();
    };
    worker.onerror=event=>{ if(token===generation) { stopWorker(); empty.textContent=`Layout failed: ${event.message}`; status.textContent='Layout failed'; } };
    worker.postMessage({id:token,graph:input});
  }
  function draw() {
    const w=scroll.clientWidth,h=scroll.clientHeight,dpr=window.devicePixelRatio||1; if(!w||!h) return;
    canvas.width=Math.ceil(w*dpr); canvas.height=Math.ceil(h*dpr); canvas.style.width=`${w}px`; canvas.style.height=`${h}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h); if(!graph) return;
    const css=getComputedStyle(document.documentElement), color=n=>`rgb(${css.getPropertyValue(n).trim()})`, left=scroll.scrollLeft, top=scroll.scrollTop;
    ctx.save(); ctx.translate(-left,-top); ctx.lineWidth=1.5; ctx.strokeStyle=color('--c-muted'); ctx.fillStyle=color('--c-muted');
    for(const edge of graph.edges||[]) for(const section of edge.sections||[]) {
      const points=[section.startPoint,...(section.bendPoints||[]),section.endPoint];
      const intersects=points.some((p,i)=>i>0 && Math.max(p.x,points[i-1].x)>=left && Math.min(p.x,points[i-1].x)<=left+w && Math.max(p.y,points[i-1].y)>=top && Math.min(p.y,points[i-1].y)<=top+h);
      if(!intersects) continue;
      ctx.beginPath(); ctx.moveTo(points[0].x,points[0].y); for(const p of points.slice(1)) ctx.lineTo(p.x,p.y); ctx.stroke();
      const p=points[points.length-1], previous=points[points.length-2], angle=Math.atan2(p.y-previous.y,p.x-previous.x); ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-7*Math.cos(angle-.48),p.y-7*Math.sin(angle-.48)); ctx.lineTo(p.x-7*Math.cos(angle+.48),p.y-7*Math.sin(angle+.48)); ctx.closePath(); ctx.fill();
    }
    for(const node of graph.children||[]) {
      if(node.x+node.width<left||node.x>left+w||node.y+node.height<top||node.y>top+h) continue;
      const t=entries[Number(node.id.slice(1))]; ctx.fillStyle=color('--c-panel'); ctx.strokeStyle=key(t.schema,t.name)===selected?color('--c-accent'):color('--c-line'); ctx.lineWidth=key(t.schema,t.name)===selected?2:1;
      ctx.beginPath(); ctx.roundRect(node.x,node.y,node.width,node.height,8); ctx.fill(); ctx.stroke();
      ctx.fillStyle=color('--c-ink'); ctx.textBaseline='middle'; ctx.font='600 13px system-ui'; ctx.fillText(t.name,node.x+14,node.y+17,node.width-28);
      ctx.fillStyle=color('--c-muted'); ctx.font='11px system-ui'; ctx.fillText(t.schema,node.x+14,node.y+34,node.width-28);
      ctx.beginPath(); ctx.moveTo(node.x,node.y+header); ctx.lineTo(node.x+node.width,node.y+header); ctx.strokeStyle=color('--c-line'); ctx.stroke();
      if(!t.columns.length) { ctx.fillText(t.error?'Columns unavailable':'No columns',node.x+14,node.y+header+13,node.width-28); continue; }
      t.columns.forEach((c,i)=>{ const y=node.y+header+i*rowHeight+rowHeight/2; if(y<top-20||y>top+h+20) return; ctx.fillStyle=c.pk?color('--c-accent'):color('--c-ink'); ctx.font=c.pk?'600 11px system-ui':'12px system-ui'; ctx.fillText(`${c.pk?'PK  ':''}${c.name}`,node.x+14,y,node.width-90); ctx.fillStyle=color('--c-muted'); ctx.font='11px system-ui'; ctx.textAlign='right'; ctx.fillText(String(c.type||''),node.x+node.width-12,y,75); ctx.textAlign='left'; });
    }
    ctx.restore();
  }
  function inspect(t) {
    selected=key(t.schema,t.name); details.replaceChildren(); const h=document.createElement('h3'); h.textContent=`${t.schema}.${t.name}`; details.append(h);
    const addHeading=text=>{const e=document.createElement('h4');e.textContent=text;details.append(e);}; const add=text=>{const e=document.createElement('p');e.textContent=text;details.append(e);};
    addHeading('Columns'); if(t.error) add(`Unavailable: ${t.error}`); else if(!t.columns.length) add('No columns available.'); else for(const c of t.columns) add(`${c.pk?'PK · ':''}${c.name}${c.type?' · '+c.type:''}${c.unavailable?' · metadata unavailable':''}`);
    addHeading('Relationships'); const edges=data.links.filter(e=>(e.schema===t.schema&&e.table===t.name)||(e.targetSchema===t.schema&&e.targetTable===t.name)); if(!edges.length) add('No declared relationships.');
    for(const e of edges) add(`${e.schema}.${e.table}.${e.column} → ${e.targetSchema}.${e.targetTable}.${e.targetColumn||'(primary key)'}`); requestDraw();
  }
  async function loadDatabase() {
    if(!db.value) return; const token=++generation; stopWorker(); database=db.value; cache.clear(); focused=''; selected=''; graph=null; details.textContent='Select a table in the diagram to inspect its columns and relationships.'; empty.hidden=false; empty.textContent='Loading database metadata…'; status.textContent='Loading database metadata…'; refresh.disabled=true; requestDraw();
    try { const r=await api.erDiagram(connection,database); if(token!==generation||!dialog.open) return; if(!r.ok) throw Error(r.error); data=r; options(); await layout(); }
    catch(e) { if(token===generation) { data={tables:[],links:[],note:''}; empty.textContent=`Could not load diagram: ${e.message}`; status.textContent='Unable to load metadata'; } }
    finally { if(dialog.open) refresh.disabled=false; }
  }
  $er('#btn-er').addEventListener('click',async()=>{
    if(!S.activeConn||!S.connected.has(S.activeConn)) { notify('Connect to a database first.','err');return; }
    connection=S.activeConn; data={tables:[],links:[],note:''}; db.replaceChildren(); filter.value=''; dialog.showModal(); empty.hidden=false; empty.textContent='Loading databases…'; status.textContent='Loading databases…';
    const token=++generation; try { const r=await api.databases(connection); if(token!==generation||!dialog.open) return; if(!r.ok) throw Error(r.error); for(const name of r.items) { const o=document.createElement('option');o.value=name;o.textContent=name;o.selected=name===S.activeDb;db.append(o); } if(db.value) await loadDatabase(); else empty.textContent='No databases available.'; } catch(e) {if(token===generation) empty.textContent=`Could not list databases: ${e.message}`;}
  });
  $er('#er-close').addEventListener('click',()=>dialog.close()); dialog.addEventListener('close',()=>{++generation;stopWorker();refresh.disabled=false;});
  db.addEventListener('change',loadDatabase); refresh.addEventListener('click',loadDatabase); filter.addEventListener('input',options);
  picker.addEventListener('change',()=>{focused=picker.value;selected=focused;details.textContent='Select a table in the diagram to inspect its columns and relationships.';layout();});
  scroll.addEventListener('scroll',requestDraw,{passive:true});
  canvas.addEventListener('click',e=>{if(!graph)return;const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left+scroll.scrollLeft,y=e.clientY-rect.top+scroll.scrollTop;const n=(graph.children||[]).find(n=>x>=n.x&&x<=n.x+n.width&&y>=n.y&&y<=n.y+n.height);if(n)inspect(entries[Number(n.id.slice(1))]);});
  new ResizeObserver(()=>{if(dialog.open)requestDraw();}).observe(scroll);
})();
