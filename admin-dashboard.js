/* HORENOVA — Admin workspace organizer.
 * Turns the stacked admin modules into a tabbed pro dashboard (sidebar on
 * desktop, tab bar on mobile, one section visible at a time).
 * It only MOVES the existing module sections into panels and READS the
 * counters the modules already compute for the overview cards.
 * No module logic, id, hook or network call is changed. */
(()=>{'use strict';
const LS_KEY='hn-admin-dash-section';
const PANELS=[
 {key:'apercu',label:'Vue d’ensemble'},
 {key:'moderation',label:'Modération'},
 {key:'supervision',label:'Supervision'},
 {key:'candidatures',label:'Candidatures'},
 {key:'diffusion',label:'Offres & diffusion'},
 {key:'support',label:'Support'},
 {key:'statistiques',label:'Statistiques'},
 {key:'canaux',label:'Canaux · Telegram / WhatsApp'}
];
const TARGETS=[
 {panel:'moderation',id:'hnCandidateOffersAdmin'},
 {panel:'supervision',id:'hnAdminPublication'},
 {panel:'diffusion',id:'hnAdminSocialPublications'},
 {panel:'support',id:'adminSupportInbox'},
 {panel:'statistiques',id:'hnAdminAnalytics'},
 {panel:'canaux',id:'hnTelegramChannelAdmin'},
 {panel:'canaux',id:'hnWhatsappChannelAdmin'},
 {panel:'candidatures',id:'__hubRoot'}
];
const HASH2PANEL={hnCandidateOffersAdmin:'moderation',hnAdminPublication:'supervision',hnAdminSocialPublications:'diffusion',adminSupportInbox:'support',hnAdminAnalytics:'statistiques',hnTelegramChannelAdmin:'canaux',hnWhatsappChannelAdmin:'canaux',adminApplications:'candidatures',adminRecruiterRequests:'candidatures',hubDetail:'candidatures',adminGate:'candidatures',hnDashboardTop:'apercu'};
const isManager=location.pathname==='/manager.html';
const gate=document.getElementById('adminGate');
if(!gate)return;
const host=gate.closest('section')||gate.parentElement;
if(!host||document.getElementById('hnDash'))return;

const shell=document.createElement('div');
shell.className='hn-dash';shell.id='hnDash';
shell.innerHTML=
 '<aside class="hn-dash-side"><p class="hn-dash-side-title">Espace de travail</p><nav class="hn-dash-nav" aria-label="Sections de l’administration">'+
 PANELS.map(p=>'<button type="button" class="hn-dash-btn" data-dash-btn="'+p.key+'">'+p.label+'<span class="hn-dash-badge" data-dash-badge="'+p.key+'" hidden></span></button>').join('')+
 '</nav><a class="hn-dash-side-link" href="/conversations.html">Messagerie privée ↗</a>'+
 (isManager?'':'<a class="hn-dash-side-link" href="/avis.html#moderation">Modérer les avis ↗</a>')+'</aside>'+
 '<div class="hn-dash-main">'+
 PANELS.map(p=>'<section class="hn-dash-panel" data-panel="'+p.key+'" hidden>'+(p.key==='apercu'?'':'<p class="hn-dash-loading">Chargement du module…</p>')+'</section>').join('')+
 '</div>';
const head=host.querySelector('.hn12-section-head');
if(head)head.after(shell);else host.prepend(shell);
host.classList.add('hn-dash-on');

/* Le lien statique « Modérer les avis » sera rangé dans la vue d'ensemble. */
const avisNote=[...host.querySelectorAll('p')].find(p=>!p.closest('#hnDash')&&p.querySelector('a[href="/avis.html#moderation"]'));
const panelOf=key=>shell.querySelector('[data-panel="'+key+'"]');
const btnOf=key=>shell.querySelector('[data-dash-btn="'+key+'"]');

/* ---- Vue d'ensemble : cartes construites sur les compteurs existants ---- */
const apercu=panelOf('apercu');
apercu.innerHTML=
 '<div class="hn-dash-kpis">'+
 [['kpiRegistered','Comptes inscrits','Candidats + recruteurs · depuis le début'],
  ['kpiJobs','Offres en ligne','Emplois confirmés et visibles pour tous'],
  ['kpiPending','Demandes à examiner','Offres en attente de publication'],
  ['kpiRequests','Demandes de recrutement','Reçues des établissements'],
  ['kpiSupport','Messages non lus','Support des membres'],
  ['kpiWeek','Sessions · 7 jours','Suivi HORENOVA depuis activation']]
 .map(c=>'<article class="hn-dash-kpi"><span>'+c[1]+'</span><strong id="'+c[0]+'">—</strong><small>'+c[2]+'</small></article>').join('')+
 '</div>'+
 '<div class="hn-dash-shortcuts">'+
 '<button type="button" data-dash-go="moderation">Modérer les annonces candidats</button>'+
 '<button type="button" data-dash-go="candidatures">Ouvrir les candidatures</button>'+
 '<button type="button" data-dash-go="diffusion">Diffuser les offres validées</button>'+
 '<button type="button" data-dash-go="support">Répondre au support</button>'+
 '<button type="button" class="hn-dash-refresh" id="hnDashRefresh">Actualiser les compteurs ↻</button>'+
 '</div>'+
 '<p class="hn-dash-note">Ces compteurs sont ceux que chaque module calcule déjà : cette vue les rassemble, elle ne produit aucun chiffre nouveau.</p>';

const text=id=>{const e=document.getElementById(id);return e?e.textContent.trim():''};
const clean=v=>{v=(v||'').trim();return v&&v!=='—'?v:'—'};
function statByLabel(containerId,label){
 const c=document.getElementById(containerId);if(!c)return '—';
 for(const a of c.querySelectorAll('article')){
  const s=a.querySelector('span'),v=a.querySelector('strong');
  if(s&&v&&s.textContent.trim().toLowerCase().includes(label))return clean(v.textContent);
 }
 return '—';
}
function setKpi(id,value){const e=document.getElementById(id);if(e&&e.textContent!==value)e.textContent=value}
function setBadge(key,value){
 const b=shell.querySelector('[data-dash-badge="'+key+'"]');if(!b)return;
 const show=!!(value&&value!=='—'&&value!=='0');
 if(b.hidden===show)b.hidden=!show;
 if(show&&b.textContent!==value)b.textContent=value;
}
function refreshKpis(){
 setKpi('kpiRegistered',clean(text('haRegistered')));
 setKpi('kpiJobs',statByLabel('hnPublicationStats','emplois confirmés'));
 const pending=statByLabel('hnPublicationStats','demandes à examiner');
 setKpi('kpiPending',pending);
 const reqRaw=text('hubRequestsCount').replace(/[()]/g,'').trim();
 setKpi('kpiRequests',clean(reqRaw));
 let unread='—';
 const metrics=document.getElementById('hnSupportAdminMetrics');
 if(metrics){const strong=metrics.querySelector('span strong');if(strong)unread=clean(strong.textContent)}
 setKpi('kpiSupport',unread);
 setKpi('kpiWeek',clean(text('haWeek')));
 setBadge('candidatures',pending);
 setBadge('support',unread);
}
const refreshBtn=document.getElementById('hnDashRefresh');
if(refreshBtn)refreshBtn.addEventListener('click',refreshKpis);

/* ---- Activation des sections ---- */
let current=null;
function activate(key,scrollTarget){
 if(!panelOf(key))key='apercu';
 current=key;
 for(const p of PANELS){
  const panel=panelOf(p.key);if(panel)panel.hidden=p.key!==key;
  const btn=btnOf(p.key);if(btn){btn.classList.toggle('active',p.key===key);btn.setAttribute('aria-current',p.key===key?'page':'false')}
 }
 try{localStorage.setItem(LS_KEY,key)}catch(e){}
 if(key==='apercu')refreshKpis();
 if(scrollTarget){const el=typeof scrollTarget==='string'?document.getElementById(scrollTarget):scrollTarget;if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),40)}
}
shell.addEventListener('click',e=>{
 const btn=e.target.closest('[data-dash-btn],[data-dash-go]');
 if(btn)activate(btn.dataset.dashBtn||btn.dataset.dashGo);
});

/* Les liens ancrés existants (onglets rapides, dock, boutons des modules)
 * ouvrent la bonne section au lieu de faire défiler toute la page. */
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||shell.contains(a))return;
 const id=a.getAttribute('href').slice(1);
 const key=HASH2PANEL[id];
 if(!key)return;
 const el=document.getElementById(id);
 if(!el&&id!=='hnDashboardTop')return;
 e.preventDefault();
 activate(key,el&&id!=='hnDashboardTop'?el:null);
 if(id==='hnDashboardTop')window.scrollTo({top:0,behavior:'smooth'});
},true);

/* ---- Placement des modules existants dans les panneaux ---- */
const placed=new Set();
function place(target){
 if(placed.has(target.id))return true;
 let el=null;
 if(target.id==='__hubRoot'){
  // Ne déplacer le hub qu'après la Supervision : son module se monte
  // en cherchant .hub-root à l'intérieur de #adminGate.
  if(!isManager&&!placed.has('hnAdminPublication')&&performance.now()<25000)return false;
  el=gate.querySelector('.hub-root');
 }else{
  el=document.getElementById(target.id);
 }
 if(!el)return false;
 const panel=panelOf(target.panel);if(!panel)return false;
 const loading=panel.querySelector('.hn-dash-loading');if(loading)loading.remove();
 panel.appendChild(el);
 placed.add(target.id);
 if(target.id==='hnAdminPublication')place(TARGETS[TARGETS.length-1]);
 return true;
}
function placeAll(){
 for(const t of TARGETS)place(t);
 if(avisNote&&!avisNote.dataset.hnDashPlaced){avisNote.dataset.hnDashPlaced='1';avisNote.classList.add('hn-dash-note');avisNote.style.textAlign='left';avisNote.style.margin='16px 0 0';panelOf('apercu').appendChild(avisNote)}
}
const observer=new MutationObserver(()=>{placeAll()});
observer.observe(document.body,{childList:true,subtree:true});
placeAll();
const slowTimer=setInterval(()=>{
 placeAll();
 if(gate.querySelector('.hub-error')){shell.style.display='none';clearInterval(slowTimer);observer.disconnect()}
 if(placed.size>=TARGETS.length){clearInterval(slowTimer)}
},1200);
setTimeout(()=>{observer.disconnect()},60000);
setInterval(refreshKpis,6000);

/* Après un délai large, un panneau resté au stade « Chargement… » signifie
 * que son module n'existe pas sur cette page (ex. espace manager) ou n'a pas
 * pu se monter : on retire son entrée au lieu d'afficher une coquille vide.
 * Même règle pour les cartes KPI sans source (elles affichent « — »). */
const SWEEP_MS=window.__HN_DASH_SWEEP_MS||15000;
setTimeout(()=>{
 refreshKpis();
 for(const p of PANELS){
  if(p.key==='apercu')continue;
  const panel=panelOf(p.key);
  if(panel&&panel.querySelector('.hn-dash-loading')){
   panel.hidden=true;
   const btn=btnOf(p.key);if(btn)btn.style.display='none';
   if(current===p.key)activate('apercu');
  }
 }
 apercu.querySelectorAll('.hn-dash-kpi').forEach(card=>{
  const v=card.querySelector('strong');
  if(v&&v.textContent.trim()==='—')card.style.display='none';
 });
},SWEEP_MS);

/* Section initiale : ancre de l'URL, sinon dernier choix, sinon l'aperçu. */
let initial='apercu';
const fromHash=HASH2PANEL[(location.hash||'').slice(1)];
if(fromHash)initial=fromHash;
else{try{const saved=localStorage.getItem(LS_KEY);if(saved&&panelOf(saved))initial=saved}catch(e){}}
activate(initial);
refreshKpis();
})();
