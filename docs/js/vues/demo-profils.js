// Démo : planning vu par différents profils (responsable opé, agent d'accueil, logistique, remplaçant)
/* ═══════════════════════════════════════
   DEMO — VUE DU PLANNING PAR PROFIL
   Uniquement en mode démo (#demo / aperçu). Lecture seule, mêmes données et mêmes règles que le planning
   (effectiveShifts, absences, remplacements, fermetures, événements) — seule la présentation change.
   Le profil « Responsable opé » = l'application complète, inchangée.
═══════════════════════════════════════ */
const DEMO_PROFILS={
  ope:{l:'Responsable opé',d:"Vue complète : tous les agents, alertes, remplacements"},
  accueil:{l:"Agent d'accueil",d:'Mon poste, mes horaires, mon équipe',test:a=>agTypes(a).includes('accueil')&&!a.remplacant},
  logistique:{l:'Agent logistique',d:'Ma tournée et mes passages',test:a=>agTypes(a).includes('logistique')},
  remplacant:{l:'Remplaçant',d:'Mes remplacements et les créneaux à couvrir',test:a=>!!a.remplacant}
};
let demoProfil='ope', demoAgentId='';

function _pfAgents(k){ const t=DEMO_PROFILS[k]&&DEMO_PROFILS[k].test; return t?ga().filter(a=>!a.inactif&&t(a)).sort((x,y)=>x.nom.localeCompare(y.nom)):[]; }
function _pfPrenom(a){ return a.prenom||String(a.nom||'').split(' ')[0]; }
function _pfNomComplet(a){ return [a.prenom,a.nomFamille].filter(Boolean).join(' ')||a.nom; }
function _pfJours(j){
  const ix=(j||[]).map(x=>JOURS.indexOf(x)).filter(i=>i>=0).sort((a,b)=>a-b);
  if(!ix.length) return '';
  if(ix.length>2 && ix[ix.length-1]-ix[0]===ix.length-1) return JOURS[ix[0]]+'–'+JOURS[ix[ix.length-1]];
  return ix.map(i=>JOURS[i]).join(', ');
}
function _pfSem(s){ return s==='A'?' · sem. impaires':s==='B'?' · sem. paires':''; }

const DEMO_CSS=`/* ── Démo : planning par profil (vue lecture seule, mode #demo uniquement) ── */
.demo-select{height:32px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--white);color:var(--text);font:600 12px var(--font);padding:0 8px;margin-right:6px;cursor:pointer;max-width:210px}
body.demo-agent #nav-profil{display:flex!important}
body.demo-agent .nav-btn:not(#nav-profil), body.demo-agent .nav-sep{display:none}
body.demo-agent .header-actions>button{display:none}
.pf-muted{font-size:12px;color:var(--text2);line-height:1.45}
.pf-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding:10px 14px;border:1px dashed var(--blue-mid);border-radius:var(--radius);background:var(--blue-light)}
.pf-bar-t{font-size:12px;font-weight:800;letter-spacing:.02em;text-transform:uppercase;color:var(--text)}
.pf-hero{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:16px 18px;margin-bottom:14px;background:var(--white);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow)}
.pf-av{width:52px;height:52px;border-radius:14px;background:var(--blue);color:#111;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;flex-shrink:0}
.pf-hero-b{flex:1;min-width:200px}
.pf-name{font-size:19px;font-weight:800;color:var(--text);margin-bottom:4px}
.pf-kpis{display:flex;gap:10px;flex-wrap:wrap}
.pf-kpi{min-width:116px;padding:8px 12px;border-radius:var(--radius-sm);background:var(--bg)}
.pf-kpi-l{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--text3)}
.pf-kpi-v{font-size:16px;font-weight:800;color:var(--text);white-space:nowrap}
.pf-kpi-s{font-size:11px;color:var(--text2)}
.pf-week{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:14px}
.pf-day{display:flex;flex-direction:column;gap:6px;padding:10px;min-height:120px;background:var(--white);border:1px solid var(--border);border-radius:var(--radius)}
.pf-day.today{border-color:var(--blue-mid);box-shadow:0 0 0 2px var(--blue-light)}
.pf-day-h{font-size:11.5px;font-weight:800;letter-spacing:.04em;color:var(--text2)}
.pf-day-h span{margin-left:4px;font-size:15px;color:var(--text)}
.pf-day .shift-bar{width:100%}
.pf-off{margin:auto;font-size:12px;color:var(--text3)}
.pf-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.pf-card{padding:14px 16px;background:var(--white);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow);margin-bottom:12px}
.pf-card-t{font-size:13px;font-weight:800;color:var(--text);margin-bottom:8px;display:flex;align-items:center;gap:8px}
.pf-card-st{margin:12px 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--text3)}
.pf-count{padding:1px 8px;border-radius:20px;background:var(--red-light);color:var(--red);font-size:11px}
.pf-site{font-size:13.5px;font-weight:700;color:var(--text)}
.pf-row{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid var(--border);font-size:12.5px}
.pf-row:first-of-type{border-top:0}
.pf-row small{color:var(--text2);text-align:right}
.pf-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
.pf-stops{display:flex;flex-direction:column;gap:12px}
.pf-stop{display:flex;gap:12px}
.pf-stop-n{width:26px;height:26px;border-radius:50%;background:var(--blue);color:#111;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.pf-stop-b{flex:1;min-width:0}
.pf-need{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--border)}
.pf-need:first-of-type{border-top:0}
.pf-need-d{min-width:78px;display:flex;flex-direction:column;font-size:12px;color:var(--text2)}
.pf-need-d b{font-size:13px;color:var(--text)}
.pf-need-b{flex:1;min-width:0}
@media (max-width:900px){ .pf-week{grid-template-columns:1fr} .pf-grid2{grid-template-columns:1fr} .pf-kpis{width:100%} }
`;
function demoInitUI(){
  if(!document.getElementById('demo-css')){ const st=document.createElement('style'); st.id='demo-css'; st.textContent=DEMO_CSS; document.head.appendChild(st); }
  const sel=document.getElementById('demo-profil-select'); if(!sel) return;
  sel.innerHTML=Object.keys(DEMO_PROFILS).map(k=>`<option value="${k}">Profil : ${_escH(DEMO_PROFILS[k].l)}</option>`).join('');
  sel.value=demoProfil; sel.style.display='inline-block';
}
function demoSetProfil(k){
  if(!DEMO_PROFILS[k]) k='ope';
  demoProfil=k;
  document.body.classList.toggle('demo-agent',k!=='ope');
  const sel=document.getElementById('demo-profil-select'); if(sel) sel.value=k;
  if(k==='ope'){ showView('planning'); return; }
  const l=_pfAgents(k); if(!l.some(a=>a.id===demoAgentId)) demoAgentId=(l[0]||{}).id||'';
  showView('profil');
}
function demoSetAgent(id){ demoAgentId=id; renderProfil(); }

/* Une barre de créneau (mêmes classes que la grille du planning, sans action de modification) */
function _pfBar(s,date,dayAbs,agent){
  const dateStr=_ymd(date), nom=siteNom(s.siteId), short=nom.length>26?nom.slice(0,26)+'…':nom;
  const ic=p=>`<svg viewBox="0 0 24 24" style="width:1em;height:1em;vertical-align:-0.14em;display:inline-block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round">${p}</svg>`;
  if(siteFermeLe(s.siteId,date))
    return {cls:'ferme',html:`<div class="shift-bar shift-bar-ferme" title="Site fermé — ${_escA(nom)}"><span class="shift-site">${_escH(short)}</span><span class="shift-time">${ic('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')} Fermé</span></div>`};
  if(s.rempl)
    return {cls:'rempl',min:_shiftMin(s),html:`<div class="shift-bar shift-bar-remplace" title="Remplacement de ${_escA(agentNom(s.forAgent))}"><span class="shift-site">${_escH(short)}</span><span class="shift-time">${ic('<path d="M7 7h12l-3.2-3.2M17 17H5l3.2 3.2"/>')} ${_escH(_pfPrenom(ga().find(a=>a.id===s.forAgent)||{nom:'—'}))} · ${s.debut}–${s.fin}</span></div>`};
  if(dayAbs){
    const repl=_replFor(dayAbs,_blockKey(s.afId||s.id,date));
    if(repl) return {cls:'absrepl',html:`<div class="shift-bar shift-bar-remplace" style="background:#FBE38C;color:#5A4A10" title="${_escA(nom)}"><span class="shift-site">${_escH(short)}</span><span class="shift-time">${ic('<path d="M7 7h12l-3.2-3.2M17 17H5l3.2 3.2"/>')} Remplacé·e par ${_escH(_pfPrenom(ga().find(a=>a.id===repl)||{nom:'—'}))}</span></div>`};
    return {cls:'abs',html:`<div class="shift-bar shift-bar-absent" style="background:#ECECEA;color:#6B6D68" title="${_escA(nom)}"><span class="shift-site">${_escH(short)}</span><span class="shift-time">${ic('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>')} Absent·e ${s.debut}–${s.fin}</span></div>`};
  }
  const nat=natureOf(s), natCls=nat==='passage'?' shift-nat-passage':nat==='permanence'?' shift-nat-perm':'', isExc=!!s.ex;
  const exc=isExc?`<span class="shift-ab" style="background:var(--orange);color:#fff" title="${s.isAdd?'Créneau ponctuel':'Ajusté ce jour'}">!</span>`:'';
  const ab=(!isExc&&s.semaine&&s.semaine!=='toutes')?`<span class="shift-ab ab-${s.semaine}" title="Semaine ${semParityLabel(s.semaine).toLowerCase()}"><svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></span>`:'';
  return {cls:'ok',min:_shiftMin(s),html:`<div class="shift-bar shift-bar-present${natCls}${isExc?' shift-except':''}" title="${nat!=='poste'?NATURES[nat]+' — ':''}${_escA(nom)}"><span class="shift-site">${_escH(short)}</span><span class="shift-time">${_natIcon(nat)}${s.debut}–${s.fin}${ab}${exc}</span></div>`};
}

function _pfWeek(agent){
  const isA=isWeekA(weekStart), now=new Date(), today=new Date(now); today.setHours(0,0,0,0);
  const affs=gaf().filter(a=>a.agentId===agent.id);
  const out={days:[],min:0,rempl:0,abs:0,next:null};
  for(let i=0;i<5;i++){
    const date=new Date(weekStart); date.setDate(date.getDate()+i); date.setHours(0,0,0,0);
    const dateStr=_ymd(date), label=JOURS[i];
    const dayAffs=affs.filter(a=>a.jours.includes(label)&&_affInRange(a,date)&&_contratInRange(a.agentId,date)&&!(a.semaine==='A'&&!isA)&&!(a.semaine==='B'&&isA));
    let shifts=effectiveShifts(agent.id,dateStr,dayAffs);
    const rs=agentReplacementShifts(agent.id,date); if(rs.length) shifts=shifts.concat(rs).sort((a,b)=>_mins(a.debut)-_mins(b.debut));
    const dayAbs=gab().find(ab=>ab.agentId===agent.id&&ab.dateDebut<=dateStr&&dateStr<=(ab.dateFin||ab.dateDebut));
    const evs=gev().filter(e=>e.agentId===agent.id&&e.date===dateStr).sort((a,b)=>(a.debut||'').localeCompare(b.debut||''));
    const bars=shifts.map(s=>{
      const b=_pfBar(s,date,dayAbs,agent);
      if(b.min) out.min+=b.min;
      if(b.cls==='rempl') out.rempl++;
      if(!out.next && (b.cls==='ok'||b.cls==='rempl') && (date>today || (date.getTime()===today.getTime() && _mins(s.fin)>now.getHours()*60+now.getMinutes()))) out.next={date,s};
      return b.html;
    });
    if(dayAbs){ out.abs++; if(!shifts.length) bars.push(`<div class="shift-bar shift-bar-absent" style="background:#ECECEA;color:#6B6D68"><span class="shift-site">Absence</span><span class="shift-time">${dayAbs.motif==='formation'?'Formation':'Absent·e'}</span></div>`); }
    evs.forEach(e=>{ if(e.debut&&e.fin&&_mins(e.fin)>_mins(e.debut)) out.min+=_shiftMin(e); bars.push(`<div class="shift-bar" style="background:var(--purple-light);color:var(--purple)" title="${_escA(e.titre+(e.lieu?' — '+e.lieu:''))}"><span class="shift-site">${_escH(e.titre.length>26?e.titre.slice(0,26)+'…':e.titre)}</span><span class="shift-time">${e.debut?e.debut+(e.fin?'–'+e.fin:''):'Journée'}</span></div>`); });
    out.days.push({date,label:JOURS_FULL[i],isToday:date.getTime()===today.getTime(),bars});
  }
  return out;
}

/* ── Sections propres à chaque profil ── */
function _pfSecAccueil(agent){
  const mins={}; gaf().filter(a=>a.agentId===agent.id&&natureOf(a)!=='passage').forEach(a=>{ mins[a.siteId]=(mins[a.siteId]||0)+_shiftMin(a)*a.jours.length; });
  const sid=Object.keys(mins).sort((x,y)=>mins[y]-mins[x])[0], s=gs().find(x=>x.id===sid);
  if(!s) return `<div class="pf-card"><div class="pf-card-t">Mon poste</div><div class="pf-muted">Pas de poste fixe : voir mes créneaux ci-dessus.</div></div>`;
  const team=[...new Set(gaf().filter(a=>a.siteId===sid&&a.agentId!==agent.id).map(a=>a.agentId))].map(id=>ga().find(a=>a.id===id)).filter(a=>a&&!a.inactif);
  const ouv=(s.creneaux||[]).map(c=>`<div class="pf-row"><span>${_pfJours(c.jours)}</span><b>${c.debut}–${c.fin}</b></div>`).join('');
  const eq=team.map(a=>{ const x=gaf().filter(f=>f.siteId===sid&&f.agentId===a.id).map(f=>`${_pfJours(f.jours)} ${f.debut}–${f.fin}${_pfSem(f.semaine)}`).join(' · ');
    return `<div class="pf-row"><span>${_escH(_pfNomComplet(a))}</span><small>${_escH(x)}</small></div>`; }).join('');
  return `<div class="pf-grid2">
    <div class="pf-card"><div class="pf-card-t">Mon poste</div>
      <div class="pf-site">${_escH(s.nom)}</div>
      <div class="pf-muted">${_escH(s.adresse||'')}</div>
      ${s.email?`<div class="pf-muted">${_escH(s.email)}</div>`:''}
      <div class="pf-card-st">Horaires d'ouverture</div>${ouv}</div>
    <div class="pf-card"><div class="pf-card-t">Mon équipe sur le site</div>${eq||'<div class="pf-muted">Seul·e sur ce poste.</div>'}</div>
  </div>`;
}
function _pfSecLogistique(agent){
  const t=gt().find(x=>x.agentId===agent.id);
  if(!t) return `<div class="pf-card"><div class="pf-card-t">Ma tournée</div><div class="pf-muted">Aucune tournée attribuée.</div></div>`;
  const stops=(t.siteIds||[]).map((id,i)=>{ const s=gs().find(x=>x.id===id); if(!s) return '';
    const pass=gaf().filter(a=>a.agentId===agent.id&&a.siteId===id).map(a=>`<span class="badge badge-${natureOf(a)==='permanence'?'blue':'green'}" style="font-size:10.5px">${_pfJours(a.jours)} ${a.debut}–${a.fin}</span>`).join(' ');
    return `<div class="pf-stop"><div class="pf-stop-n">${i+1}</div><div class="pf-stop-b"><div class="pf-site">${_escH(s.nom)}</div><div class="pf-muted">${_escH(s.adresse||'')}</div><div class="pf-chips">${pass}</div></div></div>`; }).join('');
  return `<div class="pf-card"><div class="pf-card-t">Ma tournée — ${_escH(t.nom)}</div>${t.notes?`<div class="pf-muted" style="margin-bottom:8px">${_escH(t.notes)}</div>`:''}<div class="pf-stops">${stops}</div></div>`;
}
function _pfSecRemplacant(agent){
  const today=new Date(); today.setHours(0,0,0,0);
  const from=_ymd(today), to=_ymd(_addDays(today,14)), todo=[];
  gab().filter(ab=>ab.needsReplacement).forEach(ab=>_absenceBlocksACouvrir(ab).forEach(b=>{ const iso=_isoDate(b.date); if(iso<from||iso>to||_replFor(ab,b.key)) return; todo.push({ab,b,iso}); }));
  todo.sort((x,y)=>x.iso.localeCompare(y.iso)||_mins(x.b.debut)-_mins(y.b.debut));
  const dFmt=d=>JOURS[(d.getDay()+6)%7]+' '+d.getDate()+' '+d.toLocaleDateString('fr-FR',{month:'short'});
  const aC=todo.map(({ab,b})=>{ const conf=replacerConflict(agent.id,ab,b.key), comp=(agent.competences||[]).includes(b.siteId);
    return `<div class="pf-need"><div class="pf-need-d"><b>${dFmt(b.date)}</b><span>${b.debut}–${b.fin}</span></div>
      <div class="pf-need-b"><div class="pf-site">${_escH(siteNom(b.siteId))}</div><div class="pf-muted">Remplace ${_escH(_pfNomComplet(ga().find(a=>a.id===ab.agentId)||{nom:'—'}))}</div>
        <div class="pf-chips">${comp?'<span class="badge badge-green" style="font-size:10.5px">Site maîtrisé</span>':''}${conf?`<span class="badge badge-red" style="font-size:10.5px">Conflit : ${_escH(_confShort(conf))}</span>`:'<span class="badge badge-blue" style="font-size:10.5px">Disponible</span>'}</div></div>
      <button class="btn btn-sm ${conf?'btn-secondary':'btn-primary'}" ${conf?'disabled':''} onclick="toast('Démo — proposition non envoyée')">Je me propose</button></div>`; }).join('');
  const mine=_agentCoveredShifts(agent.id).filter(s=>_ymd(s.date)>=from).sort((x,y)=>x.date-y.date||_mins(x.debut)-_mins(y.debut))
    .map(s=>`<div class="pf-row"><span><b>${dFmt(s.date)}</b> · ${_escH(siteNom(s.siteId))}</span><small>${s.debut}–${s.fin} · remplace ${_escH(_pfPrenom(ga().find(a=>a.id===s.agentAbsent)||{nom:'—'}))}</small></div>`).join('');
  return `<div class="pf-grid2">
    <div class="pf-card"><div class="pf-card-t">À couvrir — 2 prochaines semaines <span class="pf-count">${todo.length}</span></div>${aC||'<div class="pf-muted">Rien à couvrir : tous les remplacements sont pourvus.</div>'}</div>
    <div class="pf-card"><div class="pf-card-t">Mes remplacements confirmés</div>${mine||'<div class="pf-muted">Aucun remplacement à venir.</div>'}</div>
  </div>`;
}

function renderProfil(){
  updateWeekHeader();
  const host=document.getElementById('profil-body'); if(!host) return;
  const k=demoProfil==='ope'?'accueil':demoProfil, P=DEMO_PROFILS[k], list=_pfAgents(k);
  const agent=list.find(a=>a.id===demoAgentId)||list[0];
  if(!agent){ host.innerHTML='<div class="empty"><div class="empty-text">Aucun agent pour ce profil</div></div>'; return; }
  demoAgentId=agent.id;
  const W=_pfWeek(agent), cMin=agent.contratHebdo?Math.round(agent.contratHebdo*60):0;
  const ini=(agent.prenom||'?').charAt(0)+(agent.nomFamille||'?').charAt(0);
  const nxt=W.next?`${JOURS[(W.next.date.getDay()+6)%7]} ${W.next.date.getDate()} · ${W.next.s.debut}–${W.next.s.fin}`:'—';
  const sec=k==='accueil'?_pfSecAccueil(agent):k==='logistique'?_pfSecLogistique(agent):_pfSecRemplacant(agent);
  const kpi=(l,v,sub)=>`<div class="pf-kpi"><div class="pf-kpi-l">${l}</div><div class="pf-kpi-v">${v}</div>${sub?`<div class="pf-kpi-s">${sub}</div>`:''}</div>`;
  host.innerHTML=`
    <div class="pf-bar">
      <div><div class="pf-bar-t">Aperçu démo · ${_escH(P.l)}</div><div class="pf-muted">${_escH(P.d)} — ce que voit l'agent, en lecture seule</div></div>
      <select class="demo-select" onchange="demoSetAgent(this.value)" title="Changer d'agent">${list.map(a=>`<option value="${a.id}"${a.id===agent.id?' selected':''}>${_escH(_pfNomComplet(a))}</option>`).join('')}</select>
    </div>
    <div class="pf-hero">
      <div class="pf-av">${_escH(ini)}</div>
      <div class="pf-hero-b"><div class="pf-name">${_escH(_pfNomComplet(agent))}</div><div>${agentTypeBadges(agent)}</div>${_contratLabel(agent,12)}</div>
      <div class="pf-kpis">
        ${kpi('Heures cette semaine',_fmtDur(W.min),cMin?`contrat ${_fmtDur(cMin)}`:'')}
        ${kpi('Prochain créneau',nxt,'')}
        ${kpi('Remplacements',String(W.rempl),'cette semaine')}
        ${kpi('Absences',String(W.abs),'cette semaine')}
      </div>
    </div>
    <div class="pf-week">${W.days.map(d=>`<div class="pf-day${d.isToday?' today':''}"><div class="pf-day-h">${d.label.slice(0,3).toUpperCase()} <span>${d.date.getDate()}</span></div>${d.bars.join('')||'<div class="pf-off">Repos</div>'}</div>`).join('')}</div>
    ${sec}`;
}
