/* ============================================================================
   HORENOVA — Espace admin/manager CLASSÉ.
   ----------------------------------------------------------------------------
   Garanties anti-casse (la tentative du 25/12 03:09 a été annulée pour les
   avoir violées) :
   1. AUCUN nœud existant n'est déplacé, jamais. Les modules se montent comme
      avant, au même endroit, dans le même ordre. Ce script pose seulement un
      attribut data-hn-panel sur les racines des modules, construit SA barre
      de navigation, et lit les compteurs des modules (lecture seule).
   2. Par défaut, la page reste en DÉFILEMENT COMPLET (l'état qui marche).
      Le mode classé (« une section à la fois ») ne s'active QUE lorsque
      CHAQUE section attendue contient réellement son module monté et non
      vide. Si une seule section manque ou est vide, rien ne change.
   3. Aucun localStorage : la section par défaut est toujours « Vue
      d'ensemble ». Si une section devient vide après activation, la page
      repasse définitivement en défilement complet.
   4. Toutes les boucles sont bornées (tentatives limitées, puis arrêt).
   ============================================================================ */
(()=>{'use strict';
const isManager=location.pathname==='/manager.html';
const gate=document.getElementById('adminGate');
const overview=document.querySelector('[data-hn-overview]');
if(!gate||!overview)return;
const host=gate.closest('section')||gate.parentElement;
if(!host)return;

/* Crochets de test (inoffensifs en production) : bornes de la boucle. */
const MAX_ATTEMPTS=Number(window.__HN_PANELS_MAX_ATTEMPTS)||45;
const ATTEMPT_MS=Number(window.__HN_PANELS_ATTEMPT_MS)||400;

const byIds=ids=>ids.map(id=>document.getElementById(id)).filter(Boolean);
function hubChildren(){
  const hub=gate.querySelector('.hub-root');
  if(!hub)return[];
  return [...hub.querySelectorAll(':scope > .hub-head, :scope > .hub-error, :scope > .hub-layout, :scope > #adminRecruiterRequests, :scope > p.hub-muted')];
}
const PANELS=[
  {key:'apercu',label:'Vue d’ensemble',els:()=>[overview],minText:0},
  {key:'moderation',label:'Modération',els:()=>byIds(['hnCandidateOffersAdmin']),expect:1,minText:12},
  ...(isManager?[]:[{key:'supervision',label:'Supervision',els:()=>byIds(['hnAdminPublication']),expect:1,minText:30}]),
  {key:'candidatures',label:'Candidatures',els:hubChildren,expect:3,minText:30},
  ...(isManager?[]:[
    {key:'diffusion',label:'Offres & diffusion',els:()=>byIds(['hnAdminSocialPublications']),expect:1,minText:10},
    {key:'support',label:'Support',els:()=>byIds(['adminSupportInbox']),expect:1,minText:30},
    {key:'statistiques',label:'Statistiques',els:()=>byIds(['hnAdminAnalytics']),expect:1,minText:30},
    {key:'canaux',label:'Canaux',els:()=>byIds(['hnTelegramChannelAdmin','hnWhatsappChannelAdmin']),expect:2,minText:10}
  ])
];
const REQUIRED=PANELS.filter(p=>p.key!=='apercu');
const panelByKey=key=>PANELS.find(p=>p.key===key);
const textOf=el=>(el.textContent||'').replace(/\s+/g,' ').trim();
function panelReady(p){
  const els=p.els();
  if(els.length<p.expect)return false;
  if(els.some(el=>!el.isConnected))return false;
  return els.reduce((n,el)=>n+textOf(el).length,0)>=p.minText;
}
function tagPanel(p){
  for(const el of p.els()){
    if(el.dataset.hnPanel!==p.key)el.dataset.hnPanel=p.key;
  }
}

/* ---- Compteurs de la vue d'ensemble : lecture seule des modules --------- */
const text=id=>{const e=document.getElementById(id);return e?textOf(e):''};
const clean=v=>{v=(v||'').trim();return v&&v!=='—'?v:null};
function statByLabel(containerId,label){
  const c=document.getElementById(containerId);if(!c)return null;
  for(const a of c.querySelectorAll('article')){
    const s=a.querySelector('span'),v=a.querySelector('strong');
    if(s&&v&&s.textContent.toLowerCase().includes(label))return clean(v.textContent);
  }
  return null;
}
const KPI_READERS={
  registered:()=>clean(text('haRegistered')),
  jobs:()=>statByLabel('hnPublicationStats','emplois confirmés'),
  pending:()=>statByLabel('hnPublicationStats','demandes à examiner'),
  requests:()=>clean(text('hubRequestsCount').replace(/[()]/g,'')),
  unread:()=>{const m=document.getElementById('hnSupportAdminMetrics');if(!m)return null;const s=m.querySelector('span strong');return s?clean(s.textContent):null},
  week:()=>clean(text('haWeek')),
  dossiers:()=>{const m=text('hubCount').match(/^(\d[\d\s]*)\s*dossier/i);return m?m[1].trim():null}
};
/* Ancres des sources : si l'élément source n'existe pas sur cette page,
   la carte est retirée ; s'il existe, la carte reste (valeur relue à chaque
   ouverture de la vue d'ensemble et via le bouton d'actualisation). */
const KPI_SOURCE={registered:'hnAdminAnalytics',jobs:'hnAdminPublication',pending:'hnAdminPublication',requests:'hubRequestsCount',unread:'adminSupportInbox',week:'hnAdminAnalytics',dossiers:'hubCount'};
let nav=null,current=null,activated=false,dead=false;
function setBadge(key,value){
  if(!nav)return;
  const btn=nav.querySelector('[data-hn-nav="'+key+'"]');if(!btn)return;
  let badge=btn.querySelector('.hn-panels-badge');
  const show=!!(value&&value!=='0');
  if(show&&!badge){badge=document.createElement('span');badge.className='hn-panels-badge';btn.appendChild(badge)}
  if(badge){badge.hidden=!show;if(show&&badge.textContent!==value)badge.textContent=value}
}
function readKpis(){
  let resolved=0,total=0;
  overview.querySelectorAll('[data-kpi]').forEach(card=>{
    total++;
    if(card.dataset.resolved){resolved++;return}
    const reader=KPI_READERS[card.dataset.kpi];
    const value=reader?reader():null;
    if(value!==null&&value!==undefined){
      const strong=card.querySelector('strong');
      if(strong&&strong.textContent!==value)strong.textContent=value;
      card.dataset.resolved='1';resolved++;
      if(card.dataset.kpi==='pending')setBadge('candidatures',value);
      if(card.dataset.kpi==='unread')setBadge('support',value);
    }
  });
  if(resolved>0&&overview.hidden&&!activated)overview.hidden=false;
  return total>0&&resolved===total;
}
function settleKpis(){
  let anyResolved=false,cardsLeft=0;
  overview.querySelectorAll('[data-kpi]').forEach(card=>{
    if(card.dataset.resolved){anyResolved=true;cardsLeft++;return}
    const anchor=KPI_SOURCE[card.dataset.kpi];
    if(anchor&&!document.getElementById(anchor)){card.remove();return}
    cardsLeft++;
  });
  if(!cardsLeft&&!activated)overview.hidden=true;
  else if(anyResolved&&!activated)overview.hidden=false;
}
function kpiSettled(){
  let settled=true;
  overview.querySelectorAll('[data-kpi]').forEach(card=>{
    if(card.dataset.resolved)return;
    const anchor=KPI_SOURCE[card.dataset.kpi];
    if(anchor&&document.getElementById(anchor))settled=false;
  });
  return settled;
}

/* ---- Mode classé --------------------------------------------------------- */
const HASH2PANEL={hnCandidateOffersAdmin:'moderation',hnAdminPublication:'supervision',hnAdminSocialPublications:'diffusion',adminSupportInbox:'support',hnAdminAnalytics:'statistiques',hnTelegramChannelAdmin:'canaux',hnWhatsappChannelAdmin:'canaux',adminApplications:'candidatures',adminRecruiterRequests:'candidatures',hubDetail:'candidatures',adminGate:'candidatures',hnDashboardTop:'apercu'};
function showPanel(key,targetEl){
  if(!activated||dead||!panelByKey(key))return;
  current=key;
  for(const p of PANELS){
    for(const el of p.els()){
      if(el.dataset.hnPanel!==p.key)el.dataset.hnPanel=p.key;
      const shouldHide=p.key!==key;
      if(el.hidden!==shouldHide)el.hidden=shouldHide;
    }
  }
  if(nav)nav.querySelectorAll('[data-hn-nav]').forEach(b=>{
    const on=b.dataset.hnNav===key;
    b.classList.toggle('active',on);
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  if(key==='apercu')readKpis();
  if(targetEl)setTimeout(()=>targetEl.scrollIntoView({behavior:'smooth',block:'start'}),40);
  else if(nav)setTimeout(()=>nav.scrollIntoView({behavior:'smooth',block:'start'}),40);
}
function deactivate(){
  if(dead)return;
  dead=true;activated=false;
  host.classList.remove('hn-classified');
  host.querySelectorAll('[data-hn-panel]').forEach(el=>{el.hidden=false});
  if(nav){nav.remove();nav=null}
}
function verifyIntegrity(){
  if(!activated||dead)return;
  for(const p of REQUIRED){if(!panelReady(p)){deactivate();return}}
}
function activate(){
  activated=true;
  host.classList.add('hn-classified');
  nav=document.createElement('nav');
  nav.className='hn-panels-nav';
  nav.setAttribute('aria-label','Sections de l’espace de travail');
  nav.innerHTML=PANELS.map(p=>'<button type="button" data-hn-nav="'+p.key+'">'+p.label+'</button>').join('');
  overview.parentNode.insertBefore(nav,overview);
  nav.addEventListener('click',e=>{
    const btn=e.target.closest('[data-hn-nav]');
    if(btn)showPanel(btn.dataset.hnNav);
  });
  readKpis();
  const fromHash=HASH2PANEL[(location.hash||'').slice(1)];
  showPanel(fromHash||'apercu');
  /* Revérifications bornées : une section devenue vide => retour définitif
     au défilement complet (jamais de panneau vide servi à l'utilisateur). */
  [6000,20000,45000].forEach(ms=>setTimeout(verifyIntegrity,ms));
}

/* Les liens ancrés existants (onglets rapides, dock, boutons des modules)
   ouvrent la bonne section en mode classé ; en mode complet, ils gardent
   leur comportement natif. */
document.addEventListener('click',e=>{
  if(!activated||dead)return;
  const a=e.target.closest('a[href^="#"]');
  if(!a||(nav&&nav.contains(a)))return;
  const id=a.getAttribute('href').slice(1);
  const key=HASH2PANEL[id];
  if(!key)return;
  const el=document.getElementById(id);
  if(!el&&id!=='hnDashboardTop')return;
  e.preventDefault();
  if(id==='hnDashboardTop'){showPanel('apercu');window.scrollTo({top:0,behavior:'smooth'})}
  else showPanel(key,el);
},true);

const refreshBtn=overview.querySelector('[data-hn-kpi-refresh]');
if(refreshBtn)refreshBtn.addEventListener('click',()=>{
  let n=0;
  const retry=()=>{if(readKpis()||++n>=5)return;setTimeout(retry,600)};
  retry();
});

/* ---- Boucle d'attente bornée : tague, lit les compteurs, active si prêt - */
let attempts=0;
function tick(){
  if(dead)return;
  attempts++;
  for(const p of PANELS)tagPanel(p);
  readKpis();
  if(!activated&&REQUIRED.every(panelReady))activate();
  if(attempts>=MAX_ATTEMPTS||(activated&&kpiSettled())){settleKpis();return}
  setTimeout(tick,ATTEMPT_MS);
}
tick();
})();
